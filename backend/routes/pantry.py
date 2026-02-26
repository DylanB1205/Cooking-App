from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db, super_jsonify
from models import User, UserIngredient

pantry_bp = Blueprint("pantry", __name__)

@pantry_bp.route("", methods=["GET"])
@jwt_required()
def get_pantry():
    """Return list of pantry items for the current user."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    pantry_items = UserIngredient.query.filter_by(user_id=user.user_id).all()
    data = []
    for item in pantry_items:
        data.append({
            "user_ingredient_id": item.user_ingredient_id,
            "ingredient_name": item.ingredient.ingredient_name if item.ingredient else None,
            "store_name": item.store.store_name if item.store else None,
            "count": item.count,
            "created_at": item.created_at
        })
    return super_jsonify(content=data, code=200)

@pantry_bp.route("", methods=["POST"])
@jwt_required()
def add_pantry_item():
    """Add a new pantry item."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json
    ingredient_id = data.get("ingredient_id")
    store_id = data.get("store_id")
    count = data.get("count", 1)

    existing_user_ingred = UserIngredient.query.filter_by(ingredient_id=ingredient_id, store_id=store_id).first()
    if not existing_user_ingred:
        new_item = UserIngredient(
            user_id=user.user_id,
            ingredient_id=ingredient_id,
            store_id=store_id,
            count=count
        )
        db.session.add(new_item)
        db.session.commit()
        return super_jsonify(msg="Pantry item added", code=201)
    else: # If the user already has bought this item from this store
        existing_user_ingred.count += count
        db.session.commit()
        return super_jsonify(msg="Existing pantry item stock updated", code=201)
    

@pantry_bp.route("/<item_id>", methods=["DELETE"])
@jwt_required()
def delete_pantry_item(item_id):
    """Delete a pantry item by ID."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    item = UserIngredient.query.get(item_id)
    if not item:
        return super_jsonify(msg="Pantry item not found", code=404)
        
    if item.user_id != user.user_id:
        return super_jsonify(msg="Unauthorized", code=403)
        
    db.session.delete(item)
    db.session.commit()
    return super_jsonify(msg="Pantry item deleted", code=200)