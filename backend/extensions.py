from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
from flask import Response, jsonify, make_response

db = SQLAlchemy()
jwt = JWTManager()

def super_jsonify(content={},msg="", code=200) -> Response:
    response = make_response(jsonify(content=content, msg=msg), code)
    response.headers.add("Access-Control-Allow-Origin", "http://localhost:4200")
    response.headers.add("Access-Control-Allow-Credentials", "true")
    return response