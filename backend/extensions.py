from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
from flask import Response

db = SQLAlchemy()
jwt = JWTManager()

def corsify(response: Response):
    response.headers.add("Access-Control-Allow-Origin", "http://localhost:3000")
    response.headers.add("Access-Control-Allow-Credentials", "true")
    return response