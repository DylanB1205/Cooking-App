from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
from flask import Response, jsonify, make_response
import bcrypt

db = SQLAlchemy()
jwt = JWTManager()

def super_jsonify(content={},msg="", code=200) -> Response:
    response = make_response(jsonify(content=content, msg=msg), code)
    response.headers.add("Access-Control-Allow-Origin", "http://localhost:4200")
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