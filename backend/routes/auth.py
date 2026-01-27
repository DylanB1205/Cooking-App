import os
import uuid
import jwt
import psycopg
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify
from passlib.context import CryptContext
from dotenv import load_dotenv

# 
# Authorization Endpoints
# 
# Reference with: 
# 
# from routes import auth_bp
# app.register_blueprint(auth_bp)
# 
load_dotenv()
DB_URL = os.environ["POSTGRES_DB_URI"]
JWT_SECRET = os.environ["PGREST_JWT_SECRET"]

JWT_ISSUER = os.getenv("PGREST_JWT_ISSUER", "auth-service")

auth_bp = Blueprint("auth", __name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, password_hash: str) -> bool:
    return pwd_context.verify(plain_password, password_hash)

def create_token(user_id, role):
    now = datetime.now(tz=timezone.utc)
    payload = {
        "sub": str(user_id),
        "role": role,
        "iat": now,
        "exp": now + timedelta(minutes=15)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    with psycopg.connect(DB_URL) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "select user_id, user_password, user_type from COOKSCHEMA.users where user_name=%s",
                (data["user_name"],)
            )
            row = cur.fetchone()

    if not row or not verify_password(data["password"], row[1]):
        return jsonify({"error": "invalid credentials"}), 401
    role = str(row[2])
    token = create_token(row[0], role)

    return jsonify({"access_token": token})