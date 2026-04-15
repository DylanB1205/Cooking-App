from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from math import ceil

from extensions import db, super_jsonify
from models import Rating, User, Recipe

ratings_bp = Blueprint("ratings", __name__)


@ratings_bp.route("/get/<recipe_id>", methods=["GET"])
def get_ratings(recipe_id):
    """Get ratings for a recipe."""
    recipe_ratings = Rating.query.filter_by(recipe_id=recipe_id).all()
    recipe_ratings = [row.to_dict() for row in recipe_ratings]
    rating_int = 0
    rating_float = 0.00
    if len(recipe_ratings) > 0:
        total_stars = 0
        for rating in recipe_ratings:
            total_stars += rating["rating_value"]
        rating_float = round((total_stars / len(recipe_ratings)), 2)
        rating_int = ceil(rating_float)
    data = {
        "avg_rating": rating_int,
        "avg_rating_float": rating_float,
        "ratings": recipe_ratings,
    }
    return super_jsonify(content=data, code=200)

@ratings_bp.route("/get/pages/<int:page_interval>/<int:page_number>/<recipe_id>", methods=["GET"])
def get_ratings_pages(page_interval: int, page_number: int, recipe_id):
    """Get ratings for a recipe."""
    if page_interval <= 0 or page_number <= 0:
        return super_jsonify(msg="Invalid pagination parameters", code=400)
    
    offset = page_number * page_interval

    recipe_ratings = Rating.query.filter_by(recipe_id=recipe_id).limit(page_interval).offset(offset).all()
    recipe_ratings = [row.to_dict() for row in recipe_ratings]
    rating_int = 0
    rating_float = 0.00
    if len(recipe_ratings) > 0:
        total_stars = 0
        for rating in recipe_ratings:
            total_stars += rating["rating_value"]
        rating_float = round((total_stars / len(recipe_ratings)), 2)
        rating_int = ceil(rating_float)
    data = {
        "avg_rating": rating_int,
        "avg_rating_float": rating_float,
        "ratings": recipe_ratings,
    }
    return super_jsonify(content=data, code=200)


@ratings_bp.route("/get/me/<recipe_id>", methods=["GET"])
@jwt_required()
def get_my_rating(recipe_id):
    """Get my rating for a recipe."""
    claims = get_jwt()
    user_id = claims["user_id"]
    rating = Rating.query.filter_by(recipe_id=recipe_id, user_id=user_id).first()
    if not rating:
        return super_jsonify(msg="Rating not found", code=404)
    return super_jsonify(content=rating.to_dict(), code=200)


@ratings_bp.route("/post/<recipe_id>", methods=["POST"])
@jwt_required()
def add_rating(recipe_id):
    """Add a new rating for a recipe."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json

    # Ensure recipe exists
    recipe = Recipe.query.get(recipe_id)
    if not recipe:
        return super_jsonify(msg="Recipe not found", code=404)

    # Check if user already rated, if they did, just update the existing rating
    existing_rating = Rating.query.filter_by(
        user_id=user.user_id, recipe_id=recipe_id
    ).first()
    if existing_rating:
        existing_rating.rating_value = data.get("rating_value", 3)
        return super_jsonify(msg="Rating Updated", code=400)
    else:
        new_rating = Rating(
            user_id=user.user_id,
            recipe_id=recipe_id,
            rating_value=data.get("rating_value", 3),
        )
        db.session.add(new_rating)
        db.session.commit()
        return super_jsonify(msg="Rating added", code=201)


@ratings_bp.route("/put/<rating_id>", methods=["PUT"])
@jwt_required()
def update_rating(rating_id):
    """Update a rating."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json

    rating = Rating.query.get(rating_id)
    if not rating:
        return super_jsonify(msg="Rating not found", code=404)

    if rating.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)

    if "rating_value" in data:
        rating.rating_value = data["rating_value"]
        rating.last_updated = db.func.now()

    db.session.commit()
    return super_jsonify(msg="Rating updated", code=200)


@ratings_bp.route("/delete/<rating_id>", methods=["DELETE"])
@jwt_required()
def delete_rating(rating_id):
    """Delete a rating."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    rating = Rating.query.get(rating_id)
    if not rating:
        return super_jsonify(msg="Rating not found", code=404)

    if rating.user_id != user.user_id and user.user_type != "app_sys_admin":
        return super_jsonify(msg="Unauthorized", code=403)

    db.session.delete(rating)
    db.session.commit()
    return super_jsonify(msg="Rating deleted", code=200)
