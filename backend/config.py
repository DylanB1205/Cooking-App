import os
from dotenv import load_dotenv
from datetime import timedelta
class Config:
    load_dotenv()
    # GENERAL
    DEBUG = True
    HOST_IP = os.getenv("HOST_IP")

    # JWT TOKENS
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_TOKEN_EXPIRES = timedelta(days=1)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=1)

    # CSRF AND COOKIES
    JWT_COOKIE_SECURE = False # TRUE in Prod (HTTPS), False in Dev (HTTP)
    JWT_COOKIE_SAMESITE = "Lax" # "Lax" in Prod
    JWT_CSRF_CHECK_FORM = True
    JWT_COOKIE_CSRF_PROTECT = True #
    JWT_ACCESS_CSRF_HEADER_NAME = "X-CSRF-TOKEN"

    # SQLALCHEMY
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URI")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = True