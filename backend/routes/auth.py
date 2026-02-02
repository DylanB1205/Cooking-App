import os
import uuid
import jwt
import psycopg
from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify
from passlib.context import CryptContext
from dotenv import load_dotenv

import flask_jwt_extended as jwt_mod

# 
# Authorization Endpoints
# 
# Reference with: 
# 
# from routes import auth_bp
# app.register_blueprint(auth_bp)
# 


# JWT_ISSUER = os.getenv("PGREST_JWT_ISSUER", "auth-service")

auth_bp = Blueprint("auth", __name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, password_hash: str) -> bool:
    return pwd_context.verify(plain_password, password_hash)

def create_token(user_id, role):
    load_dotenv()
    JWT_SECRET = os.environ["PGREST_JWT_SECRET"]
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
    load_dotenv()
    DB_URL = os.environ["POSTGRES_DB_URI"]

    data = request.json
    with psycopg.connect(DB_URL) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "select user_id, user_password, user_type from AUTHSCHEMA.users where user_name=%s",
                (str(data["user_name"]).lower(),)
            )
            row = cur.fetchone()

    if not row or not verify_password(data["password"], row[1]):
        return jsonify({"error": "invalid credentials"}), 401
    role = str(row[2])
    token = create_token(row[0], role)

    return jsonify({"access_token": token})

@auth_bp.route("/refresh", methods=["POST"])
@jwt_mod.jwt_required(refresh=True)
def refresh():
    identity = jwt_mod.get_jwt_identity()
    new_access_token = jwt_mod.create_access_token(identity=identity)

    response = jsonify(msg="Token refreshed")
    jwt_mod.set_access_cookies(response, new_access_token)

    return response

@auth_bp.route("/logout", methods=["POST"])
def logout():
    response = jsonify(msg="Logout successful")
    jwt_mod.unset_jwt_cookies(response)
    return response