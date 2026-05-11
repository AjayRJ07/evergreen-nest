from flask import Blueprint, jsonify, request
from database import connect_db
from utils.logging_utils import log_event
from utils.auth_middleware import token_required
import sqlite3

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/admin/event-logs", methods=["GET"])
@token_required

# FETCH EVENT LOGS


def get_event_logs():

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT 
            event_logs.user_id,
            users.email,
            event_logs.role,
            event_logs.action,
            event_logs.details,
            event_logs.timestamp
        FROM event_logs
        LEFT JOIN users
        ON event_logs.user_id = users.id
        ORDER BY event_logs.timestamp DESC
        """
    )

    logs = cur.fetchall()
    conn.close()

    result = []

    for log in logs:
        result.append(
            {
                "email": log["email"] if log["email"] else "Admin",
                "role": log["role"],
                "action": log["action"],
                "details": log["details"],
                "timestamp": log["timestamp"],
            }
        )

    return jsonify(result)


# get all users


@admin_bp.route("/admin/users", methods=["GET"])
@token_required
def get_users():

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
    SELECT 
        users.id,
        users.name,
        users.email,
        users.is_active,

        COUNT(orders.id) as total_orders,

        SUM(CASE WHEN orders.status='processing' THEN 1 ELSE 0 END) as processing,
        SUM(CASE WHEN orders.status='completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN orders.status='cancelled' THEN 1 ELSE 0 END) as cancelled

    FROM users
    LEFT JOIN orders ON users.id = orders.user_id
    GROUP BY users.id
    ORDER BY users.created_at DESC
    """
    )

    users = cur.fetchall()
    conn.close()

    return jsonify([dict(u) for u in users])


# disable user


@admin_bp.route("/admin/users/<int:user_id>/disable", methods=["PUT"])
@token_required
def disable_user(user_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    cur = conn.cursor()

    cur.execute("UPDATE users SET is_active=0 WHERE id=?", (user_id,))

    conn.commit()
    conn.close()

    log_event(1, "admin", "USER_DISABLED", f"User ID : {user_id} has been Disabled.")

    return jsonify({"message": "User disabled"})


# enable user


@admin_bp.route("/admin/users/<int:user_id>/enable", methods=["PUT"])
@token_required
def enable_user(user_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    cur = conn.cursor()

    cur.execute("UPDATE users SET is_active=1 WHERE id=?", (user_id,))

    conn.commit()
    conn.close()

    log_event(1, "admin", "USER_ENABLED", f"User ID : {user_id} has been Enabled.")

    return jsonify({"message": "User enabled"})


# -----------------------------
# GET USER ORDERS (ADMIN)
# -----------------------------
@admin_bp.route("/admin/users/<int:user_id>/orders", methods=["GET"])
@token_required
def get_user_orders(user_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT 
            orders.id AS order_id,
            orders.total_amount,
            orders.status,
            orders.created_at,

            plants.name AS plant_name,
            plants.image_url,
            order_items.quantity,
            order_items.price

        FROM orders

        JOIN order_items 
        ON orders.id = order_items.order_id

        JOIN plants 
        ON order_items.plant_id = plants.id

        WHERE orders.user_id = ?

        ORDER BY orders.created_at DESC
        """,
        (user_id,),
    )

    rows = cur.fetchall()
    conn.close()

    orders = {}

    for row in rows:

        oid = row["order_id"]

        if oid not in orders:

            orders[oid] = {
                "order_id": oid,
                "total_amount": row["total_amount"],
                "status": row["status"],
                "created_at": row["created_at"],
                "items": [],
            }

        orders[oid]["items"].append(
            {
                "plant_name": row["plant_name"],
                "image": row["image_url"],
                "quantity": row["quantity"],
                "price": row["price"],
            }
        )

    return jsonify(list(orders.values()))


# -----------------------------
# UPDATE ORDER STATUS
# -----------------------------
@admin_bp.route("/admin/orders/<int:order_id>/status", methods=["PUT"])
@token_required
def update_order_status(order_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    data = request.json
    status = data.get("status")

    if status not in ["processing", "completed", "cancelled"]:
        return jsonify({"error": "Invalid status"}), 400

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # Check current status
    cur.execute(
        """
        SELECT status
        FROM orders
        WHERE id=?
        """,
        (order_id,),
    )

    order = cur.fetchone()

    if not order:
        conn.close()
        return jsonify({"error": "Order not found"}), 404

    # Restore stock if admin cancels order
    if status == "cancelled" and order["status"] != "cancelled":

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

    cur.execute(
        """
        UPDATE orders
        SET status=?
        WHERE id=?
        """,
        (status, order_id),
    )

    conn.commit()
    conn.close()

    log_event(1, "admin", "ORDER_UPDATED", f"Order ID : {order_id} status updated to {status}.")

    return jsonify({"message": "Order status updated"})


# -----------------------------
# SYSTEM REPORT
# -----------------------------
@admin_bp.route("/admin/report/system", methods=["GET"])
@token_required
def system_report():

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # total users
    cur.execute("SELECT COUNT(*) as total FROM users WHERE role='user'")
    total_users = cur.fetchone()["total"]

    # total orders
    cur.execute("SELECT COUNT(*) as total FROM orders")
    total_orders = cur.fetchone()["total"]

    # order status counts
    cur.execute("SELECT COUNT(*) FROM orders WHERE status='processing'")
    processing = cur.fetchone()[0]

    cur.execute("SELECT COUNT(*) FROM orders WHERE status='completed'")
    completed = cur.fetchone()[0]

    cur.execute("SELECT COUNT(*) FROM orders WHERE status='cancelled'")
    cancelled = cur.fetchone()[0]

    # revenue
    cur.execute("SELECT SUM(total_amount) FROM orders WHERE status='completed'")
    revenue = cur.fetchone()[0] or 0

    # top plants (WITH IMAGE)
    cur.execute(
        """
            SELECT plants.name,
                plants.stock,
                plants.image_url,
                SUM(order_items.quantity) as sold
            FROM order_items
            JOIN plants ON plants.id = order_items.plant_id
            GROUP BY plants.id
            ORDER BY sold DESC
            LIMIT 5
        """
    )

    top_plants = [dict(row) for row in cur.fetchall()]

    conn.close()

    log_event(1, "admin", "SYSTEM_REPORT", "System Report Generated.")

    return jsonify(
        {
            "total_users": total_users,
            "total_orders": total_orders,
            "processing": processing,
            "completed": completed,
            "cancelled": cancelled,
            "revenue": revenue,
            "top_plants": top_plants,
        }
    )
    


# -----------------------------
# USER REPORT
# -----------------------------
@admin_bp.route("/admin/report/user/<int:user_id>", methods=["GET"])
@token_required
def user_report(user_id):

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # user info
    cur.execute("SELECT name,email FROM users WHERE id=?", (user_id,))
    user = dict(cur.fetchone())

    # orders with plant image
    cur.execute(
        """
        SELECT 
            orders.id as order_id,
            orders.status,
            orders.total_amount,
            orders.created_at,

            plants.name as plant_name,
            plants.image_url,
            order_items.quantity

        FROM orders

        JOIN order_items ON orders.id = order_items.order_id
        JOIN plants ON plants.id = order_items.plant_id

        WHERE orders.user_id=?

        ORDER BY orders.created_at DESC
    """,
        (user_id,),
    )

    rows = cur.fetchall()

    orders = {}

    for row in rows:

        oid = row["order_id"]

        if oid not in orders:
            orders[oid] = {
                "order_id": oid,
                "date": row["created_at"],
                "status": row["status"],
                "total": row["total_amount"],
                "items": [],
            }

        orders[oid]["items"].append(
            {
                "plant": row["plant_name"],
                "image": row["image_url"],
                "quantity": row["quantity"],
            }
        )

    conn.close()

    log_event(1, "admin", "USER_REPORT", f"Report for User ID : {user_id} generated.")

    return jsonify({"user": user, "orders": list(orders.values())})


# -----------------------------
# ORDERS REPORT
# -----------------------------
@admin_bp.route("/admin/report/orders", methods=["GET"])
@token_required
def orders_report():

    start = request.args.get("start")
    end = request.args.get("end")

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT 
            orders.id as order_id,
            users.name as user,
            orders.total_amount,
            orders.status,
            orders.created_at,

            plants.name as plant_name,
            plants.image_url,
            order_items.quantity

        FROM orders

        JOIN users ON users.id = orders.user_id
        JOIN order_items ON orders.id = order_items.order_id
        JOIN plants ON plants.id = order_items.plant_id

        WHERE substr(orders.created_at,1,10) BETWEEN ? AND ?

        ORDER BY orders.created_at DESC
        """,
        (start, end),
    )

    rows = cur.fetchall()
    conn.close()

    orders = {}

    for row in rows:

        oid = row["order_id"]

        if oid not in orders:

            orders[oid] = {
                "order_id": oid,
                "user": row["user"],
                "total_amount": row["total_amount"],
                "status": row["status"],
                "created_at": row["created_at"],
                "items": [],
            }

        orders[oid]["items"].append(
            {
                "plant": row["plant_name"],
                "image": row["image_url"],
                "quantity": row["quantity"],
            }
        )

    log_event(1, "admin", "ORDERS_REPORT", "Orders Report Generated.")

    return jsonify(list(orders.values()))


# -----------------------------
# STOCK REPORT
# -----------------------------
@admin_bp.route("/admin/report/stock", methods=["GET"])
@token_required
def stock_report():

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT name, category, stock, image_url
        FROM plants
        ORDER BY stock ASC
        """
    )

    plants = [dict(row) for row in cur.fetchall()]

    conn.close()

    log_event(1, "admin", "STOCK_REPORT", "Stock Report Generated.")

    return jsonify(plants)


# -----------------------------
# ADMIN DASHBOARD
# -----------------------------
@admin_bp.route("/admin/dashboard", methods=["GET"])
@token_required
def admin_dashboard():

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    # total users
    cur.execute("SELECT COUNT(*) as count FROM users WHERE role='user'")
    total_users = cur.fetchone()["count"]

    # total plants
    cur.execute("SELECT COUNT(*) as count FROM plants")
    total_plants = cur.fetchone()["count"]

    # orders today
    cur.execute(
        """
        SELECT COUNT(*) as count
        FROM orders
        WHERE substr(created_at,1,10) = date('now','localtime')
    """
    )
    orders_today = cur.fetchone()["count"]

    # events today
    cur.execute(
        """
        SELECT COUNT(*) as count
        FROM event_logs
        WHERE substr(timestamp,1,10) = date('now')
    """
    )
    events_today = cur.fetchone()["count"]

    # pending orders

    cur.execute("SELECT COUNT(*) FROM orders WHERE status='processing'")
    pending_orders = cur.fetchone()[0]

    conn.close()

    return jsonify(
        {
            "users": total_users,
            "plants": total_plants,
            "orders_today": orders_today,
            "pending_orders": pending_orders,
            "events_today": events_today,
        }
    )


# -----------------------------
# GET ALL ORDERS (ADMIN)
# -----------------------------
@admin_bp.route("/admin/orders", methods=["GET"])
@token_required
def get_all_orders():

    if request.user["role"] != "admin":
        return jsonify({"error": "Admin access required"}), 403

    conn = connect_db()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        """
        SELECT
            orders.id AS order_id,
            users.name AS user_name,
            orders.total_amount,
            orders.status,
            orders.created_at,

            plants.name AS plant_name,
            plants.image_url,
            order_items.quantity,
            order_items.price

        FROM orders

        JOIN users ON users.id = orders.user_id

        JOIN order_items 
        ON orders.id = order_items.order_id

        JOIN plants
        ON order_items.plant_id = plants.id

        ORDER BY orders.created_at DESC
        """
    )

    rows = cur.fetchall()
    conn.close()

    orders = {}

    for row in rows:

        oid = row["order_id"]

        if oid not in orders:

            orders[oid] = {
                "order_id": oid,
                "user": row["user_name"],
                "total_amount": row["total_amount"],
                "status": row["status"],
                "created_at": row["created_at"],
                "items": [],
            }

        orders[oid]["items"].append(
            {
                "plant": row["plant_name"],
                "image": row["image_url"],
                "quantity": row["quantity"],
                "price": row["price"],
            }
        )

    return jsonify(list(orders.values()))

