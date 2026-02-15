from flask import Blueprint, request, jsonify, Response
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod

from models import User
from extensions import db, super_jsonify

users_bp = Blueprint("users", __name__)

#
# User / Admin account management endpoints
#

@users_bp.route('/me', methods=['GET'])
@jwt_mod.jwt_required()
def me():
    user_name = jwt_mod.get_jwt_identity()
    if not user_name:
        return super_jsonify(msg=f'No User Authenticated!', code=300)
    
    user = User(User.query.filter_by(user_name=user_name).first())
    if not (user):
        return super_jsonify(msg=f'User not found in database', code=301)
    # If the user exists in the db, return it as a dict
    return super_jsonify(content=user.to_dict(), code=200)

"""
Admin only
Return list of all users
"""
@users_bp.route("/all", methods=["GET"])
async def list_users():
    user_name = jwt_mod.get_jwt_identity()
    if not user_name:
        return super_jsonify(msg=f'No User Authenticated!', code=300)
    
    user = User(User.query.filter_by(user_name=user_name).first())
    if not (user):
        return super_jsonify(msg=f'Unable to Authenticate User From Database', code=301)
    if (user.to_dict()["user_type"] == "app_sys_admin"):
        all_users = User.query.all()
        return super_jsonify(content=all_users, code=200)
    return super_jsonify(msg=f'Authenticated User is not an admin', code=302)

"""
Admin only
Unlock a locked user account
"""
@users_bp.route("/unlock/<user_id>", methods=["POST"])
def unlock_user(user_id):
    return super_jsonify({"message": f"unlock user {user_id} - admin only"}, 200)

"""
Admin only
Lock a user account
"""
@users_bp.route("/lock/<user_id>", methods=["POST"])
def lock_user(user_id):
    return super_jsonify({"message": f"lock user {user_id} - admin only"}, 200)
    