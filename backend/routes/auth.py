from flask import Blueprint, request, jsonify, Response
from datetime import datetime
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
    print(input_password)
    print(user.user_password)
    return bcrypt.checkpw(input_password.encode('utf-8'), user.user_password.encode('utf-8'))

def create_new_access_token(identity: str, claims: dict):
    """
    Creates new access token with a single identity string and a claims dict
    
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
        # Get request content
        data = request.get_json(silent=True)

        if not data:
            return super_jsonify(msg="Request body must be JSON", code=400)

        new_name = data.get("user_name")
        new_password = data.get("user_password")
        print(f"{new_name}, {new_password}")
        # Ensure that the request content is not null
        if not new_name:
            return super_jsonify(msg="Missing user name", code=400)

        if not new_password:
            return super_jsonify(msg="Missing password", code=400)
        
        # Check if a user with the same name already exists before creation
        preexisting_user = User.query.filter_by(user_name=new_name).first()
        if preexisting_user:
            return super_jsonify(msg=f"Existing User found with name: {new_name}!", code=404)
        
        # hash the inputted password
        hashed_password = hash_password(new_password)
        # Generate a user model
        user = User(
            user_name=new_name,
            user_password=hashed_password,
            is_locked=False,
            incorrect_attempts=0,
            last_incorrect_attempt_at=None
        )
        # Add and commit database changes
        db.session.add(user)
        db.session.commit()
        # Create an access code for the newly registered logged-in user
        new_access_token = create_new_access_token(identity=user.user_name, claims=user.to_dict())
        # Respond with access_token
        response = super_jsonify(content={"access_token": new_access_token}, code=200)
        # Add access token to cookies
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
        # Get username and password from request
        input_user_name = request.json.get('user_name', None)
        input_password = request.json.get('user_password', None)
        
        # If either are null return early
        if not input_user_name:
            return super_jsonify(msg="Missing user_name", code=400)
        if not input_password:
            return super_jsonify(msg="Missing user_password", code=400)
        
        # Find the user by username in the database
        user = User.query.filter_by(user_name=input_user_name).first()
        # if nothing is found, return early
        if not user:
            return super_jsonify(msg=f"User Not Found with user_name={input_user_name}!", code=404)
        if (user.is_locked is True):
            return super_jsonify(msg=f"{input_user_name} is locked. Authentication failed", code=404)
        # Verify inputted password against hash in database
        if verify_password(user=user, input_password=input_password):
            # Create a new access token for the logged in user
            new_access_token = create_new_access_token(identity=user.user_name, claims=user.to_dict())
            # Send Success response
            response = super_jsonify(msg=f"Login Successful for: {input_user_name}",content={"access_token": new_access_token}, code=200)
            # Create JWT and CSRF Cookies for the logged in user
            jwt_mod.set_access_cookies(response=response, encoded_access_token=new_access_token, max_age=COOKIE_MAX_AGE)
            return response
        else:
            # If password fails verification return an error

            # only the app users can be locked
            if (user.user_type == "app_user"):
                # Update incorrect attempts
                user.last_incorrect_attempt_at = datetime.now()
                user.incorrect_attempts = (user.incorrect_attempts + 1)
                print(user.incorrect_attempts)
                db.session.commit()
                # if greater than 3 lock the user
                if (user.incorrect_attempts >= 3):
                    user.is_locked = True
                    db.session.commit()
                    return super_jsonify(content={ "user": user.user_name }, msg='Login denied: account is locked please contact admin', code=400)
                return super_jsonify(content={ "user": user.user_name }, msg=f'Invalid Login Info! User has had {user.incorrect_attempts} password attempts', code=400)
            return super_jsonify(content={ "user": user.user_name }, msg='Invalid Login Info!', code=400)
        # Error in request body format
    except AttributeError:
        return super_jsonify(msg='Provide an Email and Password in JSON format in the request body', code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)

@auth_bp.route("/refresh", methods=["POST"])
@jwt_mod.jwt_required(refresh=True)
def refresh():
    # Get current identity and claims
    identity = jwt_mod.get_jwt_identity()
    claims = jwt_mod.get_jwt()
    # Create a new token from the existing info
    new_access_token = create_new_access_token(identity=identity, claims=claims)
    # Respond with success message and the new access token
    response = super_jsonify(msg="Token refreshed", content={ "access_token": new_access_token }, code=200)
    # Store new CSRF and JWT in cookies
    jwt_mod.set_access_cookies(response, new_access_token)

    return response

@auth_bp.route("/logout", methods=["POST"])
@jwt_mod.jwt_required()
def logout():
    # Create response
    response = super_jsonify(msg="Logout successful", code=200)
    # When the response is sent, it will delete the browser cookies with the auth tokens
    jwt_mod.unset_jwt_cookies(response)
    return response

@auth_bp.route('/test', methods=['GET'])
@jwt_mod.jwt_required()
def test():
    # Get user identity
    user_name = jwt_mod.get_jwt_identity()
    # if no user is found, send an error
    if not user_name:
        return super_jsonify(msg=f'Test - No User Authenticated!', code=467)
    else:
        # else send a success message
        return super_jsonify(msg=f'Welcome to the protected route {user_name}!', code=200)

@auth_bp.route('/me', methods=['GET'])
@jwt_mod.jwt_required()
def me():
    #  Get username and claims
    user_name = jwt_mod.get_jwt_identity()
    claims = jwt_mod.get_jwt()
    #  If there is no signed on user, send an error
    if not user_name:
        return super_jsonify(msg=f'No User Authenticated!', code=300)
    else:
        # else send the identity and claims
        return super_jsonify(content={ "user_name": user_name, "user": claims }, code=200)