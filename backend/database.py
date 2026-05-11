import sqlite3
from datetime import datetime
from werkzeug.security import generate_password_hash

DB_NAME = "evergreen.db"


def connect_db():

    conn = sqlite3.connect(DB_NAME)

    conn.row_factory = sqlite3.Row

    return conn


def init_db():
    conn = connect_db()
    cur = conn.cursor()

    # USERS TABLE
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """
    )
    # ADD is_active COLUMN TO USERS (SAFE MIGRATION)

    cur.execute("PRAGMA table_info(users)")
    columns = [col[1] for col in cur.fetchall()]

    if "is_active" not in columns:
        cur.execute("ALTER TABLE users ADD COLUMN is_active INTEGER DEFAULT 1")

    # PLANTS TABLE
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS plants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT,
        category TEXT NOT NULL CHECK(category IN ('indoor','medicinal','flowering')),
        stock INTEGER DEFAULT 0,
        image_url TEXT,
        created_at TEXT NOT NULL
    )
    """
    )

    # DEFAULT ADMIN CHECK
    cur.execute("SELECT * FROM users WHERE role='admin'")
    admin = cur.fetchone()

    if not admin:
        hashed_password = generate_password_hash("admin123")

        cur.execute(
            """
            INSERT INTO users (name, email, password, role, created_at)
            VALUES (?, ?, ?, ?, ?)
        """,
            (
                "Admin",
                "admin@evergreen.com",
                hashed_password,
                "admin",
                datetime.now().isoformat(),
            ),
        )

    # CART ITEMS TABLE
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        plant_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        added_at TEXT NOT NULL
    )
    """
    )

    # ORDERS TABLE
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'processing',
        created_at TEXT NOT NULL
    )
    """
    )

    # ORDER ITEMS TABLE
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        plant_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL
    )
    """
    )

    # EVENT LOGS TABLE
    cur.execute(
        """
    CREATE TABLE IF NOT EXISTS event_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        role TEXT,
        action TEXT,
        details TEXT,
        timestamp TEXT NOT NULL
    )
    """
    )
    # plant_predictions TABLE
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS plant_predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            image_path TEXT,
            predicted_disease TEXT,
            status TEXT,
            confidence REAL,
            treatment TEXT,
            created_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        """
    )
    conn.commit()
    conn.close()
