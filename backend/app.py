# External Imports
from flask import Flask, jsonify
from flask_cors import CORS
# Local Imports
from config import Config
from extensions import jwt, db, WaitForDb
from seed import SeedData
from routes import (
    auth_bp,
    users_bp,
    recipes_bp,
    pantry_bp,
    grocery_bp,
    ratings_bp,
    comments_bp,
)

app = Flask(__name__)


app.config.from_object(Config)

# FOR IF YOU WANT REALLY DETAILED DATABASE LOGGING
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
logging.getLogger("sqlalchemy.engine").setLevel(logging.INFO)

CORS(
    app,
    resources={r"/*": {"origins": f"http://{Config.HOST_IP}:4200"}},
    supports_credentials=True
)

# Init extensions

db.init_app(app)
jwt.init_app(app)

with app.app_context():
    # wait for the database to be ready
    WaitForDb(db.engine)
    # Seed Database
    SeedData()


# Register Blueprints
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(users_bp, url_prefix="/api/users")
app.register_blueprint(recipes_bp, url_prefix="/api/recipes")
app.register_blueprint(pantry_bp, url_prefix="/api/pantry")
app.register_blueprint(grocery_bp, url_prefix="/api/grocery")
app.register_blueprint(ratings_bp, url_prefix="/api/ratings")
app.register_blueprint(comments_bp, url_prefix="/api/comments")


@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})

@app.route("/api/message")
def message():
    return jsonify({"message": "Backend Works."})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
