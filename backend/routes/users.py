from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import pgrst_client

users_bp = Blueprint("users", __name__)

#
# User / Admin account management endpoints
#

"""
Return the currently authenticated user's info (username, role, locked status, etc.)
"""
@users_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    pgrst_client.auth()
    return jsonify({"status": "ok", "route": "GET /users/me", "user_id": user_id}), 200

"""
Admin only
Return list of all users
"""
@users_bp.route("", methods=["GET"])
def list_users():
    return jsonify({"message": "list users - admin only"}), 200

"""
Admin only
Unlock a locked user account
"""
@users_bp.route("/unlock/<user_id>", methods=["POST"])
def unlock_user(user_id):
    return jsonify({"message": f"unlock user {user_id} - admin only"}), 200

"""
Admin only
Lock a user account
"""
@users_bp.route("/lock/<user_id>", methods=["POST"])
def lock_user(user_id):
    return jsonify({"message": f"lock user {user_id} - admin only"}), 200
    