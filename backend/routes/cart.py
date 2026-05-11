from flask import Blueprint, request, jsonify
from database import connect_db
from datetime import datetime
from utils.auth_middleware import token_required

cart_bp = Blueprint("cart", __name__)


# ADD TO CART
@cart_bp.route("/cart/add", methods=["POST"])
@token_required
def add_to_cart():

    data = request.json

    user_id = request.user["user_id"]
    plant_id = data.get("plant_id")
    quantity = data.get("quantity")

    conn = connect_db()
    cur = conn.cursor()

    # CHECK PLANT STOCK
    cur.execute("SELECT stock FROM plants WHERE id=?", (plant_id,))
    plant = cur.fetchone()

    if not plant:
        conn.close()
        return jsonify({"error": "Plant not found"}), 404

    stock = plant[0]

    if quantity > stock:
        conn.close()
        return jsonify({"error": "Not enough stock available"}), 400

    # CHECK IF ITEM ALREADY IN CART
    cur.execute(
        """
        SELECT id, quantity FROM cart_items
        WHERE user_id=? AND plant_id=?
    """,
        (user_id, plant_id),
    )

    existing = cur.fetchone()

    if existing:
        cart_id = existing[0]
        new_quantity = existing[1] + quantity

        if new_quantity > stock:
            conn.close()
            return jsonify({"error": "Stock limit exceeded"}), 400

        cur.execute(
            """
            UPDATE cart_items
            SET quantity=?
            WHERE id=?
        """,
            (new_quantity, cart_id),
        )

    else:
        cur.execute(
            """
            INSERT INTO cart_items (user_id, plant_id, quantity, added_at)
            VALUES (?, ?, ?, ?)
        """,
            (user_id, plant_id, quantity, datetime.now().isoformat()),
        )

    conn.commit()
    conn.close()

    return jsonify({"message": "Item added to cart"})


# VIEW CART
@cart_bp.route("/cart", methods=["GET"])
@token_required
def view_cart():

    user_id = request.user["user_id"]

    conn = connect_db()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT cart_items.id,
                plants.name,
                plants.price,
                cart_items.quantity,
                plants.image_url,
                plants.stock
        FROM cart_items
        JOIN plants ON cart_items.plant_id = plants.id
        WHERE cart_items.user_id=?
    """,
        (user_id,),
    )

    items = cur.fetchall()

    conn.close()

    cart = []

    for item in items:
        cart.append(
            {
                "cart_item_id": item[0],
                "name": item[1],
                "price": item[2],
                "quantity": item[3],
                "image_url": item[4],
                "stock": item[5],
            }
        )

    return jsonify(cart)


# REMOVE ITEM FROM CART
@cart_bp.route("/cart/remove/<int:cart_item_id>", methods=["DELETE"])
@token_required
def remove_item(cart_item_id):

    user_id = request.user["user_id"]

    conn = connect_db()
    cur = conn.cursor()

    cur.execute(
        """
        DELETE FROM cart_items
        WHERE id=? AND user_id=?
    """,
        (cart_item_id, user_id),
    )

    if cur.rowcount == 0:
        conn.close()
        return jsonify({"error": "Cart item not found"}), 404

    conn.commit()
    conn.close()

    return jsonify({"message": "Item removed from cart"})


# UPDATE CART QUANTITY
@cart_bp.route("/cart/update/<int:cart_item_id>", methods=["PUT"])
@token_required
def update_quantity(cart_item_id):

    data = request.json
    quantity = data.get("quantity")

    user_id = request.user["user_id"]

    conn = connect_db()
    cur = conn.cursor()

    # Get cart item and plant id
    cur.execute(
        """
        SELECT plant_id
        FROM cart_items
        WHERE id=? AND user_id=?
    """,
        (cart_item_id, user_id),
    )

    item = cur.fetchone()

    if not item:
        conn.close()
        return jsonify({"error": "Cart item not found"}), 404

    plant_id = item[0]

    # Check plant stock
    cur.execute(
        """
        SELECT stock
        FROM plants
        WHERE id=?
    """,
        (plant_id,),
    )

    plant = cur.fetchone()

    if not plant:
        conn.close()
        return jsonify({"error": "Plant not found"}), 404

    stock = plant[0]

    if quantity > stock:
        conn.close()
        return jsonify({"error": "Requested quantity exceeds available stock"}), 400

    # Update quantity
    cur.execute(
        """
        UPDATE cart_items
        SET quantity=?
        WHERE id=? AND user_id=?
    """,
        (quantity, cart_item_id, user_id),
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Cart updated"})
