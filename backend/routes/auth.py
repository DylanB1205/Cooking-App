import bcrypt
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod

from models import User
from extensions import db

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

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register User Endpoint

    Expects:
    {
        ...
        user_name: foobar,
        user_password: foobar
    }
    """
    try:
        new_name = request.json.get('user_name', None)
        new_password = request.json.get('user_password', None)
        
        if not new_name:
            return 'Missing user name', 400
        if not new_password:
            return 'Missing password', 400
        
        hashed_password = hash_password()

        user = User(user_name=new_name, user_password=new_password)
        db.session.add(user)
        db.session.commit()

        new_access_token = create_new_access_token(user.user_name)
        return {"access_token": new_access_token}, 200
    except IntegrityError:
        # If the user backs out or there is an error, don't commit the half-baked user
        db.session.rollback()
        return 'User Already Exists', 400
    except AttributeError:
        return 'Provide a user_name and password in JSON format in the request body', 400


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
            return 'Missing user_name', 400
        if not input_password:
            return 'Missing user_password', 400
        
        user = User.query.filter_by(user_name=input_user_name).first()
        if not user:
            return f'User Not Found with user_name={input_user_name}!', 404
        

        if verify_password(user=user, input_password=input_password):
            access_token = create_new_access_token(user.user_name)
            return {"access_token": access_token}, 200
        else:
            return 'Invalid Login Info!', 400
    except AttributeError:
        return 'Provide an Email and Password in JSON format in the request body', 400

@auth_bp.route("/refresh", methods=["POST"])
@jwt_mod.jwt_required(refresh=True)
def refresh():
    identity = jwt_mod.get_jwt_identity()
    new_access_token = jwt_mod.create_access_token(identity=identity)

    response = jsonify(msg="Token refreshed")
    jwt_mod.set_access_cookies(response, new_access_token)

    return response

@auth_bp.route("/logout", methods=["POST"])
def logout():
    response = jsonify(msg="Logout successful")
    jwt_mod.unset_jwt_cookies(response)
    return response