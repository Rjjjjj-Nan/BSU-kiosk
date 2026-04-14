"""
Flask Extensions Initialization
Initializes SQLAlchemy (db) and Flask-Mail (mail) for use across the application
"""

from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail

# Initialize SQLAlchemy Database
db = SQLAlchemy()

# Initialize Flask-Mail
mail = Mail()
