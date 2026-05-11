from flask import Blueprint, request, jsonify
from datetime import datetime
import os
import uuid

from database import connect_db
from utils.prediction_model import predict_disease
from routes.auth import token_required

from utils.logging_utils import log_event

predictions_bp = Blueprint("predictions", __name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "..", "uploads", "predictions")
UPLOAD_FOLDER = os.path.abspath(UPLOAD_FOLDER)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ============================
# ANALYZE PLANT IMAGE
# ============================


@predictions_bp.route("/predict-disease", methods=["POST"])
@token_required
def analyze_plant():

    user = request.user
    user_id = user["user_id"] 

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"error": "Invalid file"}), 400

    # Generate unique filename
    extension = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4().hex}{extension}"

    absolute_path = os.path.join(UPLOAD_FOLDER, unique_name)

    file.save(absolute_path)

    # Path stored in DB
    file_path = f"uploads/predictions/{unique_name}"

    # Run ML prediction
    result = predict_disease(absolute_path)

    conn = connect_db()
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO plant_predictions
        (user_id, image_path, predicted_disease, status, confidence, treatment, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            file_path,
            result["disease"],
            result["status"],
            result["confidence"],
            result["treatment"],
            datetime.now().isoformat(),
        ),
    )

    conn.commit()
    conn.close()

    log_event(user_id, user["role"], "ANALYSIS_GENERATED", f"User ID : {user_id} Generated Plant Analysis.")

    return jsonify(result)


# ============================
# USER VIEW OWN PREDICTIONS
# ============================


@predictions_bp.route("/predictions/my", methods=["GET"])
@token_required
def get_my_predictions():

    user = request.user
    user_id = user["user_id"]  # ✅ correct key

    conn = connect_db()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT * FROM plant_predictions
        WHERE user_id = ?
        ORDER BY created_at DESC
        """,
        (user_id,),
    )

    rows = cur.fetchall()

    results = [dict(row) for row in rows]

    conn.close()

    return jsonify(results)


# ============================
# ADMIN PLANT ANALYSIS REPORT
# ============================


@predictions_bp.route("/predictions/all", methods=["GET"])
@token_required
def get_all_predictions():

    user = request.user

    if user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    # optional user filter
    selected_user = request.args.get("user")

    conn = connect_db()
    cur = conn.cursor()

    if selected_user and selected_user != "all":

        cur.execute(
            """
            SELECT 
                plant_predictions.*,
                users.name AS username,
                users.email AS user_email
            FROM plant_predictions
            JOIN users 
            ON users.id = plant_predictions.user_id
            WHERE plant_predictions.user_id = ?
            ORDER BY plant_predictions.created_at DESC
            """,
            (selected_user,),
        )

    else:

        cur.execute(
            """
            SELECT 
                plant_predictions.*,
                users.name AS username,
                users.email AS user_email
            FROM plant_predictions
            JOIN users 
            ON users.id = plant_predictions.user_id
            ORDER BY plant_predictions.created_at DESC
            """
        )

    rows = cur.fetchall()

    results = [dict(row) for row in rows]

    conn.close()

    return jsonify(results)
