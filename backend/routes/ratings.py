from flask import Blueprint, request, jsonify
from extensions import db, super_jsonify
ratings_bp = Blueprint("ratings", __name__)

#
# Ratings management endpoints
#

# What I was thinking for these endpoints:

# /<int:recipe_id>[GET] to get ratings for a recipe

# /<int:recipe_id>[POST] to add a new rating for a recipe

# /<int:rating_id>[PUT] to update a rating

# /<int:rating_id>[DELETE] to delete a rating

# Any other endpoints needed for ratings management you can think of, go ahead and add them.