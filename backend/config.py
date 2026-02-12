import os
from dotenv import load_dotenv

class Config:
    load_dotenv()
    DEBUG = True

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_SECURE = True # TRUE in Prod (HTTPS), False in Dev (HTTP)
    JWT_COOKIE_SAMESITE = "None" # "Lax" in Prod
    JWT_COOKIE_CSRF_PROTECT = True #
    
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URI")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = True