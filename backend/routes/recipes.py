from flask import Blueprint, request
from extensions import db, super_jsonify
from models import Recipe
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