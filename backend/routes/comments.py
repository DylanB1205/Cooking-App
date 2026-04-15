from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

from extensions import db, super_jsonify
from models import Comment, User, Recipe

comments_bp = Blueprint("comments", __name__)

@comments_bp.route("/get/<recipe_id>", methods=["GET"])
def get_comments(recipe_id):
    """Get list of comments for a recipe."""
    comments = Comment.query.filter_by(recipe_id=recipe_id).all()
    data = [row.to_dict() for row in comments]
    return super_jsonify(content=data, code=200)

@comments_bp.route("/get/pages/<int:page_interval>/<int:page_number>/<recipe_id>", methods=["GET"])
def get_comments_pages(page_interval: int, page_number: int, recipe_id):
    """Get list of comments for a recipe."""

    if page_interval <= 0 or page_number <= 0:
        return super_jsonify(msg="Invalid pagination parameters", code=400)
    offset = page_number * page_interval

    comments = Comment.query.filter_by(recipe_id=recipe_id).limit(page_interval).offset(offset).all()
    data = [row.to_dict() for row in comments]
    return super_jsonify(content=data, code=200)

@comments_bp.route("/post/<recipe_id>", methods=["POST"])
@jwt_required()
def add_comment(recipe_id):
    """Add a new comment to a recipe."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json
    
    new_comment = Comment(
        user_id=user.user_id,
        recipe_id=recipe_id,
        comment_text=data.get("comment_text")
    )
    db.session.add(new_comment)
    db.session.commit()
    return super_jsonify(msg="Comment added", code=201)

@comments_bp.route("/put/<comment_id>", methods=["PUT"])
@jwt_required()
def update_comment(comment_id):
    """
    Updates a comment (Comment owner only).
    
    Expects:

    {
        comment_text: foobar
    }
    """
    data = request.json
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    comment = Comment.query.get(comment_id)
    if not comment:
        return super_jsonify(msg="Comment not found", code=404)
        
    if comment.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized to edit comment", code=403)
        
    comment.comment_text = data["comment_text"]
    comment.last_edited_at = datetime.now()
    db.session.commit()
    return super_jsonify(msg="Comment updated", code=200)

@comments_bp.route("/delete/<comment_id>", methods=["DELETE"])
@jwt_required()
def delete_comment(comment_id):
    """Delete a comment (Comment owner only)."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    comment = Comment.query.get(comment_id)
    if not comment:
        return super_jsonify(msg="Comment not found", code=404)
        
    if comment.user_id != user.user_id:
        if (user.user_type == "app_user"):
            return super_jsonify(msg="Unauthorized to delete comment", code=403)
        
    db.session.delete(comment)
    db.session.commit()
    return super_jsonify(msg="Comment deleted", code=200)