import os
from dotenv import load_dotenv

class Config:
    load_dotenv()
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "jwt-secret")

    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_SECURE = False # TRUE in Prod (HTTPS), False in Dev (HTTP)
    JWT_COOKIE_SAMESITE = "Lax"
    JWT_COOKIE_CSRF_PROTECT = True