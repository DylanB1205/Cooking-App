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
    try:
        user_name = jwt_mod.get_jwt_identity()
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        user = User(User.query.filter_by(user_name=user_name).first())
        if not (user):
            return super_jsonify(msg=f'User not found in database', code=301)
        # If the user exists in the db, return it as a dict
        return super_jsonify(content=user.to_dict(), code=200)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)

    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)

"""
Admin only
Return list of all users
"""
@users_bp.route("/all", methods=["GET"])
@jwt_mod.jwt_required()
async def list_users():
    try:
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
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)

    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)
"""
Admin only
Unlock a locked user account
"""
@users_bp.route("/unlock/<user_id>", methods=["PUT"])
@jwt_mod.jwt_required()
def unlock_user(user_id):
    try:
        data = request.get_json(silent=True)

        if not data:
            return super_jsonify(msg="Request body must be JSON", code=400)

        input_user_id = data.get("user_id")

        user_name = jwt_mod.get_jwt_identity()
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        signed_on_user = User(User.query.filter_by(user_name=user_name).first())
        if not (signed_on_user):
            return super_jsonify(msg=f'Unable to Authenticate User From Database', code=301)
        if (signed_on_user.to_dict()["user_type"] == "app_sys_admin"):
            user_to_unlock = User.query.filter_by(user_id=input_user_id).first()
            user_to_unlock.is_locked = False
            db.session.commit()
            return super_jsonify(msg="Updated User", code=200)
        return super_jsonify(msg=f'Authenticated User is not an admin', code=302)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)
"""
Admin only
Lock a user account
"""
@users_bp.route("/lock/<user_id>", methods=["POST"])
@jwt_mod.jwt_required()
def lock_user(user_id: str):
    try:

        user_name = jwt_mod.get_jwt_identity()
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        signed_on_user = User(User.query.filter_by(user_name=user_name).first())
        if not (signed_on_user):
            return super_jsonify(msg=f'Unable to Authenticate User From Database', code=301)
        if (signed_on_user.to_dict()["user_type"] == "app_sys_admin"):
            user_to_unlock = User.query.filter_by(user_id=user_id).first()
            user_to_unlock.is_locked = True
            db.session.commit()
            return super_jsonify(msg="Updated User", code=200)
        return super_jsonify(msg=f'Authenticated User is not an admin', code=302)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)
    