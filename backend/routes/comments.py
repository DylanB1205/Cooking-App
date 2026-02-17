from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db, super_jsonify
from models import Comment, User, Recipe

comments_bp = Blueprint("comments", __name__)

@comments_bp.route("/<recipe_id>", methods=["GET"])
def get_comments(recipe_id):
    """Get list of comments for a recipe."""
    comments = Comment.query.filter_by(recipe_id=recipe_id).all()
    data = []
    for c in comments:
        data.append({
            "comment_id": c.comment_id,
            "user_name": c.user.user_name,
            "text": c.comment_text,
            "created_at": c.created_at
        })
    return super_jsonify(content=data, code=200)

@comments_bp.route("/<recipe_id>", methods=["POST"])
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

@comments_bp.route("/<comment_id>", methods=["DELETE"])
@jwt_required()
def delete_comment(comment_id):
    """Delete a comment (Comment owner only)."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    comment = Comment.query.get(comment_id)
    if not comment:
        return super_jsonify(msg="Comment not found", code=404)
        
    if comment.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)
        
    db.session.delete(comment)
    db.session.commit()
    return super_jsonify(msg="Comment deleted", code=200)