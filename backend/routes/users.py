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
    # Get identity and claims
    user_name = jwt_mod.get_jwt_identity()
    user = jwt_mod.get_jwt()
    # If null, return
    if not user_name:
        return super_jsonify(msg=f'No User Authenticated!', code=300)
    # If the user exists, return it (the claims) as a dict
    return super_jsonify(content=user, code=200)

"""
Admin only
Return list of all users
"""
@users_bp.route("get/all", methods=["GET"])
@jwt_mod.jwt_required()
async def get_users():
    try:
        # Get signed on user
        user_name = jwt_mod.get_jwt_identity()
        user = jwt_mod.get_jwt()
        # if null return
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Check if sys admin before giving out full info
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
async def unlock_by_id(user_id: str):
    try:
        #  Get signed-on user credentials
        user_name = jwt_mod.get_jwt_identity()
        signed_on_user = jwt_mod.get_jwt()
        # If null, return early
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Ensure acting user is a sys_admin
        if (signed_on_user["user_type"] == "app_sys_admin"):
            #  Find user to unlock
            user_to_unlock = User.query.filter_by(user_id=user_id).first()
            #  if the user exists modify it
            if user_to_unlock:
                # Unlock user and commit to database
                user_to_unlock.is_locked = False
                user_to_unlock.incorrect_attempts = 0
                db.session.commit()
                return super_jsonify(msg=f"Updated User: {user_to_unlock.user_name}", code=200)
            else:
                return super_jsonify(msg=f"User to Unlock Not Found", code=200)
        # If the user is not an admin, return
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
async def lock_by_id(user_id: str):
    try:
        # Get signed on user and determine if it is valid
        user_name = jwt_mod.get_jwt_identity()
        signed_on_user = jwt_mod.get_jwt()

        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Check if signed on user is an app_sys_admin
        if (signed_on_user["user_type"] == "app_sys_admin"):
            # Find the user to unlock
            user_to_lock = User.query.filter_by(user_id=user_id).first()
            # if the user is found
            if user_to_lock:
                # Modify user and commit
                user_to_lock.is_locked = True
                db.session.commit()
                # Return success message
                return super_jsonify(msg=f"Updated User: {user_to_lock.user_name}", code=200)
            else:
                # if no user is found return
                return super_jsonify(msg=f"User to Unlock Not Found", code=200)
        # If the user is not an admin, return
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
Unlock a locked user account by user_name
"""
@users_bp.route("/unlock/name/<user_name>", methods=["POST"])
@jwt_mod.jwt_required()
async def unlock_by_name(user_name: str):
    try:
        #  Get signed-on user credentials
        signed_on_user_name = jwt_mod.get_jwt_identity()
        signed_on_user = jwt_mod.get_jwt()
        # If null, return early
        if not signed_on_user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Ensure acting user is a sys_admin
        if (signed_on_user["user_type"] == "app_sys_admin"):
            #  Find user to unlock
            user_to_unlock = User.query.filter_by(user_name=user_name).first()
            #  if the user exists modify it
            if user_to_unlock:
                # Unlock user and commit to database
                user_to_unlock.is_locked = False
                user_to_unlock.incorrect_attempts = 0
                db.session.commit()
                return super_jsonify(msg=f"Updated User: {user_to_unlock.user_name}", code=200)
            else:
                return super_jsonify(msg=f"User to Unlock Not Found", code=200)
        # If the user is not an admin, return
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
Lock a user account by user_name
"""
@users_bp.route("/lock/name/<user_name>", methods=["POST"])
@jwt_mod.jwt_required()
async def lock_by_name(user_name: str):
    try:
        # Get signed on user and determine if it is valid
        signed_on_user_name = jwt_mod.get_jwt_identity()
        signed_on_user = jwt_mod.get_jwt()

        if not signed_on_user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Check if signed on user is an app_sys_admin
        if (signed_on_user["user_type"] == "app_sys_admin"):
            # Find the user to unlock
            user_to_lock = User.query.filter_by(user_name=user_name).first()
            # if the user is found
            if user_to_lock:
                # Modify user and commit
                user_to_lock.is_locked = True
                db.session.commit()
                # Return success message
                return super_jsonify(msg=f"Updated User: {user_to_lock.user_name}", code=200)
            else:
                # if no user is found return
                return super_jsonify(msg=f"User to Unlock Not Found", code=200)
        # If the user is not an admin, return
        return super_jsonify(msg=f'Authenticated User is not an admin', code=302)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)

@users_bp.route("/get/id/<user_id>", methods=["GET"])
@jwt_mod.jwt_required()
async def user_by_id(user_id):
    try:
        # Get signed-in user
        user_name = jwt_mod.get_jwt_identity()
        user = jwt_mod.get_jwt()
        #  If null return
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Check if acting user is admin
        if (user["user_type"] == "app_sys_admin"):
            # Find user by id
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

@users_bp.route("/get/name/<user_name>", methods=["GET"])
@jwt_mod.jwt_required()
async def user_by_name(user_name):
    try:
        # Get signed-in user
        signed_on_user_name = jwt_mod.get_jwt_identity()
        user = jwt_mod.get_jwt()
        #  If null return
        if not signed_on_user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        # Check if acting user is admin
        if (user["user_type"] == "app_sys_admin"):
            # Find user by id
            selected_user = User.query.filter_by(user_name=user_name).first()
            if user:
                return super_jsonify(content=selected_user.to_dict(), code=200)
            else:
                return super_jsonify(msg=f"User Not Found for user_name: {user_name}", code=300)
        return super_jsonify(msg=f'Authenticated User is not an admin', code=302)
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="Database Integrity Error", code=400)

    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)