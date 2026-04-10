"""
RGO Blueprint - Records and Grade Office System
Integrated for BSU Kiosk System
Database: SQLite - databases/rgo.db
"""

from flask import Blueprint, render_template as flask_render_template, redirect, url_for, flash, request, current_app, session
from werkzeug.utils import secure_filename
from datetime import datetime
from decimal import Decimal
from jinja2 import TemplateNotFound
import os


def render_template(template_name, **context):
    """Render RGO templates with a safe fallback to the module landing page."""
    try:
        return flask_render_template(template_name, **context)
    except TemplateNotFound:
        fallback_context = {'title': context.get('title', 'RGO Module')}
        return flask_render_template('module_rgo.html', **fallback_context)

# Create blueprint
rgo_bp = Blueprint('rgo', __name__,
                   template_folder='../templates/rgo',
                   static_folder='../static')

from extension import db

# ============================================================================
# MODELS
# ============================================================================

class Product(db.Model):
    """Product model – items sold by RGO."""
    __bind_key__ = 'rgo'
    __tablename__ = 'products'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    stock_quantity = db.Column(db.Integer, nullable=False, default=0)
    image_path = db.Column(db.String(255), nullable=True)
    is_archived = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)


class RGOAdmin(db.Model):
    """RGO Admin model for authentication and management"""
    __bind_key__ = 'rgo'
    __tablename__ = 'admins'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        from werkzeug.security import generate_password_hash
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        from werkzeug.security import check_password_hash
        return check_password_hash(self.password_hash, password)

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def get_rgo_stats():
    """Get statistics for dashboard"""
    try:
        products_count = Product.query.filter_by(is_archived=False).count()
        return {'products': products_count}
    except:
        return {'products': 0}

# ============================================================================
# ROUTES
# ============================================================================

@rgo_bp.route('/app')
@rgo_bp.route('/app/')
def home():
    """RGO home page"""
    try:
        available = Product.query.filter_by(is_archived=False).filter(Product.stock_quantity > 0).all()
        out_of_stock = Product.query.filter_by(is_archived=False, stock_quantity=0).all()
        return render_template('rgo/home.html', available=available, out_of_stock=out_of_stock, title='RGO System')
    except:
        return render_template('rgo/home.html', available=[], out_of_stock=[], title='RGO System')

@rgo_bp.route('/app/products')
def products():
    """Browse all products"""
    try:
        all_products = Product.query.filter_by(is_archived=False).order_by(Product.name).all()
        return render_template('rgo/products.html', products=all_products, title='Products')
    except:
        return render_template('rgo/products.html', products=[], title='Products')



@rgo_bp.route('/app/product/<int:product_id>')
def product_detail(product_id):
    """View product details (read-only, no ordering)"""
    product = Product.query.get_or_404(product_id)
    return render_template('rgo/product_detail.html', product=product, title=product.name)

@rgo_bp.route('/app/admin/products')
def app_admin_products():
    """Admin manage products (old route)"""
    products = Product.query.all()
    return render_template('rgo/admin_products.html', products=products, title='Product Management')

@rgo_bp.route('/app/admin/product/add', methods=['GET', 'POST'])
def app_admin_add_product():
    """Add new product"""
    if request.method == 'POST':
        try:
            name = request.form.get('name', '').strip()
            description = request.form.get('description', '').strip()
            price = request.form.get('price', '0')
            stock_quantity = request.form.get('stock_quantity', '0')
            
            if not name or not price:
                flash('Product name and price are required.', 'danger')
                return render_template('rgo/add_product.html', title='Add Product')
            
            price = Decimal(price)
            stock_quantity = int(stock_quantity)
            
            # Handle image upload
            image_path = None
            if 'image' in request.files:
                file = request.files['image']
                if file and file.filename:
                    # Secure the filename and save
                    filename = secure_filename(file.filename)
                    # Add timestamp to prevent overwriting
                    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                    filename = f"{timestamp}_{filename}"
                    # Save to static/images/rgo folder
                    upload_folder = os.path.join(current_app.root_path, 'static', 'images', 'rgo')
                    os.makedirs(upload_folder, exist_ok=True)
                    filepath = os.path.join(upload_folder, filename)
                    file.save(filepath)
                    # Store relative path for database
                    image_path = f'images/rgo/{filename}'
            
            product = Product(name=name, description=description, price=price,
                            stock_quantity=stock_quantity, is_archived=False,
                            image_path=image_path)
            db.session.add(product)
            db.session.commit()
            
            flash(f'Product "{name}" added successfully!', 'success')
            return redirect(url_for('rgo.app_admin_products'))
        except Exception as e:
            flash(f'Error adding product: {str(e)}', 'danger')
            return render_template('rgo/add_product.html', title='Add Product')
    
    return render_template('rgo/add_product.html', title='Add Product')

@rgo_bp.route('/app/admin/product/<int:product_id>/edit', methods=['GET', 'POST'])
def app_admin_edit_product(product_id):
    """Edit existing product"""
    product = Product.query.get_or_404(product_id)
    
    if request.method == 'POST':
        try:
            product.name = request.form.get('name', '').strip() or product.name
            product.description = request.form.get('description', '').strip()
            product.price = Decimal(request.form.get('price', product.price))
            product.stock_quantity = int(request.form.get('stock_quantity', product.stock_quantity))
            
            # Handle image upload
            if 'image' in request.files:
                file = request.files['image']
                if file and file.filename:
                    # Delete old image if it exists
                    if product.image_path:
                        old_image = os.path.join(current_app.root_path, 'static', product.image_path)
                        if os.path.exists(old_image):
                            try:
                                os.remove(old_image)
                            except:
                                pass
                    
                    # Save new image
                    filename = secure_filename(file.filename)
                    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                    filename = f"{timestamp}_{filename}"
                    upload_folder = os.path.join(current_app.root_path, 'static', 'images', 'rgo')
                    os.makedirs(upload_folder, exist_ok=True)
                    filepath = os.path.join(upload_folder, filename)
                    file.save(filepath)
                    product.image_path = f'images/rgo/{filename}'
            
            db.session.commit()
            flash(f'Product "{product.name}" updated successfully!', 'success')
            return redirect(url_for('rgo.app_admin_products'))
        except Exception as e:
            flash(f'Error updating product: {str(e)}', 'danger')
    
    return render_template('rgo/edit_product.html', product=product, title='Edit Product')

@rgo_bp.route('/app/admin/product/<int:product_id>/archive', methods=['POST'])
def app_admin_archive_product(product_id):
    """Archive a product"""
    product = Product.query.get_or_404(product_id)
    product.is_archived = not product.is_archived
    db.session.commit()
    
    status = 'archived' if product.is_archived else 'restored'
    flash(f'Product "{product.name}" has been {status}.', 'success')
    return redirect(url_for('rgo.admin_products'))

@rgo_bp.route('/app/admin/analytics')
def admin_analytics():
    """View system analytics"""
    try:
        stats = {
            'total_products': Product.query.filter_by(is_archived=False).count(),
            'low_stock_products': Product.query.filter(
                Product.stock_quantity < 5,
                Product.is_archived == False
            ).all(),
        }
        return render_template('rgo/admin_analytics.html', stats=stats, title='Analytics')
    except:
        return render_template('rgo/admin_analytics.html', stats={}, title='Analytics')

# ============================================================================  
# ADMIN AUTHENTICATION & MANAGEMENT
# ============================================================================

@rgo_bp.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    """Admin login page"""
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '')
        
        admin = RGOAdmin.query.filter_by(username=username).first()
        if admin and admin.check_password(password):
            session['rgo_admin_id'] = admin.id
            session['rgo_admin_name'] = admin.full_name
            flash(f'Welcome back, {admin.full_name}!', 'success')
            return redirect(url_for('rgo.admin_dashboard'))
        else:
            flash('Invalid username or password', 'danger')
    
    return render_template('rgo/admin_login.html', title='Admin Login')

@rgo_bp.route('/admin/dashboard')
def admin_dashboard():
    """Admin dashboard"""
    if 'rgo_admin_id' not in session:
        flash('Please login first', 'danger')
        return redirect(url_for('rgo.admin_login'))
    
    try:
        products_count = Product.query.filter_by(is_archived=False).count()
        
        stats = {
            'total_products': products_count,
            'low_stock': Product.query.filter(Product.stock_quantity < 5, Product.is_archived == False).all()
        }
        
        return render_template('rgo/admin_dashboard.html', stats=stats, admin_name=session.get('rgo_admin_name'), title='Admin Dashboard')
    except:
        return render_template('rgo/admin_dashboard.html', stats={}, admin_name=session.get('rgo_admin_name'), title='Admin Dashboard')

@rgo_bp.route('/admin/logout')
def admin_logout():
    """Admin logout"""
    session.pop('rgo_admin_id', None)
    session.pop('rgo_admin_name', None)
    flash('You have been logged out', 'info')
    return redirect(url_for('rgo.admin_login'))

@rgo_bp.route('/admin/products')
def admin_products():
    """Manage products"""
    if 'rgo_admin_id' not in session:
        flash('Please login first', 'danger')
        return redirect(url_for('rgo.admin_login'))
    
    products = Product.query.order_by(Product.created_at.desc()).all()
    return render_template('rgo/admin_products.html', products=products, admin_name=session.get('rgo_admin_name'), title='Manage Products')

@rgo_bp.route('/admin/product/add', methods=['GET', 'POST'])
def admin_add_product():
    """Add new product"""
    if 'rgo_admin_id' not in session:
        flash('Please login first', 'danger')
        return redirect(url_for('rgo.admin_login'))
    
    if request.method == 'POST':
        try:
            name = request.form.get('name', '').strip()
            description = request.form.get('description', '').strip()
            price = request.form.get('price', '0')
            stock_quantity = request.form.get('stock_quantity', '0')
            
            if not name or not price:
                flash('Product name and price are required.', 'danger')
                return render_template('rgo/admin_add_product.html', admin_name=session.get('rgo_admin_name'), title='Add Product')
            
            price = Decimal(price)
            stock_quantity = int(stock_quantity)
            
            # Handle image upload
            image_path = None
            if 'image' in request.files:
                file = request.files['image']
                if file and file.filename:
                    # Secure the filename and save
                    filename = secure_filename(file.filename)
                    # Add timestamp to prevent overwriting
                    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                    filename = f"{timestamp}_{filename}"
                    # Save to static/images/rgo folder
                    upload_folder = os.path.join(current_app.root_path, 'static', 'images', 'rgo')
                    os.makedirs(upload_folder, exist_ok=True)
                    filepath = os.path.join(upload_folder, filename)
                    file.save(filepath)
                    # Store relative path for database
                    image_path = f'images/rgo/{filename}'
            
            product = Product(name=name, description=description, price=price,
                            stock_quantity=stock_quantity, is_archived=False,
                            image_path=image_path)
            db.session.add(product)
            db.session.commit()
            
            flash(f'Product "{name}" added successfully!', 'success')
            return redirect(url_for('rgo.admin_products'))
        except Exception as e:
            flash(f'Error adding product: {str(e)}', 'danger')
    
    return render_template('rgo/admin_add_product.html', admin_name=session.get('rgo_admin_name'), title='Add Product')

@rgo_bp.route('/admin/product/<int:product_id>/edit', methods=['GET', 'POST'])
def admin_edit_product(product_id):
    """Edit existing product"""
    if 'rgo_admin_id' not in session:
        flash('Please login first', 'danger')
        return redirect(url_for('rgo.admin_login'))
    
    product = Product.query.get_or_404(product_id)
    
    if request.method == 'POST':
        try:
            product.name = request.form.get('name', '').strip() or product.name
            product.description = request.form.get('description', '').strip()
            product.price = Decimal(request.form.get('price', product.price))
            product.stock_quantity = int(request.form.get('stock_quantity', product.stock_quantity))
            
            # Handle image upload
            if 'image' in request.files:
                file = request.files['image']
                if file and file.filename:
                    # Delete old image if it exists
                    if product.image_path:
                        old_image = os.path.join(current_app.root_path, 'static', product.image_path)
                        if os.path.exists(old_image):
                            try:
                                os.remove(old_image)
                            except:
                                pass
                    
                    # Save new image
                    filename = secure_filename(file.filename)
                    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                    filename = f"{timestamp}_{filename}"
                    upload_folder = os.path.join(current_app.root_path, 'static', 'images', 'rgo')
                    os.makedirs(upload_folder, exist_ok=True)
                    filepath = os.path.join(upload_folder, filename)
                    file.save(filepath)
                    product.image_path = f'images/rgo/{filename}'
            
            db.session.commit()
            flash(f'Product "{product.name}" updated successfully!', 'success')
            return redirect(url_for('rgo.admin_products'))
        except Exception as e:
            flash(f'Error updating product: {str(e)}', 'danger')
    
    return render_template('rgo/admin_edit_product.html', product=product, admin_name=session.get('rgo_admin_name'), title='Edit Product')

@rgo_bp.route('/admin/product/<int:product_id>/delete', methods=['POST'])
def admin_delete_product(product_id):
    """Delete product"""
    if 'rgo_admin_id' not in session:
        return redirect(url_for('rgo.admin_login'))
    
    product = Product.query.get_or_404(product_id)
    product_name = product.name
    db.session.delete(product)
    db.session.commit()
    flash(f'Product "{product_name}" deleted successfully', 'success')
    return redirect(url_for('rgo.admin_products'))

@rgo_bp.route('/admin/product/<int:product_id>/toggle-archive', methods=['POST'])
def admin_toggle_archive_product(product_id):
    """Archive/restore product"""
    if 'rgo_admin_id' not in session:
        return redirect(url_for('rgo.admin_login'))
    
    product = Product.query.get_or_404(product_id)
    product.is_archived = not product.is_archived
    db.session.commit()
    
    status = 'archived' if product.is_archived else 'restored'
    flash(f'Product "{product.name}" has been {status}.', 'success')
    return redirect(url_for('rgo.admin_products'))

# Export for main app
__all__ = ['rgo_bp', 'Product', 'RGOAdmin', 'get_rgo_stats']
