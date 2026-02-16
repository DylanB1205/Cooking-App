from flask import Blueprint, request, jsonify, Response
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod
import bcrypt

from models import User
from extensions import db, super_jsonify, hash_password

COOKIE_MAX_AGE = 1000

auth_bp = Blueprint("auth", __name__)

def verify_password(user: User, input_password: str):
    """
    Verify if the input password matches user's hashed password
    
    :param user: User Model
    :param input_password: Plaintext password to verify
    :type input_password: str
    """
    return bcrypt.checkpw(input_password.encode('utf-8'), user.user_password.encode('utf-8'))

def create_new_access_token(identity: str, claims: dict):
    """
    Docstring for create_new_access_token
    
    :param user_name: Input user_name for which to make a access token
    :type user_name: str
    """
    return jwt_mod.create_access_token(identity=identity, additional_claims=claims)

def invalid_token(err):
    """
    If JWT Token is invalid, send a unique error.
    
    :param err: Description
    """
    print("JWT INVALID:", err)
    return super_jsonify(msg=err, code=401)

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
        data = request.get_json(silent=True)

        if not data:
            return super_jsonify(msg="Request body must be JSON", code=400)

        new_name = data.get("user_name")
        new_password = data.get("user_password")
        print(f"{new_name}, {new_password}")
        if not new_name:
            return super_jsonify(msg="Missing user name", code=400)

        if not new_password:
            return super_jsonify(msg="Missing password", code=400)
        
        preexisting_user = User.query.filter_by(user_name=new_name).first()
        if preexisting_user:
            return super_jsonify(msg=f"Existing User found with name: {new_name}!", code=404)
        
        hashed_password = hash_password(new_password)
        print(f"${hashed_password}")
        user = User(
            user_name=new_name,
            user_password=hashed_password,
            is_locked=False,
            incorrect_attempts=0,
            last_incorrect_attempt_at=None
        )
        db.session.add(user)
        db.session.commit()
        new_access_token = create_new_access_token(identity=user.user_name, claims=user.to_dict())
        response = super_jsonify(content={"access_token": new_access_token}, code=200)
        jwt_mod.set_access_cookies(response=response, encoded_access_token=new_access_token, max_age=COOKIE_MAX_AGE)
        return response
    except IntegrityError:
        db.session.rollback()
        return super_jsonify(msg="User already exists", code=400)

    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)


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
            return super_jsonify(msg="Missing user_name", code=400)
        if not input_password:
            return super_jsonify(msg="Missing user_password", code=400)
        
        user = User.query.filter_by(user_name=input_user_name).first()
        if not user:
            return super_jsonify(msg=f"User Not Found with user_name={input_user_name}!", code=404)
        print(user)
        if verify_password(user=user, input_password=input_password):
            new_access_token = create_new_access_token(identity=user.user_name, claims=user.to_dict())
            response = super_jsonify(content={"access_token": new_access_token}, code=200)
            jwt_mod.set_access_cookies(response=response, encoded_access_token=new_access_token, max_age=COOKIE_MAX_AGE)
            return response
        else:
            return super_jsonify(content={ "user": user.user_name }, msg='Invalid Login Info!', code=400)
    except AttributeError:
        return super_jsonify(msg='Provide an Email and Password in JSON format in the request body', code=400)

@auth_bp.route("/refresh", methods=["POST"])
@jwt_mod.jwt_required(refresh=True)
def refresh():
    identity = jwt_mod.get_jwt_identity()
    claims = jwt_mod.get_jwt()
    new_access_token = create_new_access_token(identity=identity, claims=claims)

    response = super_jsonify(msg="Token refreshed", code=200)
    jwt_mod.set_access_cookies(response, new_access_token)

    return response

@auth_bp.route("/logout", methods=["POST"])
@jwt_mod.jwt_required()
def logout():
    response = super_jsonify(msg="Logout successful", code=200)
    jwt_mod.unset_jwt_cookies(response)
    return response

@auth_bp.route('/test', methods=['GET'])
@jwt_mod.jwt_required()
def test():
    user_name = jwt_mod.get_jwt_identity()
    if not user_name:
        return super_jsonify(msg=f'Test - No User Authenticated!', code=467)
    return super_jsonify(msg=f'Welcome to the protected route {user_name}!', code=200)

@auth_bp.route('/me', methods=['GET'])
@jwt_mod.jwt_required()
def me():
    user_name = jwt_mod.get_jwt_identity()
    claims = jwt_mod.get_jwt()
    if not user_name:
        return super_jsonify(msg=f'No User Authenticated!', code=300)
    return super_jsonify(content={ "user_name": user_name, "user": claims }, code=200)