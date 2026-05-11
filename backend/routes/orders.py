from flask import Blueprint, request, jsonify
from database import connect_db
from datetime import datetime
from utils.logging_utils import log_event
from utils.auth_middleware import token_required
import sqlite3

orders_bp = Blueprint("orders", __name__)


@orders_bp.route("/checkout", methods=["POST"])
@token_required
def checkout():

    data = request.json
    user_id = request.user["user_id"]

    conn = connect_db()
    cur = conn.cursor()

    user_id = request.user["user_id"]
    print("CHECKOUT USER:", user_id)

    # GET CART ITEMS
    cur.execute(
        """
        SELECT cart_items.plant_id,
               plants.price,
               cart_items.quantity,
               plants.stock
        FROM cart_items
        JOIN plants ON cart_items.plant_id = plants.id
        WHERE cart_items.user_id=?
    """,
        (user_id,),
    )

    cart_items = cur.fetchall()

    if not cart_items:
        conn.close()
        return jsonify({"error": "Cart is empty"}), 400

    print("CART ITEMS:", cart_items)

    total_amount = 0

    # CHECK STOCK
    for item in cart_items:
        plant_id, price, quantity, stock = item

        if quantity > stock:
            conn.close()
            return jsonify({"error": "Stock not available"}), 400

        total_amount += price * quantity

    # CREATE ORDER
    cur.execute(
        """
        INSERT INTO orders (user_id, total_amount, status, created_at)
        VALUES (?, ?, ?, ?)
    """,
        (user_id, total_amount, "processing", datetime.now().isoformat()),
    )

    order_id = cur.lastrowid

    # MOVE ITEMS TO ORDER_ITEMS
    for item in cart_items:

        plant_id, price, quantity, stock = item

        cur.execute(
            """
            INSERT INTO order_items
            (order_id, plant_id, quantity, price)
            VALUES (?, ?, ?, ?)
        """,
            (order_id, plant_id, quantity, price),
        )

        # UPDATE STOCK
        cur.execute(
            """
            UPDATE plants
            SET stock = stock - ?
            WHERE id = ?
        """,
            (quantity, plant_id),
        )

    # CLEAR CART
    cur.execute("DELETE FROM cart_items WHERE user_id=?", (user_id,))

    conn.commit()
    conn.close()

    # LOG EVENT
    log_event(user_id, "user", "ORDER_CREATED", f"User ID : {user_id} Placed Order ID : {order_id}.")

    return jsonify({"message": "Order placed successfully", "order_id": order_id})


@orders_bp.route("/orders/my", methods=["GET"])
@token_required
def get_my_orders():

    user_id = request.user["user_id"]

    conn = connect_db()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, total_amount, status, created_at
        FROM orders
        WHERE user_id=?
        ORDER BY created_at DESC
        """,
        (user_id,),
    )

    orders = cur.fetchall()

    result = []

    for order in orders:

        order_id = order[0]

        cur.execute(
            """
            SELECT plants.name,
                   plants.image_url,
                   order_items.quantity,
                   order_items.price
            FROM order_items
            JOIN plants ON order_items.plant_id = plants.id
            WHERE order_items.order_id=?
            """,
            (order_id,),
        )

        items = cur.fetchall()

        item_list = []

        for item in items:
            item_list.append(
                {
                    "plant": item[0],
                    "image": item[1],
                    "quantity": item[2],
                    "price": item[3],
                }
            )

        result.append(
            {
                "order_id": order[0],
                "total_amount": order[1],
                "status": order[2],
                "created_at": order[3],
                "items": item_list,
            }
        )

    conn.close()

    return jsonify(result)


# -----------------------------
# USER CANCEL ORDER
# -----------------------------
@orders_bp.route("/orders/<int:order_id>/cancel", methods=["PUT"])
@token_required
def cancel_order(order_id):

    user_id = request.user["user_id"]

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # Ensure order belongs to user
    cur.execute(
        """
        SELECT id, status
        FROM orders
        WHERE id=? AND user_id=?
        """,
        (order_id, user_id),
    )

    order = cur.fetchone()

    if not order:
        conn.close()
        return jsonify({"error": "Order not found"}), 404

    if order["status"] == "cancelled":
        conn.close()
        return jsonify({"error": "Order already cancelled"}), 400

    # Restore stock
    cur.execute(
        """
        SELECT plant_id, quantity
        FROM order_items
        WHERE order_id=?
        """,
        (order_id,),
    )

    items = cur.fetchall()

    for item in items:
        cur.execute(
            """
            UPDATE plants
            SET stock = stock + ?
            WHERE id = ?
            """,
            (item["quantity"], item["plant_id"]),
        )

    # Update order status
    cur.execute(
        """
        UPDATE orders
        SET status='cancelled'
        WHERE id=?
        """,
        (order_id,),
    )

    conn.commit()
    conn.close()

    log_event(user_id, "user", "ORDER_CANCELLED", f"Order ID : {order_id} cancelled by user.")

    return jsonify({"message": "Order cancelled successfully"})

