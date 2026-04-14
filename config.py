"""
Configuration file for BSU Kiosk System
Environment-specific settings
"""

import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration"""
    # Application
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-key-change-in-production')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max
    
    # Database URLs - Set in environment variables
    # Format: postgresql://user:password@host:port/database
    LOSTLINK_DB_URI = os.getenv('LOSTLINK_DB_URI', 'sqlite:///databases/lostlink.db')
    RGO_DB_URI = os.getenv('RGO_DB_URI', 'sqlite:///databases/rgo.db')
    GRIEVANCE_DB_URI = os.getenv('GRIEVANCE_DB_URI', 'sqlite:///databases/grievance.db')
    
    # SQLAlchemy
    SQLALCHEMY_DATABASE_URI = LOSTLINK_DB_URI  # Default database
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_BINDS = {
        'lostlink': LOSTLINK_DB_URI,
        'rgo': RGO_DB_URI,
        'grievance': GRIEVANCE_DB_URI
    }
    
    # Email Configuration (for LostLink)
    MAIL_SERVER = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.getenv('MAIL_PORT', 587))
    MAIL_USE_TLS = os.getenv('MAIL_USE_TLS', 'True') == 'True'
    MAIL_USERNAME = os.getenv('MAIL_USERNAME', '')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@bsu-kiosk.local')
    
    # Upload Configuration
    UPLOAD_FOLDER = 'static/uploads'
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'doc', 'docx'}

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    FLASK_ENV = 'development'

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    FLASK_ENV = 'production'

# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
