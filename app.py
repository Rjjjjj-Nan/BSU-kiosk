"""
BSU LIPA SMART KIOSK - COMPLETE INTEGRATED SYSTEM
Consolidates LostLink, RGO, and Grievance modules into ONE Flask app
Running on a single port (5000) with all databases properly configured
"""

from flask import Flask, render_template, jsonify, request, redirect, url_for, session, flash, send_from_directory
from flask_cors import CORS
from flask_login import LoginManager
from extension import db, mail
from datetime import datetime, timedelta
from dotenv import load_dotenv
import sys
import os

# Load environment variables from .env file
load_dotenv()

# Setup paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASES_DIR = os.path.join(BASE_DIR, 'databases')
os.makedirs(DATABASES_DIR, exist_ok=True)

# Initialize main Flask app
app = Flask(__name__)

# ============================================================================
# CONFIGURATION FROM ENVIRONMENT VARIABLES (.env)
# ============================================================================

# Flask Security Configuration
app.secret_key = os.getenv('SECRET_KEY', 'dev-key-change-in-production')
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16777216))  # 16MB default
app.config['ENV'] = os.getenv('FLASK_ENV', 'development')
app.config['DEBUG'] = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'

# CORS Configuration
allowed_origins = os.getenv('CORS_ORIGINS', 'localhost,127.0.0.1').split(',')
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

# Database Configuration - Convert SQLite paths to absolute paths
def resolve_db_uri(env_key, default_filename):
    """Convert SQLite relative paths to absolute paths for Windows compatibility"""
    uri = os.getenv(env_key, f'sqlite:///{default_filename}')
    if uri.startswith('sqlite:///'):
        db_path = uri[10:]  # Remove 'sqlite:///'
        # If path is already absolute, use it as-is
        if os.path.isabs(db_path):
            normalized = db_path.replace('\\', '/')
            return f'sqlite:///{normalized}'
        # If path contains 'databases/', it's already the relative part we want
        elif 'databases/' in db_path or 'databases\\' in db_path:
            full_path = os.path.join(DATABASES_DIR, db_path.split('databases')[1].lstrip('/\\'))
        else:
            # Otherwise add to databases dir
            full_path = os.path.join(DATABASES_DIR, db_path)
        # Normalize Windows paths: convert backslashes to forward slashes for SQLite
        normalized = full_path.replace('\\', '/')
        return f'sqlite:///{normalized}'
    return uri

app.config['SQLALCHEMY_DATABASE_URI'] = resolve_db_uri('LOSTLINK_DB_URI', 'lostlink.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = os.getenv('SQLALCHEMY_TRACK_MODIFICATIONS', 'False').lower() == 'true'

app.config['SQLALCHEMY_BINDS'] = {
    'lostlink': resolve_db_uri('LOSTLINK_DB_URI', 'lostlink.db'),
    'rgo': resolve_db_uri('RGO_DB_URI', 'rgo.db'),
    'grievance': resolve_db_uri('GRIEVANCE_DB_URI', 'grievance.db'),
    'calendar': resolve_db_uri('CALENDAR_DB_URI', 'calendar.db'),
}

# Mail Configuration (SMTP)
app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True').lower() == 'true'
app.config['MAIL_USERNAME'] = os.getenv('MAIL_USERNAME', '')
app.config['MAIL_PASSWORD'] = os.getenv('MAIL_PASSWORD', '')
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@bsu-kiosk.local')

# Upload Configuration
app.config['UPLOAD_FOLDER'] = os.path.join(BASE_DIR, os.getenv('UPLOAD_FOLDER', 'static/uploads'))
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
app.config['MAX_FILE_SIZE'] = int(os.getenv('MAX_FILE_SIZE', 10485760))  # 10MB default

# Allowed file extensions
allowed_exts = os.getenv('ALLOWED_EXTENSIONS', 'png,jpg,jpeg,gif,pdf,doc,docx')
app.config['ALLOWED_EXTENSIONS'] = set(allowed_exts.split(','))

# Initialize extensions with the Flask app
# Use init_app() to initialize the db and mail instances from extension.py
db.init_app(app)
mail.init_app(app)
login_manager = LoginManager(app)
login_manager.login_view = 'lostlink.login'

# ============================================================================
# SAMPLE DATA FOR DASHBOARD
# ============================================================================

activities = [
    {"date": "2026-03-06", "module": "LostLink", "activity": "Lost phone reported", "user": "Student-001", "status": "Active"},
    {"date": "2026-03-06", "module": "RGO", "activity": "Certificate request", "user": "Student-042", "status": "Pending"},
    {"date": "2026-03-05", "module": "Grievance", "activity": "Facility complaint", "user": "Student-123", "status": "Resolved"},
    {"date": "2026-03-05", "module": "LostLink", "activity": "Wallet returned", "user": "Student-088", "status": "Completed"},
    {"date": "2026-03-04", "module": "RGO", "activity": "Grade inquiry", "user": "Student-201", "status": "Pending"},
]

# ============================================================================
# MAIN KIOSK ROUTES (Dashboard, Map, Calendar)
# ============================================================================

@app.route("/")
def dashboard():
    """Main unified dashboard"""
    return render_template("dashboard.html")

@app.route("/map")
def map_view():
    """3D Campus Map"""
    return render_template("map.html")

@app.route("/calendar")
def calendar():
    """Interactive Student Calendar"""
    return render_template("calendar.html")

# ============================================================================
# MODULE LANDING PAGES
# ============================================================================

@app.route("/lostlink")
def lostlink_home():
    """LostLink Module Landing Page"""
    return render_template("module_lostlink.html")

@app.route("/rgo")
def rgo_home():
    """RGO Module Landing Page"""
    return render_template("module_rgo.html")

@app.route("/grievance")
def grievance_home():
    """Grievance Module Landing Page"""
    return render_template("module_grievance.html")

@app.route('/service-worker.js')
def service_worker():
    """Serve the service worker from the app root so it can control all routes."""
    return send_from_directory(app.static_folder, 'service-worker.js', mimetype='application/javascript')

# ============================================================================
# DASHBOARD API ENDPOINTS
# ============================================================================

@app.route("/api/stats")
def get_stats():
    """Get dashboard statistics"""
    try:
        from blueprints.lostlink_bp import get_lostlink_stats
        from blueprints.concerns_bp import ConcernPost

        lostlink_stats = get_lostlink_stats()
        concerns_count = ConcernPost.query.count()

        return jsonify({
            "lostItems": lostlink_stats.get('reports', 0),
            "concerns": concerns_count
        })
    except Exception as e:
        # Fallback to zero values
        return jsonify({
            "lostItems": 0,
            "concerns": 0
        })

@app.route("/api/lostlink-chart")
def get_lostlink_chart():
    """Get monthly lost vs returned items data for chart"""
    try:
        from blueprints.lostlink_bp import Report, Return
        from sqlalchemy import extract, func
        from datetime import datetime

        now = datetime.now()
        labels = []
        lost_data = []
        returned_data = []

        for i in range(5, -1, -1):
            month_num = (now.month - i - 1) % 12 + 1
            year = now.year if (now.month - i) > 0 else now.year - 1
            month_name = datetime(year, month_num, 1).strftime('%b')
            labels.append(month_name)

            reports = db.session.query(func.count(Report.id)).filter(
                extract('month', Report.timestamp) == month_num,
                extract('year', Report.timestamp) == year
            ).scalar() or 0

            returns = db.session.query(func.count(Return.id)).filter(
                extract('month', Return.timestamp_claimed) == month_num,
                extract('year', Return.timestamp_claimed) == year
            ).scalar() or 0

            lost_data.append(reports)
            returned_data.append(returns)

        total_lost = db.session.query(func.count(Report.id)).scalar() or 0
        total_returned = db.session.query(func.count(Return.id)).scalar() or 0

        return jsonify({
            "labels": labels,
            "lost": lost_data,
            "returned": returned_data,
            "totalLost": total_lost,
            "totalReturned": total_returned
        })
    except Exception as e:
        months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
        return jsonify({
            "labels": months,
            "lost": [12, 19, 15, 22, 18, 25],
            "returned": [8, 12, 10, 16, 13, 17],
            "totalLost": 0,
            "totalReturned": 0
        })

@app.route("/api/concerns-daily-chart")
def get_concerns_daily_chart():
    """Get daily concerns data for the last 7 days."""
    try:
        from datetime import datetime, timedelta
        from sqlalchemy import func
        from blueprints.concerns_bp import ConcernPost

        today = datetime.now().date()
        labels = []
        counts = []

        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_start = datetime.combine(day, datetime.min.time())
            day_end = day_start + timedelta(days=1)

            daily_count = db.session.query(func.count(ConcernPost.id)).filter(
                ConcernPost.created_at >= day_start,
                ConcernPost.created_at < day_end
            ).scalar() or 0

            labels.append(day.strftime('%b %d'))
            counts.append(daily_count)

        return jsonify({
            "labels": labels,
            "counts": counts
        })
    except Exception:
        from datetime import datetime, timedelta

        today = datetime.now().date()
        labels = [(today - timedelta(days=i)).strftime('%b %d') for i in range(6, -1, -1)]
        return jsonify({
            "labels": labels,
            "counts": [0, 0, 0, 0, 0, 0, 0]
        })

@app.route("/api/activity-data")
def get_activity_data():
    """Get monthly activity data for charts"""
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    return jsonify({
        "labels": months,
        "lostlink": [45, 52, 48, 61, 55, 49],
        "rgo": [32, 38, 41, 35, 42, 39],
        "grievance": [12, 15, 18, 14, 16, 13]
    })

@app.route("/api/module-usage")
def get_module_usage():
    """Get module usage distribution"""
    return jsonify({
        "labels": ["LostLink", "RGO", "Grievance"],
        "data": [127, 93, 38]
    })

@app.route("/api/weekly-trends")
def get_weekly_trends():
    """Get weekly trend data"""
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    return jsonify({
        "labels": days,
        "data": [23, 31, 28, 35, 29, 18, 12]
    })

@app.route("/api/status-breakdown")
def get_status_breakdown():
    """Get status breakdown"""
    return jsonify({
        "labels": ["Active", "Pending", "Resolved", "Completed"],
        "data": [45, 67, 89, 57]
    })

@app.route("/api/activities")
def get_activities():
    """Get recent activities"""
    return jsonify(activities)

# ============================================================================
# CALENDAR API ENDPOINTS
# ============================================================================

SCHOOL_EVENTS = [
    # --- January 2026 ---
    {"id": 1,  "title": "New Year Holiday",                 "date": "2026-01-01", "category": "administrative", "description": "New Year's Day – no classes"},
    {"id": 2,  "title": "Second Semester Begins",           "date": "2026-01-05", "category": "academic",       "description": "Start of the 2nd semester, A.Y. 2025–2026"},
    {"id": 3,  "title": "Enrollment Period",                "date": "2026-01-05", "category": "academic",       "description": "Late enrollment / add-drop period (Jan 5–9)"},
    {"id": 4,  "title": "Research Colloquium",              "date": "2026-01-14", "category": "academic",       "description": "College-wide undergraduate research presentation"},
    {"id": 5,  "title": "Acquaintance Party",               "date": "2026-01-16", "category": "social",         "description": "Welcome social event for new and returning students"},

    # --- February 2026 ---
    {"id": 6,  "title": "Valentine's Week Activities",      "date": "2026-02-09", "category": "social",         "description": "Week-long campus social activities"},
    {"id": 7,  "title": "Campus Clean-Up Drive",            "date": "2026-02-13", "category": "administrative", "description": "University-wide environmental cleanliness day"},
    {"id": 8,  "title": "Inter-College Debate Competition", "date": "2026-02-18", "category": "academic",       "description": "Annual academic debate tournament"},
    {"id": 9,  "title": "EDSA People Power Holiday",        "date": "2026-02-25", "category": "administrative", "description": "National holiday – no classes"},

    # --- March 2026 ---
    {"id": 10, "title": "Midterm Examinations",             "date": "2026-03-09", "category": "academic",       "description": "2nd semester midterm exams (Mar 9–13)"},
    {"id": 11, "title": "BSU Lipa Foundation Day",          "date": "2026-03-15", "category": "social",         "description": "Annual university foundation day celebration & cultural show"},
    {"id": 12, "title": "Student Council Assembly",         "date": "2026-03-20", "category": "administrative", "description": "Monthly general student council meeting"},
    {"id": 13, "title": "Basketball Tournament – Finals",   "date": "2026-03-25", "category": "sports",         "description": "Inter-college basketball championship finals"},
    {"id": 14, "title": "Career & Job Fair",                "date": "2026-03-27", "category": "academic",       "description": "Job and internship opportunities expo with partner companies"},

    # --- April 2026 ---
    {"id": 15, "title": "Holy Week Break Begins",           "date": "2026-04-01", "category": "administrative", "description": "Holy Week suspension of classes (Apr 1–5)"},
    {"id": 16, "title": "Classes Resume",                   "date": "2026-04-06", "category": "academic",       "description": "Resume of regular classes after Holy Week"},
    {"id": 17, "title": "Science & Technology Week",        "date": "2026-04-13", "category": "academic",       "description": "College of Engineering & Technology exhibits and contests"},
    {"id": 18, "title": "Araw ng Kagitingan Holiday",       "date": "2026-04-09", "category": "administrative", "description": "National holiday – Day of Valor"},
    {"id": 19, "title": "SBO Elections",                    "date": "2026-04-22", "category": "administrative", "description": "Supreme Body of Officers campus-wide election day"},

    # --- May 2026 ---
    {"id": 20, "title": "Labor Day Holiday",                "date": "2026-05-01", "category": "administrative", "description": "National holiday – no classes"},
    {"id": 21, "title": "Final Examinations",               "date": "2026-05-04", "category": "academic",       "description": "2nd semester final exams (May 4–8)"},
    {"id": 22, "title": "Intramurals & Sports Fest",        "date": "2026-05-11", "category": "sports",         "description": "Annual university-wide intramural sports festival (May 11–15)"},
    {"id": 23, "title": "Acquaintance Night / Prom",        "date": "2026-05-22", "category": "social",         "description": "End-of-year social celebration for graduating students"},

    # --- June 2026 ---
    {"id": 24, "title": "Independence Day Holiday",         "date": "2026-06-12", "category": "administrative", "description": "National holiday – Philippine Independence Day"},
    {"id": 25, "title": "Graduation Ceremony",              "date": "2026-06-19", "category": "academic",       "description": "A.Y. 2025–2026 commencement exercises"},
    {"id": 26, "title": "1st Semester Enrollment Opens",   "date": "2026-06-22", "category": "academic",       "description": "Start of enrollment for A.Y. 2026–2027 first semester"},

    # --- July 2026 ---
    {"id": 27, "title": "First Semester Begins",            "date": "2026-07-06", "category": "academic",       "description": "Opening of classes – 1st semester A.Y. 2026–2027"},
    {"id": 28, "title": "Nutrition Month Activities",       "date": "2026-07-13", "category": "social",         "description": "Campus-wide nutrition awareness week activities"},
    {"id": 29, "title": "Linggo ng Wika Celebration",       "date": "2026-07-27", "category": "social",         "description": "Filipino language and culture week activities"},

    # --- August 2026 ---
    {"id": 30, "title": "National Heroes Day Holiday",      "date": "2026-08-31", "category": "administrative", "description": "National holiday – no classes"},
    {"id": 31, "title": "Research Symposium",               "date": "2026-08-12", "category": "academic",       "description": "Annual university research and innovation symposium"},
    {"id": 32, "title": "Blood Donation Drive",             "date": "2026-08-19", "category": "social",         "description": "Campus-wide Red Cross blood donation activity"},

    # --- September 2026 ---
    {"id": 33, "title": "Midterm Examinations",             "date": "2026-09-07", "category": "academic",       "description": "1st semester midterm exams (Sep 7–11)"},
    {"id": 34, "title": "University Fair",                  "date": "2026-09-18", "category": "social",         "description": "Annual student organizations fair and cultural night"},

    # --- October 2026 ---
    {"id": 35, "title": "Campus Sportsfest",                "date": "2026-10-05", "category": "sports",         "description": "Inter-department athletics competition"},
    {"id": 36, "title": "Brigada Eskwela",                  "date": "2026-10-14", "category": "administrative", "description": "School maintenance and beautification day"},

    # --- November 2026 ---
    {"id": 37, "title": "All Saints / All Souls Day Break", "date": "2026-11-01", "category": "administrative", "description": "National holiday – Nov 1 & 2, no classes"},
    {"id": 38, "title": "Bonifacio Day Holiday",            "date": "2026-11-30", "category": "administrative", "description": "National holiday – no classes"},
    {"id": 39, "title": "Final Examinations",               "date": "2026-11-23", "category": "academic",       "description": "1st semester final exams (Nov 23–27)"},

    # --- December 2026 ---
    {"id": 40, "title": "Christmas Party & Year-End Rite",  "date": "2026-12-04", "category": "social",         "description": "University year-end celebration and awarding ceremony"},
    {"id": 41, "title": "Christmas Break Begins",           "date": "2026-12-19", "category": "administrative", "description": "Start of Christmas vacation – classes suspended"},
    {"id": 42, "title": "Christmas Day Holiday",            "date": "2026-12-25", "category": "administrative", "description": "Christmas Day – university closed"},
    {"id": 43, "title": "New Year's Eve Holiday",           "date": "2026-12-31", "category": "administrative", "description": "New Year's Eve – university closed"},
]

@app.route("/api/events")
def get_events():
    """Return the hardcoded school calendar events."""
    return jsonify(SCHOOL_EVENTS)

# ============================================================================
# MODULE INTEGRATION
# ============================================================================

print("\n" + "="*70)
print("BSU LIPA SMART KIOSK - INITIALIZING MODULES")
print("="*70)

# Import and register LostLink blueprint
try:
    from blueprints.lostlink_bp import lostlink_bp
    app.register_blueprint(lostlink_bp, url_prefix='/lostlink')
    print("[OK] LostLink module loaded successfully")
except Exception as e:
    print(f"[ERROR] LostLink module failed: {e}")

# Import and register RGO blueprint
try:
    from blueprints.rgo_bp import rgo_bp
    app.register_blueprint(rgo_bp, url_prefix='/rgo')
    print("[OK] RGO module loaded successfully")
except Exception as e:
    print(f"[ERROR] RGO module failed: {e}")

# Import and register Grievance blueprint
try:
    from blueprints.grievance_bp import grievance_bp, init_default_admin
    app.register_blueprint(grievance_bp, url_prefix='/grievance')
    # Initialize default admin
    with app.app_context():
        init_default_admin()
    print("[OK] Grievance module loaded successfully")
except Exception as e:
    print(f"[ERROR] Grievance module failed: {e}")

# Import and register Grievance API routes
try:
    from blueprints.grievance_api import auth_bp, concern_bp, user_bp
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(concern_bp, url_prefix='/api/concerns')
    app.register_blueprint(user_bp, url_prefix='/api/users')
    print("[OK] Grievance API routes loaded successfully")
except Exception as e:
    print(f"[ERROR] Grievance API routes failed: {e}")

# Import and register Concerns Wall blueprint
try:
    from blueprints.concerns_bp import concerns_bp, init_concerns_db
    app.register_blueprint(concerns_bp, url_prefix='/concerns')
    with app.app_context():
        init_concerns_db()
    print("[OK] Concerns Wall module loaded successfully")
except Exception as e:
    print(f"[ERROR] Concerns Wall module failed: {e}")

# Import and register Chatbot blueprint
try:
    from blueprints.chatbot_bp import chatbot_bp
    app.register_blueprint(chatbot_bp)
    print("[OK] Chatbot module loaded successfully")
except Exception as e:
    print(f"[ERROR] Chatbot module failed: {e}")

# ============================================================================
# CONTEXT PROCESSOR - LOGIN/GUEST STATUS TRACKING
# ============================================================================

@app.context_processor
def inject_user_status():
    """Inject user login status into all templates"""
    user_status = {
        'is_logged_in': False,
        'user_name': None,
        'user_module': None,
        'is_admin': False,
        'is_guest': True
    }
    
    # Check LostLink student login
    if 'username' in session and 'sr_code' in session:
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = session.get('username')
        user_status['user_module'] = 'LostLink'
        user_status['is_admin'] = session.get('role') == 'admin'
        return {'user_status': user_status}
    
    # Check LostLink admin login
    if 'lostlink_admin_id' in session:
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = session.get('lostlink_admin_name', 'Admin')
        user_status['user_module'] = 'LostLink'
        user_status['is_admin'] = True
        return {'user_status': user_status}
    
    # Check RGO user login (Flask-Login)
    from flask_login import current_user
    if current_user and current_user.is_authenticated:
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = current_user.name if hasattr(current_user, 'name') else str(current_user)
        user_status['user_module'] = 'RGO'
        user_status['is_admin'] = hasattr(current_user, 'role') and current_user.role in ('staff', 'admin')
        return {'user_status': user_status}
    
    # Check RGO admin login
    if 'rgo_admin_id' in session:
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = session.get('rgo_admin_name', 'Admin')
        user_status['user_module'] = 'RGO'
        user_status['is_admin'] = True
        return {'user_status': user_status}
    
    # Check Grievance student login
    if 'student_id' in session:
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = session.get('student_name')
        user_status['user_module'] = 'Grievance'
        user_status['is_admin'] = False
        return {'user_status': user_status}
    
    # Check Grievance admin login
    if 'admin_id' in session and session.get('admin_id'):
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = session.get('admin_name')
        user_status['user_module'] = 'Grievance'
        user_status['is_admin'] = True
        return {'user_status': user_status}

    # Check Calendar admin login
    if 'calendar_admin_id' in session:
        user_status['is_logged_in'] = True
        user_status['is_guest'] = False
        user_status['user_name'] = session.get('calendar_admin_name', 'Calendar Admin')
        user_status['user_module'] = 'Calendar'
        user_status['is_admin'] = True
        return {'user_status': user_status}

    return {'user_status': user_status}

# ============================================================================
# ERROR HANDLERS
# ============================================================================

@app.errorhandler(404)
def not_found(e):
    return render_template('404.html'), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error"}), 500

# ============================================================================
# USER LOADER FOR FLASK-LOGIN
# ============================================================================

@login_manager.user_loader
def load_user(user_id):
    """Load user for Flask-Login - tries multiple databases"""
    try:
        # Try LostLink users first
        from blueprints.lostlink_bp import Register
        user = Register.query.get(int(user_id))
        if user:
            return user
    except:
        pass
    
    try:
        # Try RGO users
        from blueprints.rgo_bp import User as RGOUser
        user = RGOUser.query.get(int(user_id))
        if user:
            return user
    except:
        pass
    
    return None

# ============================================================================
# APPLICATION ENTRY POINT
# ============================================================================

if __name__ == "__main__":
    print("\n" + "="*70)
    print("BSU LIPA SMART KIOSK - UNIFIED SYSTEM")
    print("="*70)
    print("[INFO] Starting unified application on http://localhost:5000")
    print("[INFO] Available routes:")
    print("  - Dashboard:  http://localhost:5000/")
    print("  - Calendar:   http://localhost:5000/calendar")
    print("  - 3D Map:     http://localhost:5000/map")
    print("  - LostLink:   http://localhost:5000/lostlink/app")
    print("  - RGO:        http://localhost:5000/rgo/app")
    print("  - Grievance:  http://localhost:5000/grievance/app")
    print("="*70 + "\n")
    
    # Create all database tables
    with app.app_context():
        try:
            db.create_all()
            print("[OK] Database tables created/verified")
            
            # Initialize default admin accounts for RGO and LostLink
            from blueprints.rgo_bp import RGOAdmin
            from blueprints.lostlink_bp import LostLinkAdmin
            
            # Create default RGO admin if it doesn't exist
            rgo_admin = RGOAdmin.query.filter_by(username='admin').first()
            if not rgo_admin:
                rgo_admin = RGOAdmin(
                    username='admin',
                    email='admin@rgo.local',
                    full_name='System Administrator'
                )
                rgo_admin.set_password('admin123')
                db.session.add(rgo_admin)
                db.session.commit()
                print("[OK] RGO default admin account created (username: admin, password: admin123)")
            else:
                print("[INFO] RGO admin account already exists")
            
            # Create default LostLink admin if it doesn't exist
            lostlink_admin = LostLinkAdmin.query.filter_by(username='admin').first()
            if not lostlink_admin:
                lostlink_admin = LostLinkAdmin(
                    username='admin',
                    email='admin@lostlink.local',
                    full_name='System Administrator'
                )
                lostlink_admin.set_password('admin123')
                db.session.add(lostlink_admin)
                db.session.commit()
                print("[OK] LostLink default admin account created (username: admin, password: admin123)")
            else:
                print("[INFO] LostLink admin account already exists")
            
            print()
        except Exception as e:
            print(f"[!] Database initialization warning: {e}\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
