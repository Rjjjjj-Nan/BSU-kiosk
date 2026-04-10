"""
Concerns Blueprint - Public Concern Wall
A Twitter-style public concern board for BSU Kiosk.
Anyone can post a concern anonymously or with a name.
Stored in the grievance SQLite database.
"""

from flask import Blueprint, render_template, redirect, url_for, request, flash, jsonify
from datetime import datetime
from extension import db

concerns_bp = Blueprint('concerns', __name__,
                         template_folder='../templates/concerns',
                         static_folder='../static')

# ============================================================================
# MODEL
# ============================================================================

class ConcernPost(db.Model):
    """Public concern post model"""
    __bind_key__ = 'grievance'
    __tablename__ = 'concern_posts'

    id          = db.Column(db.Integer, primary_key=True)
    name        = db.Column(db.String(100), nullable=True)          # optional
    category    = db.Column(db.String(60), nullable=False, default='General')
    content     = db.Column(db.Text, nullable=False)
    likes       = db.Column(db.Integer, default=0)
    created_at  = db.Column(db.DateTime, default=datetime.now)

    def time_ago(self):
        delta = datetime.now() - self.created_at
        if delta.days >= 365:
            return f"{delta.days // 365}y ago"
        if delta.days >= 30:
            return f"{delta.days // 30}mo ago"
        if delta.days >= 1:
            return f"{delta.days}d ago"
        hours = delta.seconds // 3600
        if hours >= 1:
            return f"{hours}h ago"
        minutes = delta.seconds // 60
        return f"{minutes}m ago" if minutes > 0 else "just now"

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name or 'Anonymous',
            'category': self.category,
            'content': self.content,
            'likes': self.likes,
            'created_at': self.created_at.strftime('%b %d, %Y %I:%M %p'),
            'time_ago': self.time_ago()
        }

def init_concerns_db():
    """Create table if it doesn't exist"""
    try:
        db.create_all(bind_key='grievance')
    except Exception:
        pass

# ============================================================================
# ROUTES
# ============================================================================

CATEGORIES = ['General', 'Facilities', 'Academic', 'Safety', 'Canteen',
               'Internet / WiFi', 'Cleanliness', 'Others']

# ============================================================================
# PROFANITY FILTER
# ============================================================================

EXPLICIT_WORDS = [
    # English - direct & common bypass variants
    'fuck', 'fck', 'fuk', 'fvk', 'fuq', 'fvck', 'phuck', 'phuk', 'f u c k',
    'fuckyou', 'fkyou', 'fku', 'fvku', 'fk u', 'fv k', 'fu k',
    'fucking', 'fuckin', 'fukkin', 'fvcking',
    'shit', 'sht', 'sh1t', 'shiit', 's h i t', 'shyt', 'shiet',
    'bitch', 'btch', 'b1tch', 'biatch', 'bytch', 'b1tch', 'beetch',
    'asshole', 'ass', 'a55', 'azz', 'a$s', 'a hole',
    'bastard', 'bstrd', 'b4stard',
    'damn', 'dammit', 'damm',
    'dick', 'd1ck', 'dik', 'd!ck', 'dic',
    'cock', 'c0ck', 'cok',
    'pussy', 'puss', 'pu55y', 'pvssy', 'pvssi',
    'whore', 'wh0re', 'h0e', 'hoe',
    'slut', 'sl*t', 'slvt', 's1ut',
    'nigger', 'nigga', 'n1gger', 'n1gga', 'niga', 'nigg',
    'cunt', 'cvnt', 'c0nt',
    'motherfucker', 'motherf', 'mf', 'mofo', 'mfker',
    'retard', 'retarded', 'retrd',
    'faggot', 'fag', 'f4ggot', 'fagot',
    'idiot', 'idi0t',
    'stupid', 'stpd', 'stup1d',
    'dumb', 'dumba', 'dumbass',
    'loser', 'l0ser',
    'ugly', 'ugli',
    'die', 'kys', 'kill yourself', 'kill urself',
    'rape', 'r4pe', 'raped',
    'sex', 's3x', 's*x',
    'porn', 'p0rn', 'pr0n',
    'wtf', 'wth', 'omfg', 'stfu',
    # Filipino/Tagalog - direct & bypass variants
    'putang ina', 'putangina', 'putanginamo', 'putangina mo',
    'puta', 'p*ta', 'put*', 'p0ta', 'pota',
    'ina mo', 'inamo', 'inaamo',
    'gago', 'gaga', 'g4go', 'g*go', 'gag0',
    'tangina', 'tang ina', 'tang ina mo', 'tanginamo', 't4ngina',
    'bobo', 'b0bo', 'b*bo',
    'tanga', 'tang4', 't*nga', 'tang@',
    'pakyu', 'pukyu', 'pakyo', 'pak u', 'pak yu', 'pakyu mo',
    'leche', 'letse', 'l3che',
    'bwisit', 'bwiset', 'bweset',
    'ulol', 'ul0l', 'u*ol',
    'lintik', 'l1ntik',
    'pesteng yawa', 'yawa',
    'hayop', 'hayup', 'h4yop',
    'tarantado', 'tarantadong', 'tar4ntado',
    'hinayupak', 'hin4yupak',
    'hindot', 'h*ndot', 'h1ndot', 'hind0t',
    'kingina', 'k*ngina', 'k1ngina',
    'punyeta', 'p*nyeta', 'puny3ta',
    'siraulo', 'sir4ulo',
    'inutil', 'inutile',
    'engot', 'eng0t',
    'bogo', 'b0go',
    'ampota', 'amputa', 'amputcha',
    'salawahan', 'salbabida',
    'animal', 'anim4l',
    'buang', 'bu4ng',
    'demonyo', 'dem0nyo',
    'gagi', 'g4gi',
    'hudas',
    'kupal', 'kup4l', 'kup*l',
    'loko', 'l0ko', 'loko mo',
    'manyak', 'manyakis', 'm4nyak',
    'pakshet', 'paksh3t', 'paks',
    'pokpok', 'p0kpok',
    'shunga', 'sungga',
    'tae', 't4e', 'tae mo',
    'imbecile', 'imb3cile',
    'malandi', 'mal4ndi',
    'supot',
    'burat', 'bur4t',
    'bilat', 'bil4t',
    'kantot', 'kant0t',
    'jakol', 'jak0l',
    'salsal',
]

import re

def contains_explicit(text):
    """Return True if text contains any explicit word or common leetspeak bypass."""
    if not text:
        return False
    normalized = text.lower()
    # Strip common masking characters
    normalized = re.sub(r'[*@!#$%^&_\-]', '', normalized)
    # Normalize leetspeak substitutions
    normalized = normalized.replace('0', 'o').replace('1', 'i').replace('3', 'e') \
                           .replace('4', 'a').replace('5', 's').replace('7', 't') \
                           .replace('9', 'g').replace('+', 't').replace('ph', 'f') \
                           .replace('vv', 'w')
    for word in EXPLICIT_WORDS:
        clean_word = re.sub(r'[*@!#$%^&_\-]', '', word.lower())
        clean_word = clean_word.replace('0', 'o').replace('1', 'i').replace('3', 'e') \
                               .replace('4', 'a').replace('5', 's').replace('7', 't') \
                               .replace('9', 'g')
        if ' ' in clean_word:
            if clean_word in normalized:
                return True
        else:
            if re.search(r'\b' + re.escape(clean_word) + r'\b', normalized):
                return True
    return False

@concerns_bp.route('/')
@concerns_bp.route('/feed')
def feed():
    """Public concern wall - Twitter-style feed"""
    category_filter = request.args.get('category', '')
    try:
        q = ConcernPost.query.order_by(ConcernPost.created_at.desc())
        if category_filter:
            q = q.filter_by(category=category_filter)
        posts = q.all()
    except Exception:
        posts = []
    return render_template('concerns/feed.html',
                            posts=posts,
                            categories=CATEGORIES,
                            selected_category=category_filter,
                            title='Concern Wall')

@concerns_bp.route('/submit', methods=['GET', 'POST'])
def submit():
    """Submit a new concern"""
    if request.method == 'POST':
        content  = request.form.get('content', '').strip()
        name     = request.form.get('name', '').strip() or None
        category = request.form.get('category', 'General')

        if not content:
            flash('Please write your concern before submitting.', 'danger')
            return render_template('concerns/submit.html', categories=CATEGORIES, title='Post a Concern')

        if len(content) > 500:
            flash('Concern must be 500 characters or less.', 'danger')
            return render_template('concerns/submit.html', categories=CATEGORIES, title='Post a Concern')

        if contains_explicit(content) or contains_explicit(name):
            flash('Your submission contains inappropriate language. Please revise and resubmit.', 'danger')
            return render_template('concerns/submit.html', categories=CATEGORIES, title='Post a Concern')

        try:
            post = ConcernPost(name=name, category=category, content=content)
            db.session.add(post)
            db.session.commit()
            flash('Your concern has been posted!', 'success')
            return redirect(url_for('concerns.feed'))
        except Exception as e:
            db.session.rollback()
            flash(f'Error posting concern: {str(e)}', 'danger')

    return render_template('concerns/submit.html', categories=CATEGORIES, title='Post a Concern')

@concerns_bp.route('/like/<int:post_id>', methods=['POST'])
def like_post(post_id):
    """Like / upvote a concern post (AJAX)"""
    try:
        post = ConcernPost.query.get_or_404(post_id)
        post.likes += 1
        db.session.commit()
        return jsonify({'success': True, 'likes': post.likes})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@concerns_bp.route('/api/feed')
def api_feed():
    """JSON feed for AJAX refresh"""
    try:
        posts = ConcernPost.query.order_by(ConcernPost.created_at.desc()).limit(50).all()
        return jsonify([p.to_dict() for p in posts])
    except Exception:
        return jsonify([])
