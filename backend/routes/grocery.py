from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db, super_jsonify
from models import Store, Ingredient, User

grocery_bp = Blueprint("grocery", __name__)

@grocery_bp.route("/stores", methods=["GET"])
def get_stores():
    """Get list of stores."""
    stores = Store.query.all()
    data = [s.to_dict() for s in stores]
    return super_jsonify(content=data, code=200)

@grocery_bp.route("/items/category/<store_id>", methods=["GET"])
def get_storeitems_by_category(store_id: str):
    """Get list of items at a store by category."""
    store = Store.query.filter_by(store_id=store_id).first()
    data = dict[str, list[dict]]()
    if store:
        store_ingredients = store.store_ingredients
        for store_ingredient in store_ingredients:
            ing = store_ingredient.ingredient
            cat_ings = ing.categories
            for cat_ing in cat_ings:
                if cat_ing.category.store_id == store.store_id:
                    key = str(cat_ing.category.category_name)
                    if key not in data:
                        data[key] = []
                    ing_data = {**ing.to_dict(), **store_ingredient.to_dict()}
                    data[key].append(ing_data)
        return super_jsonify(content=data, code=200)
    else:
        return super_jsonify(msg=f"Store with id {store_id} not found", code=400)

@grocery_bp.route("/items/ingredient/<store_id>", methods=["GET"])
def get_all_storeitems(store_id: str):
    """Get list of items at a store by ingredient."""
    store = Store.query.filter_by(store_id=store_id).first()
    data = list[dict]()
    if store:
        store_ingredients = store.store_ingredients
        for store_ingredient in store_ingredients:
            ing = store_ingredient.ingredient
            cat_ings = ing.categories
            valid_cats = list[dict]()
            for cat_ing in cat_ings:
                if cat_ing.category.store_id == store.store_id:
                    valid_cats.append(cat_ing.category.to_dict())
            entry = {**ing.to_dict(), **store_ingredient.to_dict()}
            entry["categories"] = valid_cats
            data.append(entry)
        return super_jsonify(content=data, code=200)
    else:
        return super_jsonify(msg=f"Store with id {store_id} not found", code=400)

@grocery_bp.route("/items", methods=["GET"])
def get_items():
    """Get list of grocery items."""
    ingredients = Ingredient.query.all()
    data = [i.to_dict() for i in ingredients]
    return super_jsonify(content=data, code=200)

@grocery_bp.route("/items", methods=["POST"])
@jwt_required()
def add_item():
    """Add a new grocery item."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    if user.user_type not in ["app_gro_admin", "app_sys_admin"]:
         return super_jsonify(msg="Unauthorized to create ingredients", code=403)
         
    data = request.json
    new_ingredient = Ingredient(
        ingredient_name=data.get("ingredient_name"),
        ingredient_img=data.get("ingredient_img")
    )
    db.session.add(new_ingredient)
    db.session.commit()
    return super_jsonify(msg="Item added", code=201)

@grocery_bp.route("/items/<item_id>", methods=["PUT"])
@jwt_required()
def update_item(item_id):
    """Update an item."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    if user.user_type not in ["app_gro_admin", "app_sys_admin"]:
         return super_jsonify(msg="Unauthorized to edit ingredients", code=403)

    item = Ingredient.query.get(item_id)
    if not item:
        return super_jsonify(msg="Item not found", code=404)
        
    data = request.json
    if "ingredient_name" in data:
        item.ingredient_name = data["ingredient_name"]
    if "ingredient_img" in data:
        item.ingredient_img = data["ingredient_img"]
        
    db.session.commit()
    return super_jsonify(msg="Item updated", code=200)

@grocery_bp.route("/items/<item_id>", methods=["DELETE"])
@jwt_required()
def delete_item(item_id):
    """Delete an item."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    
    if user.user_type not in ["app_sys_admin", "app_gro_admin"]:
        return super_jsonify(msg="Unauthorized to delete ingredients", code=403)

    item = Ingredient.query.get(item_id)
    if not item:
        return super_jsonify(msg="Item not found", code=404)
        
    db.session.delete(item)
    db.session.commit()
    return super_jsonify(msg="Item deleted", code=200)