from database import connect_db
from datetime import datetime


def log_event(user_id, role, action, details):

    conn = connect_db()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO event_logs (user_id, role, action, details, timestamp)
        VALUES (?, ?, ?, ?, ?)
    """, (
        user_id,
        role,
        action,
        details,
        datetime.now().isoformat()
    ))

    conn.commit()
    conn.close()