from flask_jwt_extended import JWTManager
from postgrest import PostgrestClient

pgrst_client = PostgrestClient()
jwt_manager = JWTManager()