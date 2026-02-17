from flask import Blueprint, request, jsonify, Response
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod

from models import User, Recipe
from extensions import db, super_jsonify, hash_password

recipes_bp = Blueprint("recipes", __name__)

#
# Recipe management endpoints
#

"""
Return a list of all recipes
"""
@recipes_bp.route("", methods=["GET"])
def get_recipes():
    return super_jsonify({"status": "ok", "route": "GET /recipes"}, 200)

"""
Return all public recipes
"""
@recipes_bp.route("/public", methods=["GET"])
def get_public_recipes():
    return super_jsonify({"status": "ok", "route": "GET /recipes/public"}, 200)

"""
Return all recipes for signed on user
"""
@recipes_bp.route("/me", methods=["GET"])
@jwt_mod.jwt_required()
def get_my_recipes():
    try:
        # Get signed-in user
        user_name = jwt_mod.get_jwt_identity()
        user = jwt_mod.get_jwt()
        #  If null return
        if not user_name:
            return super_jsonify(msg=f'No User Authenticated!', code=300)
        user_id = user["user_id"]
        if (user_id):
            user_recipes = Recipe.query.filter_by(user_id=user_id).all()
            user_recipes = [row.to_dict() for row in user_recipes]
            return super_jsonify(content=user_recipes, code=200)
        else:
            return super_jsonify(msg=f'Missing Current User ID!', code=300)
    except AttributeError:
        return super_jsonify(msg='Attribute error in GET user recipes', code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)

"""
Search recipes
"""
@recipes_bp.route("/search", methods=["GET"])
def search_recipes():
    return super_jsonify({"status": "ok", "route": "GET /recipes/search"}, 200)

"""
Return recipe by ID
"""
@recipes_bp.route("/<int:recipe_id>", methods=["GET"])
def get_recipe(recipe_id):
    return super_jsonify({"status": "ok", "route": f"GET /recipes/{recipe_id}"}, 200)

"""
Create recipe
"""
@recipes_bp.route("", methods=["POST"])
def create_recipe():
    data = request.json
    return super_jsonify({"status": "ok", "route": "POST /recipes", "data": data}, 201)

"""
Update Recipe
"""
@recipes_bp.route("/<int:recipe_id>", methods=["PUT"])
def update_recipe(recipe_id):
    data = request.json
    return super_jsonify({"status": "ok", "route": f"PUT /recipes/{recipe_id}", "data": data}, 200)

"""
Delete Recipe
"""
@recipes_bp.route("/<int:recipe_id>", methods=["DELETE"])
def delete_recipe(recipe_id):
    return super_jsonify({"status": "ok", "route": f"DELETE /recipes/{recipe_id}"}, 200)

"""
Save recipe
"""
@recipes_bp.route("/<int:recipe_id>/save", methods=["POST"])
def save_recipe(recipe_id):
    return super_jsonify({"status": "ok", "route": f"POST /recipes/{recipe_id}/save"}, 200)

"""
Share recipe
"""
@recipes_bp.route("/<int:recipe_id>/share", methods=["POST"])
def share_recipe(recipe_id):
    return super_jsonify({"status": "ok", "route": f"POST /recipes/{recipe_id}/share"}, 200)