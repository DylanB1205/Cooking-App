from flask import Blueprint, request, jsonify, Response
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod
from json import dumps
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
    user = jwt_mod.get_jwt()
    if not user_name:
        return super_jsonify(msg=f'No User Authenticated!', code=300)
    # If the user exists in the db, return it as a dict
    return super_jsonify(content=user, code=200)

"""
Admin only
Return list of all users
"""
@users_bp.route("/all", methods=["GET"])
@jwt_mod.jwt_required()
async def list_users():
    try:
        user_name = jwt_mod.get_jwt_identity()
        user = jwt_mod.get_jwt()

        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        if (user["user_type"] == "app_sys_admin"):
            all_users = User.query.all()
            all_users = [row.to_dict() for row in all_users]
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
@users_bp.route("/unlock/<user_id>", methods=["POST"])
@jwt_mod.jwt_required()
async def unlock(user_id: str):
    try:
        user_name = jwt_mod.get_jwt_identity()
        signed_on_user = jwt_mod.get_jwt()

        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        if (signed_on_user["user_type"] == "app_sys_admin"):
            user_to_unlock = User.query.filter_by(user_id=user_id).first()
            if user_to_unlock:
                user_to_unlock.is_locked = False
                db.session.commit()
                return super_jsonify(msg=f"Updated User: {user_to_unlock.user_name}", code=200)
            else:
                return super_jsonify(msg=f"User to Unlock Not Found", code=200)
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
async def lock(user_id: str):
    try:
        user_name = jwt_mod.get_jwt_identity()
        signed_on_user = jwt_mod.get_jwt()

        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        if (signed_on_user["user_type"] == "app_sys_admin"):
            user_to_unlock = User.query.filter_by(user_id=user_id).first()
            if user_to_unlock:
                user_to_unlock.is_locked = False
                db.session.commit()
                return super_jsonify(msg=f"Updated User: {user_to_unlock.user_name}", code=200)
            else:
                return super_jsonify(msg=f"User to Unlock Not Found", code=200)
        return super_jsonify(msg=f'Authenticated User is not an admin', code=302)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)
    

@users_bp.route("/id/<user_id>", methods=["GET"])
@jwt_mod.jwt_required()
async def user_by_id(user_id):
    try:
        user_name = jwt_mod.get_jwt_identity()
        user = jwt_mod.get_jwt()

        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        
        if (user["user_type"] == "app_sys_admin"):
            selected_user = User.query.filter_by(user_id=user_id).first()
            if user:
                return super_jsonify(content=selected_user.to_dict(), code=200)
            else:
                return super_jsonify(msg=f"User Not Found for id: {user_id}", code=300)
        return super_jsonify(msg=f'Authenticated User is not an admin', code=302)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)

    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)