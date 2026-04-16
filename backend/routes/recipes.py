from flask import Blueprint, request, jsonify, Response
from sqlalchemy.exc import IntegrityError
import flask_jwt_extended as jwt_mod
from sqlalchemy import case, or_
from datetime import datetime

from models import (
    User,
    Recipe,
    RecipeStep,
    RecipeIngredient,
    Comment,
    UserSavedRecipe,
    Ingredient,
    UserIngredient,
)
from extensions import db, super_jsonify, hash_password

recipes_bp = Blueprint("recipes", __name__)

#
# Recipe management endpoints
#


@recipes_bp.route("/get", methods=["GET"])
def get_recipes():
    """
    Return a list of all public recipes.
    """
    recipes = Recipe.query.filter_by(is_public=True).all()
    data = [row.to_dict() for row in recipes]
    return super_jsonify(content=data, code=200)

@recipes_bp.route("/get/pages/<int:page_interval>/<int:page_number>", methods=["GET"])
def get_recipes_pages(page_interval: int, page_number: int):
    """
    Return a list of all public recipes.
    """
    if page_interval <= 0 or page_number <= 0:
        return super_jsonify(msg="Invalid pagination parameters", code=400)

    offset = page_number * page_interval

    recipes = Recipe.query.filter_by(is_public=True).limit(page_interval).offset(offset).all()
    data = [row.to_dict() for row in recipes]
    return super_jsonify(content=data, code=200)

@recipes_bp.route("/get/part", methods=["GET"])
@jwt_mod.jwt_required()
def get_all_recipes_partial():
    """
    Return a list of all public recipes and all user's private recipes
    """
    user = jwt_mod.get_jwt()
    user_id = user["user_id"]

    all_recipes = Recipe.query.filter_by(is_public=True).order_by(Recipe.recipe_name).all()
    public_recipes = []
    for row in all_recipes:
        is_saved = False
        if UserSavedRecipe.query.filter_by(
            user_id=user_id, recipe_id=row.recipe_id
        ).first():
            is_saved = True
        row = row.to_dict()
        row["is_saved"] = is_saved
        public_recipes.append(row)
    # Get signed-in user

    if user_id:
        user_recipes = Recipe.query.filter_by(user_id=user_id, is_public=False).all()
        user_recipes = [row.to_dict() for row in user_recipes]
        all_recipes = public_recipes + user_recipes
        return super_jsonify(content=all_recipes, code=200)
    else:
        return super_jsonify(content=public_recipes, code=200)

@recipes_bp.route("/get/part/pages/<int:page_interval>/<int:page_number>", methods=["GET"])
@jwt_mod.jwt_required()
def get_all_recipes_partial_pages(page_interval: int, page_number: int):
    """
    Return a list of all public recipes and all user's private recipes
    """
    user = jwt_mod.get_jwt()
    user_id = user["user_id"]

    if page_interval <= 0 or page_number <= 0:
        return super_jsonify(msg="Invalid pagination parameters", code=400)

    offset = page_number * page_interval

    all_recipes = Recipe.query.filter_by(is_public=True).order_by(Recipe.recipe_name).limit(page_interval).offset(offset).all()
    public_recipes = []
    for row in all_recipes:
        is_saved = False
        if UserSavedRecipe.query.filter_by(
            user_id=user_id, recipe_id=row.recipe_id
        ).first():
            is_saved = True
        row = row.to_dict()
        row["is_saved"] = is_saved
        public_recipes.append(row)
    # Get signed-in user

    if user_id:
        user_recipes = Recipe.query.filter_by(user_id=user_id, is_public=False).all()
        user_recipes = [row.to_dict() for row in user_recipes]
        all_recipes = public_recipes + user_recipes
        return super_jsonify(content=all_recipes, code=200)
    else:
        return super_jsonify(content=public_recipes, code=200)

@recipes_bp.route("/get/full", methods=["GET"])
@jwt_mod.jwt_required()
def get_all_recipes_full():
    """
    Return a list of all public recipes and all user's private recipes
    """
    # Get signed-in user
    user = jwt_mod.get_jwt()
    user_id = user["user_id"]

    all_recipes = Recipe.query.filter_by(is_public=True).order_by(Recipe.recipe_name).all()
    public_recipes = []
    for row in all_recipes:
        is_saved = False
        if UserSavedRecipe.query.filter_by(
            user_id=user_id, recipe_id=row.recipe_id
        ).first():
            is_saved = True
        row["is_saved"] = is_saved
        public_recipes.append(row)
    if user_id:
        user_recipes = Recipe.query.filter_by(user_id=user_id, is_public=False).order_by(Recipe.recipe_name).all()
        user_recipes = [row.full_dict() for row in user_recipes]
        all_recipes = public_recipes + user_recipes
        return super_jsonify(content=all_recipes, code=200)
    else:
        return super_jsonify(content=public_recipes, code=200)

@recipes_bp.route("/get/full/pages/<int:page_interval>/<int:page_number>", methods=["GET"])
@jwt_mod.jwt_required()
def get_all_recipes_full_pages(page_interval: int, page_number: int):
    """
    Return a list of all public recipes and all user's private recipes
    """
    # Get signed-in user
    user = jwt_mod.get_jwt()
    user_id = user["user_id"]

    if page_interval <= 0 or page_number <= 0:
        return super_jsonify(msg="Invalid pagination parameters", code=400)

    offset = page_number * page_interval

    all_recipes = Recipe.query.filter_by(is_public=True).order_by(Recipe.recipe_name).limit(page_interval).offset(offset).all()
    public_recipes = []
    for row in all_recipes:
        is_saved = False
        if UserSavedRecipe.query.filter_by(
            user_id=user_id, recipe_id=row.recipe_id
        ).first():
            is_saved = True
        row["is_saved"] = is_saved
        public_recipes.append(row)
    if user_id:
        user_recipes = Recipe.query.filter_by(user_id=user_id, is_public=False).order_by(Recipe.recipe_name).all()
        user_recipes = [row.full_dict() for row in user_recipes]
        all_recipes = public_recipes + user_recipes
        return super_jsonify(content=all_recipes, code=200)
    else:
        return super_jsonify(content=public_recipes, code=200)

"""
Return all public recipes
"""
@recipes_bp.route("/get/public", methods=["GET"])
def get_public_recipes():
    try:
        public_recipes = Recipe.query.filter_by(is_public=True).order_by(Recipe.recipe_name).all()
        public_recipes = [row.to_dict() for row in public_recipes]
        return super_jsonify(content=public_recipes, code=200)
    except AttributeError:
        return super_jsonify(msg="Attribute error in GET user recipes", code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)

@recipes_bp.route("/get/public/pages/<int:page_interval>/<int:page_number>", methods=["GET"])
def get_public_recipes_pages(page_interval: int, page_number: int):
    try:
        if page_interval <= 0 or page_number <= 0:
            return super_jsonify(msg="Invalid pagination parameters", code=400)

        offset = page_number * page_interval
        
        public_recipes = Recipe.query.filter_by(is_public=True).order_by(Recipe.recipe_name).limit(page_interval).offset(offset).all()
        public_recipes = [row.to_dict() for row in public_recipes]
        return super_jsonify(content=public_recipes, code=200)

    except AttributeError:
        return super_jsonify(msg="Attribute error in GET user recipes", code=400)
    except Exception as e:
        print(e)
        db.session.rollback()
        return super_jsonify(msg=f"Internal server error: {e}", code=500)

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
            return super_jsonify(msg=f"No User Authenticated!", code=300)
        user_id = user["user_id"]
        if user_id:
            user_recipes = Recipe.query.filter_by(user_id=user_id).order_by(Recipe.recipe_name).all()
            user_recipes = [row.to_dict() for row in user_recipes]
            return super_jsonify(content=user_recipes, code=200)
        else:
            return super_jsonify(msg=f"Missing Current User ID!", code=300)
    except AttributeError:
        return super_jsonify(msg="Attribute error in GET user recipes", code=400)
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


@recipes_bp.route("/get/single/<recipe_id>", methods=["GET"])
def get_recipe(recipe_id):
    """
    Return recipe by ID with full details.
    """

    recipe = Recipe.query.get(recipe_id)

    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    return super_jsonify(content=recipe.full_dict(), code=200)


@recipes_bp.route("/post", methods=["POST"])
@jwt_mod.jwt_required()
def create_recipe():
    """
    Create recipe with ingredients and steps.

    Expects:
    {
        recipe_name: foobar,
        recipe_img: foobar,
        steps: [],
        is_public: foobar,
        ingredients: [
            {
                ingredient_id: foobar,
                count: foobar
            }
        ]
    }
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json

    new_recipe = Recipe(
        user_id=user.user_id,
        recipe_name=data.get("recipe_name"),
        recipe_img=data.get("recipe_img", ""),
        num_steps=len(data.get("steps", [])),
        is_public=data.get("is_public", False),
    )
    db.session.add(new_recipe)
    db.session.flush()

    for ing in data.get("ingredients", []):
        ri = RecipeIngredient(
            recipe_id=new_recipe.recipe_id,
            ingredient_id=ing["ingredient_id"],
            count=ing.get("count", 1),
        )
        db.session.add(ri)
        user_ingredients = UserIngredient.query.filter_by(
            user_id=user.user_id, ingredient_id=ing["ingredient_id"]
        ).order_by(UserIngredient.created_at).all()

        requested_count = ing["count"]
        for user_ingredient in user_ingredients:
            user_ing_id = user_ingredient.user_ingredient_id
            user_ing = UserIngredient.query.filter_by(
                user_ingredient_id=user_ing_id
            ).first()
            if (user_ing.count - requested_count) <= 0:
                requested_count -= user_ing.count
                user_ing.count = 0
            else:
                user_ing.count -= requested_count
                requested_count = 0

    for i, step in enumerate(data.get("steps", [])):
        rs = RecipeStep(
            recipe_id=new_recipe.recipe_id,
            step_desc=step.get("step_desc"),
            step_num=i + 1,
            has_timer=step.get("has_timer", False),
            timer_mins=step.get("timer_mins", 0),
        )
        db.session.add(rs)

    db.session.commit()
    return super_jsonify(msg="Recipe created", code=201)


@recipes_bp.route("/put/<recipe_id>", methods=["PUT"])
@jwt_mod.jwt_required()
def update_recipe(recipe_id):
    """
    Update Recipe

    Expects:
    {
        recipe_name: foobar,
        recipe_img: foobar,
        steps: [
            {
                step_desc: foobar,
                timer_mins: foobar,
                has_timer: foobar
            }
        ],
        is_public: foobar,
        ingredients: [
            {
                ingredient_id: foobar,
                count: foobar
            }
        ]
    }
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json

    recipe = Recipe.query.filter_by(recipe_id=recipe_id).first()
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    if recipe.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)

    if "recipe_name" in data:
        recipe.recipe_name = data["recipe_name"]

    if "is_public" in data:
        recipe.is_public = data["is_public"]

    if "recipe_img" in data:
        recipe.recipe_img = data["recipe_img"]

    if "ingredients" in data:
        for ing in data.get("ingredients", []):
            ingredient_id = ing["ingredient_id"]
            requested_count = ing["count"]
            ri = RecipeIngredient.query.filter_by(
                recipe_id=recipe_id, ingredient_id=ingredient_id
            ).first()
            if ri:
                ri.count = requested_count
            else:
                ri = RecipeIngredient(
                    recipe_id=recipe_id,
                    ingredient_id=ingredient_id,
                    count=requested_count
                )
                db.session.add(ri)
                user_ingredients = UserIngredient.query.filter_by(
                    user_id=user.user_id, ingredient_id=ingredient_id
                ).all()
                for user_ingredient in user_ingredients:
                    user_ing_id = user_ingredient.user_ingredient_id
                    user_ing = UserIngredient.query.filter_by(
                        user_ingredient_id=user_ing_id
                    ).first()
                    if (user_ing.count - requested_count) <= 0:
                        requested_count -= user_ing.count
                        user_ing.count = 0
                    else:
                        user_ing.count -= requested_count
                        requested_count = 0

    if "steps" in data:
        existing_steps = RecipeStep.query.filter_by(recipe_id=recipe_id).all()
        for existing_step in existing_steps:
            db.session.delete(existing_step)
        db.session.flush()
        for i, step in enumerate(data.get("steps", [])):
            rs = RecipeStep(
                recipe_id=recipe_id,
                step_desc=step.get("step_desc"),
                step_num=i + 1,
                has_timer=step.get("has_timer", False),
                timer_mins=step.get("timer_mins", 0),
            )
            db.session.add(rs)

    db.session.commit()
    return super_jsonify(msg="Recipe updated", code=200)


@recipes_bp.route("/delete/<recipe_id>", methods=["DELETE"])
@jwt_mod.jwt_required()
def delete_recipe(recipe_id):
    """
    Delete Recipe
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    if recipe.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)

    db.session.delete(recipe)
    db.session.commit()
    return super_jsonify(msg="Recipe deleted", code=200)


@recipes_bp.route("/save/<recipe_id>", methods=["POST"])
@jwt_mod.jwt_required()
def save_recipe(recipe_id):
    """
    Save recipe to user's favorites
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    exists = UserSavedRecipe.query.filter_by(
        user_id=user.user_id, recipe_id=recipe_id
    ).first()
    if exists:
        return super_jsonify(msg="Recipe already saved", code=400)

    saved = UserSavedRecipe(user_id=user.user_id, recipe_id=recipe_id)
    db.session.add(saved)
    db.session.commit()
    return super_jsonify(msg="Recipe saved", code=200)


@recipes_bp.route("/unsave/<recipe_id>", methods=["POST"])
@jwt_mod.jwt_required()
def unsave_recipe(recipe_id):
    """
    Save recipe to user's favorites
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    exists = UserSavedRecipe.query.filter_by(
        user_id=user.user_id, recipe_id=recipe_id
    ).first()
    if exists:
        db.session.delete(exists)
    db.session.commit()
    return super_jsonify(msg="Recipe unsaved", code=200)


@recipes_bp.route("/toggle_save/<recipe_id>", methods=["POST"])
@jwt_mod.jwt_required()
def toggle_save_recipe(recipe_id):
    """
    Toggle if recipe is saved
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    exists = UserSavedRecipe.query.filter_by(
        user_id=user.user_id, recipe_id=recipe_id
    ).first()
    if exists:
        db.session.delete(exists)
    else:
        saved = UserSavedRecipe(user_id=user.user_id, recipe_id=recipe_id)
        db.session.add(saved)
    db.session.commit()
    return super_jsonify(msg="Recipe saved", code=200)


@recipes_bp.route("/get/saved", methods=["GET"])
@jwt_mod.jwt_required()
def get_saved_recipes():
    """
    Get the saved recipes for the signed on user
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    user_saved_recipes = UserSavedRecipe.query.filter_by(user_id=user.user_id).all()
    if not user_saved_recipes:
        return super_jsonify(content={}, msg="No saved recipes found", code=200)

    user_saved_recipes = [row.full_dict() for row in user_saved_recipes]
    return super_jsonify(content=user_saved_recipes, code=200)


@recipes_bp.route("/share/<recipe_id>", methods=["POST"])
@jwt_mod.jwt_required()
def share_recipe(recipe_id):
    """
    Share recipe (Toggles public status for now)
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    if recipe.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)

    recipe.is_public = True
    db.session.commit()
    return super_jsonify(msg="Recipe shared (set to public)", code=200)


@recipes_bp.route("/private/<recipe_id>", methods=["POST"])
@jwt_mod.jwt_required()
def private_recipe(recipe_id):
    """
    Make recipe private
    """
    current_username = jwt_mod.get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    if recipe.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)

    recipe.is_public = False
    db.session.commit()
    return super_jsonify(msg="Recipe set to private", code=200)


@recipes_bp.route("/search/<query_string>", methods=["GET"])
def search_recipes_by_string(query_string):
    """
    Search recipes and their related data by a string
    """
    q = f"%{query_string}%"

    priority = case(
        (Recipe.recipe_name.ilike(q), 1),
        (Recipe.steps.any(RecipeStep.step_desc.ilike(q)), 2),
        (
            Recipe.ingredients.any(
                RecipeIngredient.ingredient.has(Ingredient.ingredient_name.ilike(q))
            ),
            3,
        ),
        (Recipe.user.has(User.user_name.ilike(q)), 4),
        (Recipe.comments.any(Comment.comment_text.ilike(q)), 5),
        else_=6,
    )

    results = (
        Recipe.query.filter(
            or_(
                Recipe.recipe_name.ilike(q),
                Recipe.steps.any(RecipeStep.step_desc.ilike(q)),
                Recipe.ingredients.any(
                    RecipeIngredient.ingredient.has(Ingredient.ingredient_name.ilike(q))
                ),
                Recipe.user.has(User.user_name.ilike(q)),
                Recipe.comments.any(Comment.comment_text.ilike(q)),
            )
        )
        .order_by(priority)
        .limit(100)
        .all()
    )
    results = [row.to_dict() for row in results]

    return super_jsonify(content=results, code=200)


@recipes_bp.route("/post/ingredient", methods=["POST"])
@jwt_mod.jwt_required()
def add_ingredient_to_recipe():
    """
    Add recipe ingredient to recipe

    expects:

    {
        'recipe_id': foobar,
        'ingredient_id': foobar,
        'count'
    }
    """
    claims = jwt_mod.get_jwt()
    user_id = claims[user_id]
    data = request.json

    # Data from request
    recipe_id = data["recipe_id"]
    ingredient_id = data["ingredient_id"]
    user_ingredients = data["user_ingredients"]
    requested_count = data["count"]

    request_recipe = Recipe.query.filter_by(recipe_id=recipe_id).first()

    if not request_recipe:
        super_jsonify(
            msg="Recipe Ingredient not added since no recipe was found", code=400
        )
    if not request_recipe.user_id == user_id:
        super_jsonify(
            msg="Recipe Ingredient not added since signed on user does not own recipe",
            code=400,
        )

    user_ingredients = UserIngredient.query.filter_by(
        user_id=user_id, ingredient_id=ingredient_id
    ).all()
    if not user_ingredients:
        super_jsonify(
            msg="Recipe Ingredient not added since no pantry items found", code=400
        )

    # Create the new recipe ingredient
    new_recipe_ingredient = RecipeIngredient(
        recipe_id=recipe_id, ingredient_id=ingredient_id, count=requested_count
    )
    db.session.add(new_recipe_ingredient)

    for user_ingredient in user_ingredients:
        user_ing_id = user_ingredient.user_ingredient_id
        user_ing = UserIngredient.query.filter_by(
            user_ingredient_id=user_ing_id
        ).first()
        if (user_ing.count - requested_count) <= 0:
            requested_count -= user_ing.count
            user_ing.count = 0
        else:
            user_ing.count -= requested_count
            requested_count = 0
    db.session.commit()
    return super_jsonify(msg="Recipe Ingredient created", code=201)
