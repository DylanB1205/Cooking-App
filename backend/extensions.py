from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
from flask import Response, jsonify, make_response
import time
from sqlalchemy import text, Engine
from sqlalchemy.exc import OperationalError
import bcrypt
from config import Config

db = SQLAlchemy()
jwt = JWTManager()

def super_jsonify(content={},msg="", code=200) -> Response:
    response = make_response(jsonify(content=content, msg=msg), code)
    response.headers.add("Access-Control-Allow-Origin", f"http://{Config.HOST_IP}:4200")
    response.headers.add("Access-Control-Allow-Credentials", "true")
    return response

def hash_password(plain_password: str) -> bool:
    """
    Generate a hash for the inputted user password
    
    :param plain_password: Plaintext password to hash
    :type plain_password: str
    :return: hashed password
    :rtype: bool
    """
    hashed_password = bcrypt.hashpw(plain_password.encode('utf-8'), bcrypt.gensalt())
    return hashed_password.decode("utf-8")

def WaitForDb(engine: Engine, retries=50, delay=2):
    for attempt in range(retries):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            print("Database is ready.")
            return
        except OperationalError:
            print(f"Database not ready (attempt {attempt+1}), retrying...")
            time.sleep(delay)
    raise Exception("Database never became ready.")