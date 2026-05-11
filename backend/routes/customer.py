from flask import Blueprint, jsonify, request
from database import connect_db
from utils.auth_middleware import token_required
import sqlite3

customer_bp = Blueprint("customer", __name__)


@customer_bp.route("/customer/dashboard", methods=["GET"])
@token_required
def customer_dashboard():

    user_id = request.user["user_id"]

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # plants available
    cur.execute(
        """
        SELECT COUNT(*) as count
        FROM plants
        WHERE stock > 0
    """
    )
    plants_available = cur.fetchone()["count"]

    # cart items
    cur.execute(
        """
        SELECT COALESCE(SUM(quantity),0) as count
        FROM cart_items
        WHERE user_id=?
    """,
        (user_id,),
    )
    cart_items = cur.fetchone()["count"]

    # processing orders
    cur.execute(
        """
        SELECT COUNT(*) as count
        FROM orders
        WHERE user_id=? AND status='processing'
    """,
        (user_id,),
    )
    orders_processing = cur.fetchone()["count"]

    # completed orders
    cur.execute(
        """
        SELECT COUNT(*) as count
        FROM orders
        WHERE user_id=? AND status='completed'
    """,
        (user_id,),
    )
    orders_completed = cur.fetchone()["count"]

    conn.close()

    return jsonify(
        {
            "plants_available": plants_available,
            "cart_items": cart_items,
            "orders_processing": orders_processing,
            "orders_completed": orders_completed,
        }
    )
