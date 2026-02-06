import os
from dotenv import load_dotenv

class Config:
    load_dotenv()
    DEBUG = True
    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_SECURE = False # TRUE in Prod (HTTPS), False in Dev (HTTP)
    JWT_COOKIE_SAMESITE = "None" # "Lax" in Prod
    JWT_COOKIE_CSRF_PROTECT = False #
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URI")
    print(SQLALCHEMY_DATABASE_URI)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
    SQLALCHEMY_ECHO = True