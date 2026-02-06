import bcrypt
from flask import Blueprint, request, jsonify, Response
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod

from models import User
from extensions import db, corsify, JWTManager

auth_bp = Blueprint("auth", __name__)

def hash_password(plain_password: str) -> bool:
    """
    Generate a hash for the inputted user password
    
    :param plain_password: Plaintext password to hash
    :type plain_password: str
    :return: hashed password
    :rtype: bool
    """
    hashed_password = bcrypt.hashpw(plain_password.encode('utf-8'), bcrypt.gensalt())
    return hashed_password

def verify_password(user, input_password: str):
    """
    Verify if the input password matches user's hashed password
    
    :param user: User Model
    :param input_password: Plaintext password to verify
    :type input_password: str
    """
    return bcrypt.checkpw(input_password.encode('utf-8'), user.hash)

def create_new_access_token(user_name: str):
    """
    Docstring for create_new_access_token
    
    :param user_name: Input user_name for which to make a access token
    :type user_name: str
    """
    return jwt_mod.create_access_token(identity={"user_name": user_name})

def invalid_token(err):
    """
    If JWT Token is invalid, send a unique error.
    
    :param err: Description
    """
    print("JWT INVALID:", err)
    return corsify(jsonify(msg=err)), 401

@auth_bp.route("/register", methods=["POST"])
def register():
    """
    Register User Endpoint

    Expects JSON:
    {
        "user_name": "foobar",
        "user_password": "foobar"
    }
    """
    try:
        print("START TRY BLOCK")
        data = request.get_json(silent=True)

        if not data:
            return corsify(jsonify(msg="Request body must be JSON")), 400

        new_name = data.get("user_name")
        new_password = data.get("user_password")
        print(f"{new_name}, {new_password}")
        if not new_name:
            return corsify(jsonify(msg="Missing user name")), 400

        if not new_password:
            return corsify(jsonify(msg="Missing password")), 400

        hashed_password = hash_password(new_password)
        print(f"${hashed_password}")
        user = User(
            user_name="abcdefgh",
            user_password=hashed_password,
            is_locked=False,
            incorrect_attempts=0,
            last_incorrect_attempt_at=None
        )
        print("Let's try adding a user")
        db.session.add(user)
        print("OH GOD IT WORKED")
        db.session.commit()
        new_access_token = create_new_access_token(user.user_name)
        response = corsify(jsonify(access_token=new_access_token)), 200
        jwt_mod.set_access_cookies(response, new_access_token)
        return response
    except IntegrityError:
        db.session.rollback()
        return corsify(jsonify(msg="User already exists")), 400

    except Exception as e:
        print(f"J COLE THE FALL OFF: {e}")
        db.session.rollback()
        print("STRAIGHT ASS")
        return corsify(jsonify(msg="Internal server error")), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login Endpoint

    Expects:
    {
        ...
        user_name: foobar,
        user_password: foobar
    }
    """
    try:
        input_user_name = request.json.get('user_name', None)
        input_password = request.json.get('user_password', None)
        
        if not input_user_name:
            return corsify(jsonify(msg="Missing user_name")), 400
        if not input_password:
            return corsify(jsonify(msg="Missing user_password")), 400
        
        user = User.query.filter_by(user_name=input_user_name).first()
        if not user:
            return corsify(jsonify(msg=f"User Not Found with user_name={input_user_name}!")), 404

        if verify_password(user=user, input_password=input_password):
            new_access_token = create_new_access_token(user.user_name)
            return corsify(jsonify(access_token=new_access_token)), 200
        else:
            return corsify(jsonify(msg='Invalid Login Info!')), 400
    except AttributeError:
        return corsify(jsonify(msg='Provide an Email and Password in JSON format in the request body')), 400

@auth_bp.route("/refresh", methods=["POST"])
@jwt_mod.jwt_required(refresh=True)
def refresh():
    identity = jwt_mod.get_jwt_identity()
    new_access_token = jwt_mod.create_access_token(identity=identity)

    response = corsify(jsonify(msg="Token refreshed")), 200
    jwt_mod.set_access_cookies(response, new_access_token)

    return response

@auth_bp.route("/logout", methods=["POST"])
@jwt_mod.jwt_required()
def logout():
    response = corsify(jsonify(msg="Logout successful")), 200
    jwt_mod.unset_jwt_cookies(response)
    return response

@auth_bp.route('/test', methods=['GET'])
def test():
    user = jwt_mod.get_jwt_identity()
    if not user:
        return f'Test - No User Authenticated!', 467
    user_name = user['user_name']
    return corsify(jsonify(msg=f'Welcome to the protected route {user_name}!')), 200