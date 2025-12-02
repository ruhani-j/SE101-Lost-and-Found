"""
UW Lost-and-Found App - Main Flask Application
Sprint 2: User Sign-Up and Login System

This module implements the main Flask application with authentication endpoints.
Supports two user roles:
- Students: Sign up and login with @uwaterloo.ca email and password
- Staff: Sign up and login with @uwaterloo.ca email and password (elevated privileges)

Note: Visitors are no longer supported. Only @uwaterloo.ca email addresses are accepted.

Author: Team 15 (Ruhani, Sheehan, Aidan, Neng, Theni)
Sprint: 2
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

# Enable CORS for frontend - allow all origins in development
CORS(app, 
     origins=['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173'],
     supports_credentials=True,
     allow_headers=['Content-Type', 'Authorization'],
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])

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
    Initialize the database with required tables for authentication and items.
    Creates Users, Items, and Sessions tables.
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Users table - stores all user accounts (students and staff only)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            password_hash TEXT NOT NULL,  -- Required for all users
            role TEXT NOT NULL CHECK(role IN ('student', 'staff')),
            watcard_number TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    ''')
    
    # Items table - stores lost-and-found items
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS items (
            item_id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT,
            category TEXT NOT NULL,
            location_found TEXT NOT NULL,
            pickup_at TEXT NOT NULL CHECK(pickup_at IN ('SLC', 'PAC', 'CIF')),
            date_found TIMESTAMP NOT NULL,
            status TEXT NOT NULL DEFAULT 'unclaimed' CHECK(status IN ('unclaimed', 'claimed', 'deleted')),
            image_url TEXT,
            found_by_desk TEXT NOT NULL,
            created_by_user_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (created_by_user_id) REFERENCES users(user_id)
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

# Create default staff account for testing (password: admin123)
# This runs on every startup to ensure the account exists
def create_default_staff_account():
    """Create default staff account if it doesn't exist, or reset password if it does."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ? AND role = ?', ('admin@uwaterloo.ca', 'staff'))
        existing_user = cursor.fetchone()
        
        # Always create fresh hash
        admin_hash = hash_password('admin123')
        
        # Verify the hash works before storing
        test_verify = verify_password('admin123', admin_hash)
        if not test_verify:
            print("ERROR: Generated password hash does not verify! This is a critical error.")
        
        if not existing_user:
            # Create new admin account
            cursor.execute('''
                INSERT INTO users (email, name, password_hash, role)
                VALUES (?, ?, ?, ?)
            ''', ('admin@uwaterloo.ca', 'Admin User', admin_hash, 'staff'))
            conn.commit()
            print("✅ Default staff account created: admin@uwaterloo.ca / admin123")
            print(f"   Hash verification test: {test_verify}")
        else:
            # Update password hash to ensure it's correct
            cursor.execute('''
                UPDATE users 
                SET password_hash = ?
                WHERE email = ? AND role = ?
            ''', (admin_hash, 'admin@uwaterloo.ca', 'staff'))
            conn.commit()
            print("✅ Default staff account password reset: admin@uwaterloo.ca / admin123")
            print(f"   Hash verification test: {test_verify}")
        conn.close()
    except Exception as e:
        print(f"❌ ERROR: Could not create default staff account: {e}")
        import traceback
        traceback.print_exc()

# Create default staff account on startup
create_default_staff_account()

def validate_uwaterloo_email(email):
    """
    Validate that email is a @uwaterloo.ca email address.
    
    Args:
        email (str): Email address to validate
        
    Returns:
        bool: True if email ends with @uwaterloo.ca, False otherwise
    """
    if not email or not isinstance(email, str):
        return False
    return email.lower().endswith('@uwaterloo.ca') and '@' in email and email.count('@') == 1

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
    Login endpoint for students and staff.
    Requires @uwaterloo.ca email address and password.
    
    Request body:
    {"email": "user@uwaterloo.ca", "password": "password"}
    
    Returns:
    - 200: Success with user info and session
    - 400: Missing required fields or invalid email domain
    - 401: Invalid credentials
    """
    data = request.get_json()
    
    if not data:
        print("Login attempt: No request body")
        return jsonify({'error': 'Request body required'}), 400
    
    email = data.get('email')
    password = data.get('password')
    
    print(f"Login attempt for email: {email}")
    
    if not email or not password:
        print("Login attempt: Missing email or password")
        return jsonify({'error': 'Missing required fields: email and password'}), 400
    
    # Validate email is @uwaterloo.ca
    if not validate_uwaterloo_email(email):
        print(f"Login attempt: Invalid email format: {email}")
        return jsonify({'error': 'Only @uwaterloo.ca email addresses are accepted'}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if user exists (student or staff)
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    conn.close()
    
    if not user:
        print(f"Login attempt: User not found: {email}")
        return jsonify({'error': 'Invalid email or password'}), 401
    
    print(f"User found: {user['email']}, Role: {user['role']}")
    
    # Verify password
    try:
        password_valid = verify_password(password, user['password_hash'])
        print(f"Password verification result: {password_valid}")
        if not password_valid:
            print(f"Password verification failed for user: {email}")
            return jsonify({'error': 'Invalid email or password'}), 401
    except Exception as e:
        print(f"Password verification error: {e}")
        print(f"Error type: {type(e).__name__}")
        print(f"User hash type: {type(user['password_hash'])}")
        print(f"User hash value (first 50 chars): {str(user['password_hash'])[:50] if user['password_hash'] else 'None'}")
        import traceback
        traceback.print_exc()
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
    session['role'] = user['role']
    session['name'] = user['name']
    session.permanent = True
    
    return jsonify({
        'message': 'Login successful',
        'user': {
            'user_id': user['user_id'],
            'email': user['email'],
            'name': user['name'],
            'role': user['role']
        }
    }), 200

@app.route('/auth/register', methods=['POST'])
def register():
    """
    Registration endpoint for students and staff.
    Only accepts @uwaterloo.ca email addresses.
    Default role is 'student'. Staff role can be assigned by admin or via special flag.
    
    Request body:
    {"email": "user@uwaterloo.ca", "password": "password", "name": "John Doe", "role": "student"}
    
    Optional: "role" field (defaults to "student"). Staff registration may require admin approval.
    
    Returns:
    - 201: Account created successfully
    - 400: Missing fields, validation error, or invalid email domain
    - 409: Email already exists
    """
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body required'}), 400
    
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    role = data.get('role', 'student').lower()  # Default to student
    
    if not email or not password or not name:
        return jsonify({'error': 'Missing required fields: email, password, and name'}), 400
    
    # Validate email is @uwaterloo.ca
    if not validate_uwaterloo_email(email):
        return jsonify({'error': 'Only @uwaterloo.ca email addresses are accepted for registration'}), 400
    
    # Validate role
    if role not in ['student', 'staff']:
        return jsonify({'error': 'Invalid role. Must be "student" or "staff"'}), 400
    
    # Password validation
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if email already exists
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    if cursor.fetchone():
        conn.close()
        return jsonify({'error': 'Email already registered'}), 409
    
    # Create account (default to student, staff requires explicit role)
    password_hash = hash_password(password)
    cursor.execute('''
        INSERT INTO users (email, name, password_hash, role)
        VALUES (?, ?, ?, ?)
    ''', (email, name, password_hash, role))
    
    user_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return jsonify({
        'message': 'Account created successfully',
        'user': {
            'user_id': user_id,
            'email': email,
            'name': name,
            'role': role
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

# ============================================================================
# Items Endpoints
# ============================================================================

@app.route('/api/items', methods=['GET'])
@require_auth
def get_items():
    """
    Retrieve all lost items from the database.
    Only accessible to authenticated students and staff.
    
    Returns:
    - 200: List of items with all details
    - 401: Not authenticated
    - 500: Database error
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Query to get all items (excluding deleted items)
        query = '''
            SELECT 
                item_id,
                description,
                category,
                location_found,
                pickup_at,
                date_found,
                status,
                image_url,
                found_by_desk,
                created_at
            FROM items
            WHERE status != 'deleted'
            ORDER BY date_found DESC
        '''
        
        cursor.execute(query)
        rows = cursor.fetchall()
        conn.close()
        
        # Convert rows to list of dictionaries
        items = []
        for row in rows:
            items.append({
                'item_id': row['item_id'],
                'description': row['description'],
                'category': row['category'],
                'location_found': row['location_found'],
                'pickup_at': row['pickup_at'],
                'date_found': row['date_found'],
                'status': row['status'],
                'image_url': row['image_url'],
                'found_by_desk': row['found_by_desk'],
                'created_at': row['created_at']
            })
        
        return jsonify({
            'items': items,
            'count': len(items)
        }), 200
        
    except sqlite3.Error as err:
        print(f"Database Error: {err}")
        return jsonify({'error': 'Failed to retrieve items'}), 500
    except Exception as err:
        print(f"Error: {err}")
        return jsonify({'error': 'An unexpected error occurred'}), 500

@app.route('/api/items', methods=['POST'])
@require_role('staff')
def create_item():
    """
    Create a new lost-and-found item.
    Only accessible to authenticated staff members.
    
    Request body:
    {
        "description": "Lost wallet",
        "category": "cards",
        "location_found": "Library",
        "pickup_at": "SLC",
        "date_found": "2025-11-20 10:00:00",
        "image_url": "https://example.com/image.jpg",
        "found_by_desk": "SLC",
        "status": "unclaimed"
    }
    
    Required fields: category, location_found, pickup_at, date_found, found_by_desk
    Optional fields: description, image_url, status (defaults to 'unclaimed')
    
    Returns:
    - 201: Item created successfully
    - 400: Missing required fields or validation error
    - 403: Not staff (insufficient privileges)
    - 500: Database error
    """
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body required'}), 400
    
    # Validate required fields
    required_fields = ['category', 'location_found', 'pickup_at', 'date_found', 'found_by_desk']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'Missing required field: {field}'}), 400
    
    # Validate pickup_at
    valid_pickup_locations = ['SLC', 'PAC', 'CIF']
    if data.get('pickup_at') not in valid_pickup_locations:
        return jsonify({
            'error': f'Invalid pickup_at. Must be one of: {", ".join(valid_pickup_locations)}'
        }), 400
    
    # Validate status if provided
    if 'status' in data and data['status'] not in ['unclaimed', 'claimed', 'deleted']:
        return jsonify({
            'error': "Invalid status. Must be one of: 'unclaimed', 'claimed', 'deleted'"
        }), 400
    
    # Validate date_found format (should be ISO format or SQLite datetime format)
    date_found = data.get('date_found')
    try:
        # Try to parse the date to ensure it's valid
        if isinstance(date_found, str):
            datetime.fromisoformat(date_found.replace('Z', '+00:00'))
        elif not isinstance(date_found, str):
            return jsonify({'error': 'date_found must be a string in ISO format'}), 400
    except ValueError:
        return jsonify({'error': 'Invalid date_found format. Use ISO format (YYYY-MM-DD HH:MM:SS)'}), 400
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Get current user ID from session
        user_id = session.get('user_id')
        
        # Insert new item
        cursor.execute('''
            INSERT INTO items (
                description,
                category,
                location_found,
                pickup_at,
                date_found,
                status,
                image_url,
                found_by_desk,
                created_by_user_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data.get('description'),
            data.get('category'),
            data.get('location_found'),
            data.get('pickup_at'),
            data.get('date_found'),
            data.get('status', 'unclaimed'),
            data.get('image_url'),
            data.get('found_by_desk'),
            user_id
        ))
        
        item_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        # Return created item
        return jsonify({
            'message': 'Item created successfully',
            'item': {
                'item_id': item_id,
                'description': data.get('description'),
                'category': data.get('category'),
                'location_found': data.get('location_found'),
                'pickup_at': data.get('pickup_at'),
                'date_found': data.get('date_found'),
                'status': data.get('status', 'unclaimed'),
                'image_url': data.get('image_url'),
                'found_by_desk': data.get('found_by_desk'),
                'created_by_user_id': user_id
            }
        }), 201
        
    except sqlite3.Error as err:
        print(f"Database Error: {err}")
        return jsonify({'error': 'Failed to create item'}), 500
    except Exception as err:
        print(f"Error: {err}")
        return jsonify({'error': 'An unexpected error occurred'}), 500

@app.route('/', methods=['GET'])
def index():
    """Root endpoint with API information."""
    return jsonify({
        'service': 'UW Lost-and-Found App - API',
        'version': '2.0.0',
        'sprint': 'Sprint 2',
        'endpoints': {
            'POST /auth/login': 'Login (student/staff with @uwaterloo.ca email)',
            'POST /auth/register': 'Register student/staff account (@uwaterloo.ca only)',
            'POST /auth/logout': 'Logout',
            'GET /auth/verify-session': 'Verify session',
            'GET /auth/me': 'Get current user',
            'GET /api/items': 'Get all lost items (authenticated)',
            'POST /api/items': 'Create new item (staff only)',
            'GET /health': 'Health check'
        }
    }), 200

if __name__ == '__main__':
    # Use port 5001 by default to avoid AirPlay Receiver conflict on macOS
    # Port 5000 is often taken by macOS AirPlay Receiver
    # To use port 5000, disable AirPlay: System Preferences → General → AirDrop & Handoff
    port = 5001
    print(f"🚀 Starting backend on port {port}")
    print("💡 If you want to use port 5000, disable AirPlay Receiver in System Preferences")
    app.run(debug=True, host='0.0.0.0', port=port)

