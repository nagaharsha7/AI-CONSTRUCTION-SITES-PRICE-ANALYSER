import os
import hashlib
import secrets
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
import jwt
from dotenv import load_dotenv

from database import db_get_user_by_email, db_create_user, db_get_user_by_id

# Load environment
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", "..", ".env"))

JWT_SECRET = os.getenv("JWT_SECRET", "default_jwt_secret_key_change_me_in_production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

auth_bp = Blueprint("auth", __name__)

def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.sha256((password + salt).encode('utf-8')).hexdigest()
    return f"{salt}:{pwd_hash}"

def check_password(password: str, stored_hash: str) -> bool:
    try:
        salt, pwd_hash = stored_hash.split(":")
        check_hash = hashlib.sha256((password + salt).encode('utf-8')).hexdigest()
        return secrets.compare_digest(pwd_hash, check_hash)
    except Exception:
        return False

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=ALGORITHM)

def token_required(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
                
        if not token:
            return jsonify({"detail": "Authentication token is missing"}), 401
            
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
            user_id = payload.get("sub")
            if user_id is None:
                return jsonify({"detail": "Token payload validation failed"}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({"detail": "Authentication token expired"}), 401
        except jwt.PyJWTError:
            return jsonify({"detail": "Invalid authentication token"}), 401
            
        user = db_get_user_by_id(user_id)
        if user is None:
            return jsonify({"detail": "User not found or unauthorized"}), 401
            
        return f(user, *args, **kwargs)
    return decorated

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    
    if not name or not email or not password:
        return jsonify({"detail": "Please fill in all registration fields"}), 400
        
    if len(password) < 6:
        return jsonify({"detail": "Password must be at least 6 characters"}), 400
        
    existing_user = db_get_user_by_email(email)
    if existing_user:
        return jsonify({"detail": "A user with this email is already registered"}), 400
        
    password_hash = hash_password(password)
    try:
        new_user = db_create_user(name, email, password_hash)
        return jsonify({
            "id": str(new_user.id),
            "name": new_user.name,
            "email": new_user.email
        }), 201
    except Exception as e:
        return jsonify({"detail": f"Database error: {str(e)}"}), 500

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    
    if not email or not password:
        return jsonify({"detail": "Invalid credentials fields"}), 400
        
    user = db_get_user_by_email(email)
    if not user or not check_password(password, user.password_hash):
        return jsonify({"detail": "Invalid email or password"}), 401
        
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "name": user.name},
        expires_delta=access_token_expires
    )
    
    return jsonify({
        "access_token": access_token,
        "token_type": "bearer",
        "user_name": user.name,
        "user_email": user.email
    })
