from flask import Blueprint, request, jsonify
from database import connect_db
from datetime import datetime
from utils.logging_utils import log_event
from utils.auth_middleware import token_required
import os
import time
from werkzeug.utils import secure_filename
from flask import send_from_directory

plants_bp = Blueprint("plants", __name__)


# -----------------------------
# GET ALL PLANTS (Customer Shop)
# -----------------------------
@plants_bp.route("/plants", methods=["GET"])
def get_plants():

    conn = connect_db()
    cur = conn.cursor()

    cur.execute("SELECT * FROM plants")
    plants = cur.fetchall()

    conn.close()

    result = []

    for plant in plants:
        result.append(
            {
                "id": plant[0],
                "name": plant[1],
                "price": plant[2],
                "description": plant[3],
                "category": plant[4],
                "stock": plant[5],
                "image_url": plant[6],
            }
        )

    return jsonify(result)


# -----------------------------
# SERVE PLANT IMAGES                FOR BOTH BLOBS AND NORMAL IMAGES
# -----------------------------
@plants_bp.route("/uploads/<path:filename>")
def uploaded_file(filename):

    uploads_folder = os.path.join(os.getcwd(), "uploads")

    return send_from_directory(uploads_folder, filename)


# -----------------------------
# ADD PLANT (Admin)
# -----------------------------
@plants_bp.route("/admin/plants", methods=["POST"])
@token_required
def add_plant():

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    name = request.form.get("name")
    price = request.form.get("price")
    description = request.form.get("description")
    category = request.form.get("category")
    stock = request.form.get("stock")

    file = request.files.get("image")

    filename = secure_filename(file.filename)

    unique_name = str(int(time.time())) + "_" + filename

    filepath = os.path.join("uploads", unique_name)

    file.save(filepath)

    image_url = unique_name

    if category not in ["indoor", "medicinal", "flowering"]:
        return jsonify({"error": "Invalid category"}), 400

    conn = connect_db()
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO plants
        (name, price, description, category, stock, image_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """,
        (
            name,
            price,
            description,
            category,
            stock,
            image_url,
            datetime.now().isoformat(),
        ),
    )

    conn.commit()

    log_event(
        request.user["user_id"], "admin", "PLANT_ADDED", f"{name} added to catalog at Plant ID : {cur.lastrowid}."
    )

    conn.close()

    return jsonify({"message": "Plant added successfully"})


# -----------------------------
# UPDATE PLANT (Admin)
# -----------------------------
@plants_bp.route("/admin/plants/<int:plant_id>", methods=["PUT"])
@token_required
def update_plant(plant_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    name = request.form.get("name")
    price = request.form.get("price")
    description = request.form.get("description")
    category = request.form.get("category")
    stock = request.form.get("stock")

    file = request.files.get("image")

    image_url = None

    if file:

        filename = secure_filename(file.filename)

        unique_name = str(int(time.time())) + "_" + filename

        filepath = os.path.join("uploads", unique_name)

        file.save(filepath)

        image_url = unique_name

    if category not in ["indoor", "medicinal", "flowering"]:
        return jsonify({"error": "Invalid category"}), 400

    conn = connect_db()
    cur = conn.cursor()

    if image_url:

        # get old image
        cur.execute("SELECT image_url FROM plants WHERE id=?", (plant_id,))
        old_image = cur.fetchone()

        if old_image and old_image[0]:
            old_path = os.path.join("uploads", old_image[0])

            if os.path.exists(old_path):
                os.remove(old_path)

        cur.execute(
            """
            UPDATE plants
            SET name=?, price=?, description=?, category=?, stock=?, image_url=?
            WHERE id=?
            """,
            (name, price, description, category, stock, image_url, plant_id),
        )

    else:
        cur.execute(
            """
            UPDATE plants
            SET name=?, price=?, description=?, category=?, stock=?
            WHERE id=?
            """,
            (name, price, description, category, stock, plant_id),
        )

    conn.commit()

    log_event(
        request.user["user_id"],
        "admin",
        "PLANT_UPDATED",
        f"Plant ID : {plant_id} updated.",
    )

    conn.close()

    return jsonify({"message": "Plant updated successfully"})


# -----------------------------
# DELETE PLANT (Admin)
# -----------------------------
@plants_bp.route("/admin/plants/<int:plant_id>", methods=["DELETE"])
@token_required
def delete_plant(plant_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    cur = conn.cursor()

    # get image filename
    cur.execute("SELECT image_url FROM plants WHERE id=?", (plant_id,))
    plant = cur.fetchone()

    if plant and plant[0]:

        image_path = os.path.join("uploads", plant[0])

        if os.path.exists(image_path):
            os.remove(image_path)

    cur.execute("DELETE FROM plants WHERE id=?", (plant_id,))

    conn.commit()
    conn.close()

    log_event(
        request.user["user_id"], "admin", "PLANT_DELETED", f"Plant ID : {plant_id} deleted."
    )

    return jsonify({"message": "Plant deleted"})
