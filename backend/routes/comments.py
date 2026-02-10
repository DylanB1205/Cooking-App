from flask import Blueprint, request, jsonify
from extensions import db, super_jsonify
comments_bp = Blueprint("comments", __name__)

#
# Comment management endpoints
#

# What I was thinking for these endpoints:

# /<int:recipe_id>/comments[GET] to get list of comments for a recipe

# /<int:recipe_id>/comments[POST] to add a new comment to a recipe 

# /comments/<int:comment_id>[PUT] to update a comment

# /comments/<int:comment_id>[DELETE] to delete a comment

# Any other endpoints needed for comment management you can think of, go ahead and add them.