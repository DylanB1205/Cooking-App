from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db, super_jsonify
from models import Store, Ingredient, User, StoreIngredient, Category

grocery_bp = Blueprint("grocery", __name__)


@grocery_bp.route("/get/stores", methods=["GET"])
def get_stores():
    """Get list of stores."""
    stores = Store.query.all()
    data = [s.to_dict() for s in stores]
    return super_jsonify(content=data, code=200)


@grocery_bp.route("/get/items/category/<store_id>", methods=["GET"])
def get_storeitems_by_category(store_id: str):
    """Get list of items at a store by category."""
    store = Store.query.filter_by(store_id=store_id).first()
    data = dict[str, list[dict]]()
    if store:
        store_ingredients = store.store_ingredients
        for store_ingredient in store_ingredients:
            ing = store_ingredient.ingredient
            key = str(store_ingredient.category.category_name)
            if key not in data:
                data[key] = []
            ing_data = {**ing.to_dict(), **store_ingredient.to_dict()}
            data[key].append(ing_data)

        return super_jsonify(content=data, code=200)
    else:
        return super_jsonify(msg=f"Store with id {store_id} not found", code=400)


@grocery_bp.route("/get/items/ingredient/<store_id>", methods=["GET"])
def get_all_storeitems(store_id: str):
    """Get list of items at a store by ingredient."""
    store = Store.query.filter_by(store_id=store_id).first()
    data = list[dict]()
    if store:
        store_ingredients = store.store_ingredients
        for store_ingredient in store_ingredients:
            ing = store_ingredient.ingredient
            entry = {
                **ing.to_dict(),
                **store_ingredient.to_dict(),
                **store_ingredient.category.to_dict(),
            }
            data.append(entry)
        return super_jsonify(content=data, code=200)
    else:
        return super_jsonify(msg=f"Store with id {store_id} not found", code=400)


@grocery_bp.route("/get/items", methods=["GET"])
def get_items():
    """Get list of grocery items."""
    ingredients = Ingredient.query.order_by(Ingredient.ingredient_name).all()
    data = [i.to_dict() for i in ingredients]
    return super_jsonify(content=data, code=200)


@grocery_bp.route("/post/items", methods=["POST"])
@jwt_required()
def add_item():
    """
    Add a new grocery item.

    Expects:
    {
        store_id: foobar,
        ingredient_id: foobar,
        category_id: foobar,
        is_discontinued: foobar,
        count: foobar
    }
    """
    data = request.json
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    if user.user_type not in ["app_sys_admin", "app_gro_admin"]:
        return super_jsonify(msg="Unauthorized to delete ingredients", code=403)

    store = Store.query.filter_by(store_id=data["store_id"]).first()
    if not store:
        return super_jsonify(msg="Store not found", code=404)

    if store.user_id != user.user_id:
        return super_jsonify(msg="User does not match store owner", code=401)

    item = StoreIngredient.query.filter_by(
        store_id=data["store_id"], ingredient_id=data["ingredient_id"]
    ).first()
    if item:
        return super_jsonify(msg="Item already exists", code=404)

    # if item.store.user_id != user.user_id:
    #     return super_jsonify(msg="User does not match store owner", code=401)

    newStoreIngredient = StoreIngredient(
        store_id=data["store_id"],
        ingredient_id=data["ingredient_id"],
        category_id=data["category_id"],
        is_discontinued=data["is_discontinued"],
        count=data["count"],
    )
    db.session.add(newStoreIngredient)
    db.session.commit()
    return super_jsonify(msg="Item added", code=201)


@grocery_bp.route("/put/items/<item_id>", methods=["PUT"])
@jwt_required()
def update_item(item_id):
    """
    Update an item.

    Expects:
    {
        category_id: foobar,
        is_discontinued: foobar,
        count: foobar
    }
    """
    data = request.json
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    if user.user_type not in ["app_sys_admin", "app_gro_admin"]:
        return super_jsonify(msg="Unauthorized to delete ingredients", code=403)

    item = StoreIngredient.query.filter_by(store_ingredient_id=item_id).first()
    if not item:
        return super_jsonify(msg="Item not found", code=404)

    if item.store.user_id != user.user_id:
        return super_jsonify(msg="User does not match store owner", code=401)

    new_category_id = data["category_id"]
    if new_category_id is not None:
        item.category_id = str(new_category_id)
    new_count = data["count"]
    if new_count is not None:
        item.count = int(new_count)
    new_is_discontinued = data["is_discontinued"]
    if new_is_discontinued is not None:
        item.is_discontinued = bool(new_is_discontinued)

    db.session.commit()
    return super_jsonify(msg="Item updated", code=200)


@grocery_bp.route("/delete/items/<item_id>", methods=["DELETE"])
@jwt_required()
def delete_item(item_id):
    """Delete an item."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    if user.user_type not in ["app_sys_admin", "app_gro_admin"]:
        return super_jsonify(msg="Unauthorized to delete ingredients", code=403)

    item = StoreIngredient.query.filter_by(store_ingredient_id=item_id).first()
    if not item:
        return super_jsonify(msg="Item not found", code=404)

    if item.store.user_id != user.user_id:
        return super_jsonify(msg="User does not match store owner", code=401)

    item.is_discontinued = True
    db.session.commit()
    return super_jsonify(msg="Item deleted", code=200)


@grocery_bp.route("/put/store/<store_id>", methods=["PUT"])
@jwt_required()
def update_store(store_id):
    """
    Update a store.

    Expects:
    {
        store_name: foobar,
        store_img: foobar,
        store_address: foobar,
        store_desc: foobar
    }
    """
    data = request.json
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    if user.user_type not in ["app_sys_admin", "app_gro_admin"]:
        return super_jsonify(msg="Unauthorized to update store info", code=403)

    store = Store.query.filter_by(store_id=store_id).first()
    if not store:
        return super_jsonify(msg="Store not found", code=404)

    if store.user_id != user.user_id:
        return super_jsonify(msg="User does not match store owner", code=401)

    new_name = data["store_name"]
    if new_name is not None:
        store.store_name = str(new_name)
    new_img = data["store_img"]
    if new_img is not None:
        store.store_img = str(new_img)
    new_address = data["store_address"]
    if new_address is not None:
        store.store_address = str(new_address)
    new_desc = data["store_desc"]
    if new_desc is not None:
        store.store_desc = str(new_desc)

    db.session.commit()
    return super_jsonify(msg="Store updated", code=200)


@grocery_bp.route("/get/categories", methods=["GET"])
def get_categories():
    """Get list of categories."""
    categories = Category.query.all()
    data = [i.to_dict() for i in categories]
    return super_jsonify(content=data, code=200)
