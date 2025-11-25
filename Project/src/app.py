"""
UW Lost-and-Found App - Main Flask Application
Sprint 1: User Authentication and Login Process

This module implements the main Flask application with authentication endpoints.
Supports three user roles:
- Students: WatIAM SSO (stub implementation)
- Visitors: Email-based login with password
- Staff: Login with elevated privileges

Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
Sprint: 1
"""

from flask import Flask, request, jsonify, session
from flask_session import Session
from flask_cors import CORS
import sqlite3
import os
from datetime import datetime, timedelta
import bcrypt
import secrets
from functools import wraps

app = Flask(__name__)

# Enable CORS for frontend
CORS(app, origins=['http://localhost:3000'], supports_credentials=True)

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', secrets.token_hex(32))
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_PERMANENT'] = False
app.config['SESSION_USE_SIGNER'] = True
app.config['SESSION_KEY_PREFIX'] = 'lostfound:'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=24)

# Initialize Flask-Session
Session(app)

# Database setup
DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'lostfound.db')

def init_db():
    """
    Initialize the database with required tables for authentication.
    Creates Users table with role-based access control.
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Users table - stores all user accounts (students, visitors, staff)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            password_hash TEXT,  -- NULL for students using WatIAM
            role TEXT NOT NULL CHECK(role IN ('student', 'visitor', 'staff')),
            watcard_number TEXT,
            driver_license TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    ''')
    
    # Sessions table - tracks active sessions
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS sessions (
            session_id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(user_id)
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully")

# Initialize database on startup
init_db()

def get_db_connection():
    """Get a database connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password):
    """Hash a password using bcrypt."""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password, password_hash):
    """Verify a password against its hash."""
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))

def require_auth(f):
    """Decorator to require authentication for endpoints."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

def require_role(*allowed_roles):
    """Decorator to require specific role(s) for endpoints."""
    def decorator(f):
        @wraps(f)
        @require_auth
        def decorated_function(*args, **kwargs):
            user_role = session.get('role')
            if user_role not in allowed_roles:
                return jsonify({'error': 'Insufficient privileges'}), 403
            return f(*args, **kwargs)
        return decorated_function
    return decorator

# ============================================================================
# Authentication Endpoints
# ============================================================================

@app.route('/auth/login', methods=['POST'])
def login():
    """
    Login endpoint for all user types.
    
    Request body:
    - For students: {"role": "student", "watiam_id": "user@uwaterloo.ca"}
    - For visitors: {"role": "visitor", "email": "user@example.com", "password": "password"}
    - For staff: {"role": "staff", "email": "staff@uwaterloo.ca", "password": "password"}
    
    Returns:
    - 200: Success with user info and session token
    - 400: Missing required fields
    - 401: Invalid credentials
    """
    data = request.get_json()
    
    if not data or 'role' not in data:
        return jsonify({'error': 'Missing required field: role'}), 400
    
    role = data.get('role')
    
    if role == 'student':
        # WatIAM SSO stub implementation
        watiam_id = data.get('watiam_id') or data.get('email')
        if not watiam_id:
            return jsonify({'error': 'Missing required field: watiam_id or email'}), 400
        
        # Stub: In production, this would integrate with WatIAM OAuth
        # For now, we create/retrieve student account
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if student exists
        cursor.execute('SELECT * FROM users WHERE email = ? AND role = ?', (watiam_id, 'student'))
        user = cursor.fetchone()
        
        if not user:
            # Create new student account (stub - in production WatIAM would provide this)
            cursor.execute('''
                INSERT INTO users (email, name, role, watcard_number)
                VALUES (?, ?, ?, ?)
            ''', (watiam_id, watiam_id.split('@')[0], 'student', None))
            conn.commit()
            user_id = cursor.lastrowid
            name = watiam_id.split('@')[0]
        else:
            user_id = user['user_id']
            name = user['name']
        
        # Update last login
        cursor.execute('UPDATE users SET last_login = ? WHERE user_id = ?', 
                      (datetime.now().isoformat(), user_id))
        conn.commit()
        conn.close()
        
        # Set session
        session['user_id'] = user_id
        session['email'] = watiam_id
        session['role'] = 'student'
        session['name'] = name
        session.permanent = True
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'user_id': user_id,
                'email': watiam_id,
                'name': name,
                'role': 'student'
            }
        }), 200
    
    elif role == 'visitor':
        # Visitor email/password authentication
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Missing required fields: email and password'}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ? AND role = ?', (email, 'visitor'))
        user = cursor.fetchone()
        conn.close()
        
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        if not verify_password(password, user['password_hash']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Update last login
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('UPDATE users SET last_login = ? WHERE user_id = ?', 
                      (datetime.now().isoformat(), user['user_id']))
        conn.commit()
        conn.close()
        
        # Set session
        session['user_id'] = user['user_id']
        session['email'] = user['email']
        session['role'] = 'visitor'
        session['name'] = user['name']
        session.permanent = True
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'user_id': user['user_id'],
                'email': user['email'],
                'name': user['name'],
                'role': 'visitor'
            }
        }), 200
    
    elif role == 'staff':
        # Staff authentication with elevated privileges
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Missing required fields: email and password'}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ? AND role = ?', (email, 'staff'))
        user = cursor.fetchone()
        conn.close()
        
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        if not verify_password(password, user['password_hash']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Update last login
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('UPDATE users SET last_login = ? WHERE user_id = ?', 
                      (datetime.now().isoformat(), user['user_id']))
        conn.commit()
        conn.close()
        
        # Set session
        session['user_id'] = user['user_id']
        session['email'] = user['email']
        session['role'] = 'staff'
        session['name'] = user['name']
        session.permanent = True
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'user_id': user['user_id'],
                'email': user['email'],
                'name': user['name'],
                'role': 'staff'
            }
        }), 200
    
    else:
        return jsonify({'error': f'Invalid role: {role}. Must be student, visitor, or staff'}), 400

@app.route('/auth/register', methods=['POST'])
def register():
    """
    Registration endpoint for visitors.
    Students use WatIAM (no registration needed).
    Staff accounts are created by administrators.
    
    Request body:
    {"email": "user@example.com", "password": "password", "name": "John Doe"}
    
    Returns:
    - 201: Account created successfully
    - 400: Missing fields or validation error
    - 409: Email already exists
    """
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body required'}), 400
    
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    
    if not email or not password or not name:
        return jsonify({'error': 'Missing required fields: email, password, and name'}), 400
    
    # Basic email validation
    if '@' not in email:
        return jsonify({'error': 'Invalid email format'}), 400
    
    if len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters'}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if email already exists
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    if cursor.fetchone():
        conn.close()
        return jsonify({'error': 'Email already registered'}), 409
    
    # Create visitor account
    password_hash = hash_password(password)
    cursor.execute('''
        INSERT INTO users (email, name, password_hash, role)
        VALUES (?, ?, ?, ?)
    ''', (email, name, password_hash, 'visitor'))
    
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return jsonify({
        'message': 'Account created successfully',
        'user': {
            'user_id': user_id,
            'email': email,
            'name': name,
            'role': 'visitor'
        }
    }), 201

@app.route('/auth/logout', methods=['POST'])
@require_auth
def logout():
    """
    Logout endpoint.
    Clears the user's session.
    
    Returns:
    - 200: Logout successful
    - 401: Not authenticated
    """
    user_id = session.get('user_id')
    session.clear()
    
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/auth/verify-session', methods=['GET'])
def verify_session():
    """
    Verify if the current session is valid and return user information.
    
    Returns:
    - 200: Session valid with user info
    - 401: Session invalid or expired
    """
    if 'user_id' not in session:
        return jsonify({'error': 'Session invalid or expired'}), 401
    
    return jsonify({
        'valid': True,
        'user': {
            'user_id': session.get('user_id'),
            'email': session.get('email'),
            'name': session.get('name'),
            'role': session.get('role')
        }
    }), 200

@app.route('/auth/me', methods=['GET'])
@require_auth
def get_current_user():
    """
    Get current authenticated user information.
    
    Returns:
    - 200: User information
    - 401: Not authenticated
    """
    return jsonify({
        'user_id': session.get('user_id'),
        'email': session.get('email'),
        'name': session.get('name'),
        'role': session.get('role')
    }), 200

# ============================================================================
# Test/Health Endpoints
# ============================================================================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'healthy', 'service': 'UW Lost-and-Found Auth API'}), 200

@app.route('/', methods=['GET'])
def index():
    """Root endpoint with API information."""
    return jsonify({
        'service': 'UW Lost-and-Found App - Authentication API',
        'version': '1.0.0',
        'sprint': 'Sprint 1',
        'endpoints': {
            'POST /auth/login': 'Login (student/visitor/staff)',
            'POST /auth/register': 'Register visitor account',
            'POST /auth/logout': 'Logout',
            'GET /auth/verify-session': 'Verify session',
            'GET /auth/me': 'Get current user',
            'GET /health': 'Health check'
        }
    }), 200

if __name__ == '__main__':
    # Create default staff account for testing (password: admin123)
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ? AND role = ?', ('admin@uwaterloo.ca', 'staff'))
    if not cursor.fetchone():
        admin_hash = hash_password('admin123')
        cursor.execute('''
            INSERT INTO users (email, name, password_hash, role)
            VALUES (?, ?, ?, ?)
        ''', ('admin@uwaterloo.ca', 'Admin User', admin_hash, 'staff'))
        conn.commit()
        print("Default staff account created: admin@uwaterloo.ca / admin123")
    conn.close()
    
    app.run(debug=True, host='0.0.0.0', port=5000)

