from flask import Blueprint, request, jsonify
from database import connect_db
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
from utils.logging_utils import log_event
from utils.jwt_utils import generate_token
import sqlite3
from utils.auth_middleware import token_required


auth_bp = Blueprint("auth", __name__)


# -------------------------
# USER REGISTRATION
# -------------------------
@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    conn = connect_db()
    cur = conn.cursor()

    # Check if email already exists
    cur.execute("SELECT * FROM users WHERE email=?", (email,))
    existing_user = cur.fetchone()

    if existing_user:
        conn.close()
        return jsonify({"error": "Email already registered"}), 400

    hashed_password = generate_password_hash(password)

    cur.execute(
        """
        INSERT INTO users (name, email, password, role, created_at)
        VALUES (?, ?, ?, ?, ?)
    """,
        (name, email, hashed_password, "user", datetime.now().isoformat()),
    )

    conn.commit()

    log_event(cur.lastrowid, "user", "REGISTER", f"{name} registered. User ID:{cur.lastrowid}")

    conn.close()

    return jsonify({"message": "User registered successfully"}), 201


# -------------------------
# USER LOGIN
# -------------------------
@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.json
    email = data.get("email")
    password = data.get("password")

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, email, password, is_active, role
        FROM users
        WHERE email=?
        """,
        (email,),
    )

    user = cur.fetchone()
    conn.close()

    # Check if user exists
    if not user:
        return jsonify({"error": "Invalid credentials"}), 400

    # Check if account disabled
    if user["is_active"] == 0:
        return jsonify({"error": "Account disabled by admin"}), 403

    # Check password
    if not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid credentials"}), 400
    
    # admin login reject
    if user["role"] == "admin":
        return jsonify({"error":"Please Login through Admin Login Panel."}), 400
    
    temp_user_id = user["id"]

    log_event(user["id"], "user", "LOGIN", f"User ID:{temp_user_id} logged in.")

    token = generate_token(user["id"], "user")

    return jsonify({"message": "Login successful", "token": token, "role": "user"})


# -------------------------
# ADMIN LOGIN
# -------------------------
@auth_bp.route("/admin-login", methods=["POST"])
def admin_login():

    data = request.json
    email = data.get("email")
    password = data.get("password")

    conn = connect_db()
    cur = conn.cursor()

    cur.execute("SELECT * FROM users WHERE email=? AND role='admin'", (email,))
    admin = cur.fetchone()

    conn.close()

    if not admin:
        return jsonify({"error": "Invalid admin credentials"}), 400

    stored_password = admin[3]

    if not check_password_hash(stored_password, password):
        return jsonify({"error": "Invalid admin credentials"}), 400

    log_event(admin[0], "admin", "LOGIN", "Admin logged in")

    token = generate_token(admin[0], "admin")

    return jsonify(
        {"message": "Admin login successful", "token": token, "role": "admin"}
    )


# -------------------------
# GET USER PROFILE
# -------------------------
@auth_bp.route("/profile", methods=["GET"])
@token_required
def get_profile():

    user_id = request.user["user_id"]

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT name, email
        FROM users
        WHERE id=?
        """,
        (user_id,),
    )

    user = cur.fetchone()
    conn.close()

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({"name": user["name"], "email": user["email"]})


# -------------------------
# CHANGE PASSWORD
# -------------------------
@auth_bp.route("/change-password", methods=["PUT"])
@token_required
def change_password():

    data = request.json

    old_password = data.get("old_password")
    new_password = data.get("new_password")

    user_id = request.user["user_id"]

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT password
        FROM users
        WHERE id=?
        """,
        (user_id,),
    )

    user = cur.fetchone()

    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    if not check_password_hash(user["password"], old_password):
        conn.close()
        return jsonify({"error": "Old password incorrect"}), 400

    new_hash = generate_password_hash(new_password)

    cur.execute(
        """
        UPDATE users
        SET password=?
        WHERE id=?
        """,
        (new_hash, user_id),
    )

    conn.commit()
    conn.close()

    log_event(user_id, "user", "PASSWORD_CHANGE", f"User ID : {user_id} changed Password.")

    return jsonify({"message": "Password updated successfully"})
