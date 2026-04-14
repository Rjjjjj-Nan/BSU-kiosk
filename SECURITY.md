# Security Hardening Guide

This document outlines the security improvements made to BAY-Station and how to configure the application securely.

## Overview

The application has been hardened to remove all hardcoded secrets and credentials from source code. All sensitive configuration is now managed through environment variables.

## Fixed Vulnerabilities

### 1. **Hardcoded Flask SECRET_KEY** ✅ FIXED
**Location:** `app.py` line 17

**Before:**
```python
app.secret_key = 'bsu-smart-kiosk-unified-2026-secure-key'
```

**After:**
```python
app.secret_key = os.getenv('SECRET_KEY', 'dev-key-change-in-production')
```

**Action Required:** Set `SECRET_KEY` in your `.env` file with a cryptographically secure random value:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 2. **Hardcoded Database Credentials** ✅ FIXED
**Location:** `config.py` lines 16-47

**Before:**
- `LOSTLINK_DB_PASSWORD` default was `'johnray08'`
- Database connection strings built from hardcoded defaults
- Credentials visible in version control

**After:**
- All database URIs configured via environment variables
- No hardcoded passwords in code
- SQLite used as fallback for development

**Action Required:** Configure database connections in `.env`:
```bash
# For development (SQLite - default):
LOSTLINK_DB_URI=sqlite:///databases/lostlink.db
RGO_DB_URI=sqlite:///databases/rgo.db
GRIEVANCE_DB_URI=sqlite:///databases/grievance.db

# For production (PostgreSQL example):
LOSTLINK_DB_URI=postgresql://user:password@dbhost:5432/lostlink
RGO_DB_URI=postgresql://user:password@dbhost:5432/rgo
GRIEVANCE_DB_URI=postgresql://user:password@dbhost:5432/grievance
```

### 3. **Hardcoded Email Credentials** ✅ FIXED
**Location:** `config.py` lines 49-52

**Before:**
```python
MAIL_USERNAME = os.getenv('MAIL_USERNAME', 'lostlink.official@gmail.com')
MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', 'izhu jksj gqfs ilcj')  # Exposed!
```

**After:**
```python
MAIL_USERNAME = os.getenv('MAIL_USERNAME', '')
MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')
```

**Action Required:** Configure email in `.env`:
```bash
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-specific-password  # Use app password for 2FA
MAIL_DEFAULT_SENDER=your-email@gmail.com
```

### 4. **Unrestricted CORS** ✅ FIXED
**Location:** `app.py` line 24

**Before:**
```python
CORS(app, resources={r"/api/*": {"origins": "*"}})  # Allows all origins!
```

**After:**
```python
allowed_origins = os.getenv('CORS_ORIGINS', 'localhost,127.0.0.1').split(',')
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})
```

**Action Required:** Specify allowed origins in `.env`:
```bash
# Development
CORS_ORIGINS=localhost,127.0.0.1

# Production (example)
CORS_ORIGINS=https://example.com,https://app.example.com
```

## Environment Variables Reference

See `.env.example` for a complete template. Key variables:

| Variable | Required | Purpose | Example |
|----------|----------|---------|---------|
| `SECRET_KEY` | Yes | Flask session encryption | `python -c "import secrets; print(secrets.token_hex(32))"` |
| `CORS_ORIGINS` | No | Allowed frontend origins | `localhost,127.0.0.1` |
| `LOSTLINK_DB_URI` | No | LostLink database (default: SQLite) | `sqlite:///databases/lostlink.db` |
| `RGO_DB_URI` | No | RGO database (default: SQLite) | `sqlite:///databases/rgo.db` |
| `GRIEVANCE_DB_URI` | No | Grievance database (default: SQLite) | `sqlite:///databases/grievance.db` |
| `MAIL_SERVER` | No | SMTP server (default: smtp.gmail.com) | `smtp.gmail.com` |
| `MAIL_USERNAME` | No | Email username | `user@gmail.com` |
| `MAIL_PASSWORD` | No | Email password (use app password for Gmail) | `xxxxxx` |
| `GEMINI_API_KEY` | No | Google Gemini API key (for chatbot) | `AIzaS...` |

## Setup Instructions

### 1. **Development Setup**

```bash
# Create .env file from template
cp .env.example .env

# Generate secure SECRET_KEY
python -c "import secrets; print('SECRET_KEY=' + secrets.token_hex(32))" >> .env

# Edit .env and configure basic settings (rest use defaults)
nano .env
```

### 2. **Production Setup**

```bash
# Create .env file
cp .env.example .env

# Configure all required variables (see template for examples)
# 1. Generate secure SECRET_KEY
# 2. Set CORS_ORIGINS to your domain(s)
# 3. Configure production database(s)
# 4. Configure email server
# 5. Set FLASK_ENV=production (optional)

# Test configuration
python app.py
```

### 3. **Database Setup**

The application automatically creates SQLite databases in the `databases/` folder. For production, use PostgreSQL:

```bash
# PostgreSQL Example
LOSTLINK_DB_URI=postgresql://lostlink_user:strong_password@db.example.com:5432/lostlink
RGO_DB_URI=postgresql://rgo_user:strong_password@db.example.com:5432/rgo
GRIEVANCE_DB_URI=postgresql://grievance_user:strong_password@db.example.com:5432/grievance
```

Then initialize databases:
```bash
python setup_databases.py
```

## Security Best Practices

### 1. **Never Commit Secrets**
```bash
# Ensure .env is in .gitignore
echo ".env" >> .gitignore
echo "*.db" >> .gitignore
git rm --cached .env  # If already committed
```

### 2. **Generate Secure Secrets**
```bash
# Flask SECRET_KEY (32 hex characters = 128 bits)
python -c "import secrets; print(secrets.token_hex(32))"

# Database password (16+ characters)
python -c "import secrets; print(secrets.token_urlsafe(16))"

# API token
python -c "import secrets; print(secrets.token_hex(32))"
```

### 3. **Use Strong Passwords**
- Database passwords: 16+ characters with mixed case, numbers, symbols
- Email passwords: Use app-specific passwords (Gmail) or 20+ character strings
- SECRET_KEY: Never reuse, regenerate for each environment

### 4. **Rotate Secrets Regularly**
- Change `SECRET_KEY` monthly or after suspected breach
- Rotate database passwords quarterly
- Refresh API keys if compromised

### 5. **Audit Logs**
Monitor:
- Failed login attempts
- Database access logs
- Email send failures
- CORS rejection logs

## Deployment Checklist

- [ ] Generate new `SECRET_KEY` with `secrets` module
- [ ] Set `CORS_ORIGINS` to production domain(s) only
- [ ] Configure production database(s) with strong passwords
- [ ] Set up email server (use app-specific passwords or dedicated service)
- [ ] Enable HTTPS in production
- [ ] Set `FLASK_ENV=production` (if applicable)
- [ ] Test all integrations in staging environment
- [ ] Verify `.env` is not in version control
- [ ] Set up secret rotation policy
- [ ] Enable database backups

## References

- [OWASP: Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [Flask Security](https://flask.palletsprojects.com/en/2.3.x/security/)
- [Python secrets module](https://docs.python.org/3/library/secrets.html)
- [12 Factor App: Config](https://12factor.net/config)
