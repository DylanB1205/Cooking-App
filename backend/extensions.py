from flask_jwt_extended import JWTManager
# from postgrest import AsyncPostgrestClient
from flask_sqlalchemy import SQLAlchemy

# from dotenv import load_dotenv
# from os import getenv
# load_dotenv()

db = SQLAlchemy()
jwt = JWTManager()