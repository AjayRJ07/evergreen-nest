from flask import Flask
from flask_cors import CORS
from database import init_db
from routes.auth import auth_bp
from routes.plants import plants_bp
from routes.admin import admin_bp
from routes.cart import cart_bp
from routes.orders import orders_bp
from routes.customer import customer_bp
from routes.predictions import predictions_bp

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# Initialize database on server start
init_db()
app.register_blueprint(auth_bp)
app.register_blueprint(plants_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(cart_bp)
app.register_blueprint(orders_bp)
app.register_blueprint(predictions_bp)
app.register_blueprint(customer_bp)


@app.route("/")
def home():
    return {"message": "Evergreen Nest Backend Running"}


if __name__ == "__main__":
    app.run(debug=True)
