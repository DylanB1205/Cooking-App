from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from sqlalchemy import select, func

from extensions import db, super_jsonify
from models import User, UserIngredient, StoreIngredient, Ingredient, Category

pantry_bp = Blueprint("pantry", __name__)


@pantry_bp.route("/get", methods=["GET"])
@jwt_required()
def get_pantry():
    """Return list of pantry items for the current user."""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    if not user:
        super_jsonify(msg="User not authenticated when getting pantry items", code=200)
    user_id = user.user_id

    stmt = (
        select(
            UserIngredient.ingredient_id,
            func.sum(UserIngredient.count).label("total_count"),
            Ingredient.ingredient_name,
        )
        .join(Ingredient, UserIngredient.ingredient_id == Ingredient.ingredient_id)
        .filter(UserIngredient.user_id == user_id)
        .group_by(UserIngredient.ingredient_id, Ingredient.ingredient_name)
        .order_by(Ingredient.ingredient_name)
    )

    pantry_items = db.session.execute(stmt).all()
    data = []
    for item in pantry_items:
        total_count = item[1]
        ingredient_id = item[0]
        user_ingredients_query = UserIngredient.query.filter_by(
            user_id=user_id, ingredient_id=ingredient_id
        ).all()
        user_ingredients = UserIngredient.query.filter_by(
            user_id=user_id, ingredient_id=ingredient_id
        )
        user_ingredients = [row.to_dict() for row in user_ingredients]

        # Add store image
        for i, ui in enumerate(user_ingredients_query):
            user_ingredients[i]["store_img"] = ui.store.store_img

        # Check if discontinued
        is_discontinued = True
        for ui in user_ingredients_query:
            store_ingredient = StoreIngredient.query.filter_by(
                store_id=ui.store_id, ingredient_id=ingredient_id
            ).first()
            if store_ingredient and not store_ingredient.is_discontinued:
                is_discontinued = False
                break

        data.append(
            {
                "user_id": user_id,
                "ingredient_id": ingredient_id,
                "count": total_count,
                "is_discontinued": is_discontinued,
                "user_ingredients": user_ingredients,
            }
        )
    return super_jsonify(content=data, code=200)


@pantry_bp.route("/get/pages/<int:page_interval>/<int:page_number>", methods=["GET"])
@jwt_required()
def get_pantry_pages(page_interval: int, page_number: int):
    """Return paginated list of pantry items for the current user."""

    if page_interval <= 0 or page_number <= 0:
        return super_jsonify(msg="Invalid pagination parameters", code=400)

    current_username = get_jwt_identity()

    user = User.query.filter_by(user_name=current_username).first()
    if not user:
        return super_jsonify(
            msg="User not authenticated when getting pantry items", code=401
        )

    user_id = user.user_id

    # Calculate offset
    offset = page_number * page_interval

    # Main paginated query
    stmt = (
        select(
            UserIngredient.ingredient_id,
            func.sum(UserIngredient.count).label("total_count"),
            Ingredient.ingredient_name,
        )
        .join(Ingredient, UserIngredient.ingredient_id == Ingredient.ingredient_id)
        .filter(UserIngredient.user_id == user_id)
        .group_by(UserIngredient.ingredient_id, Ingredient.ingredient_name)
        .order_by(Ingredient.ingredient_name)
        .limit(page_interval)
        .offset(offset)
    )

    pantry_items = db.session.execute(stmt).all()

    # Get all ingredient_ids in this page
    ingredient_ids = [row.ingredient_id for row in pantry_items]

    user_ingredients_map = {}
    if ingredient_ids:
        user_ingredients = UserIngredient.query.filter(
            UserIngredient.user_id == user_id,
            UserIngredient.ingredient_id.in_(ingredient_ids),
        ).all()

        for user_ingredient in user_ingredients:
            user_ingredients_map.setdefault(user_ingredient.ingredient_id, []).append(
                user_ingredient.to_dict()
            )

    # Build response
    data = []
    for item in pantry_items:
        data.append(
            {
                "user_id": user_id,
                "ingredient_id": item.ingredient_id,
                "ingredient_name": item.ingredient_name,
                "count": item.total_count,
                "user_ingredients": user_ingredients_map.get(item.ingredient_id, []),
            }
        )

    return super_jsonify(content=data, code=200)


@pantry_bp.route("/get/<ingredient_id>", methods=["GET"])
@jwt_required()
def get_single_pantry(ingredient_id):
    """Return view for single pantry item."""
    claims = get_jwt()
    user_id = claims["user_id"]
    user = User.query.filter_by(user_id=user_id).first()
    if not user:
        super_jsonify(msg="User not authenticated when getting pantry items", code=200)

    stmt = (
        select(
            UserIngredient.ingredient_id,
            func.sum(UserIngredient.count).label("total_count"),
        )
        .group_by(UserIngredient.ingredient_id)
        .filter_by(user_id=user_id, ingredient_id=ingredient_id)
    )

    pantry_item = db.session.execute(stmt).first()
    total_count = pantry_item[1]
    ingredient = Ingredient.query.filter_by(ingredient_id=ingredient_id).first()

    user_ingredients = UserIngredient.query.filter_by(
        user_id=user_id, ingredient_id=ingredient_id
    ).all()
    store_ingredients = []
    for user_ingredient in user_ingredients:
        store_id = user_ingredient.store_id
        store_ingredient = StoreIngredient.query.filter_by(
            store_id=store_id, ingredient_id=ingredient_id
        ).first()
        if store_ingredient:
            category = Category.query.filter_by(
                category_id=store_ingredient.category_id
            ).first()

            store_ingredients.append(
                {
                    "user_ingredient_id": user_ingredient.user_ingredient_id,
                    "count": user_ingredient.count,
                    "store_ingredient_id": store_ingredient.store_ingredient_id,
                    "store_name": store_ingredient.store.store_name,
                    "store_img": store_ingredient.store.store_img,
                    "store_id": store_id,
                    "store_count": store_ingredient.count,
                    "is_discontinued": store_ingredient.is_discontinued,
                    "category_id": category.category_id,
                    "category_name": category.category_name,
                    "category_unit": category.category_unit,
                }
            )

    data = {
        "ingredient_id": ingredient_id,
        "ingredient_name": ingredient.ingredient_name,
        "ingredient_img": ingredient.ingredient_img,
        "count": total_count,
        "store_ingredients": store_ingredients,
    }
    return super_jsonify(content=data, code=200)


@pantry_bp.route("/post", methods=["POST"])
@jwt_required()
def add_pantry_item():
    """
    Add a new pantry item.

    Expects:

    {
        ingredient_id: foobar,
        store_id: foobar,
        count: X
    }
    """
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()
    data = request.json
    ingredient_id = data.get("ingredient_id")
    store_id = data.get("store_id")
    count = data.get("count", 1)
    existing_store_ingred = StoreIngredient.query.filter_by(
        store_id=store_id, ingredient_id=ingredient_id
    ).first()
    if not existing_store_ingred:
        return super_jsonify(
            msg="StoreIngredient does not exist for pantry item being added", code=400
        )
    if existing_store_ingred.count < count:
        count = existing_store_ingred.count
        existing_store_ingred.count = 0
        db.session.commit()
    else:
        existing_store_ingred.count -= count
        db.session.commit()

    existing_user_ingred = UserIngredient.query.filter_by(
        user_id=user.user_id, ingredient_id=ingredient_id, store_id=store_id
    ).first()
    if not existing_user_ingred:
        new_item = UserIngredient(
            user_id=user.user_id,
            ingredient_id=ingredient_id,
            store_id=store_id,
            count=count,
        )
        db.session.add(new_item)
        db.session.commit()
        return super_jsonify(msg="Pantry item added", code=201)
    else:  # If the user already has bought this item from this store
        existing_user_ingred.count += count
        db.session.commit()
        return super_jsonify(msg="Existing pantry item stock updated", code=201)


@pantry_bp.route("/iterate/<ingredient_id>", methods=["PUT"])
@jwt_required()
def iterate_pantry_count(ingredient_id):
    """
    Add to count of existing pantry item
    """
    claims = get_jwt()
    user = User.query.filter_by(user_id=claims["user_id"]).first()

    existing_user_ingredients = UserIngredient.query.filter_by(
        user_id=user.user_id
    ).all()
    if not existing_user_ingredients:
        return super_jsonify(
            msg="None of requested ingredient found in user pantry", code=400
        )
    for user_ingredient in existing_user_ingredients:
        store_id = user_ingredient.store_id
        existing_store_ingredient = StoreIngredient.query.filter_by(
            store_id=store_id, ingredient_id=ingredient_id, is_discontinued=False
        ).first()
        if existing_store_ingredient:
            if existing_store_ingredient.count >= 1:
                user_ingredient.count += 1
                existing_store_ingredient.count -= 1
                db.session.commit()
                return super_jsonify(
                    msg="UserIngredient successfully iterated", code=200
                )
    return super_jsonify(
        msg="UserIngredients not available in requested quantity at stores", code=400
    )


@pantry_bp.route("/count/<ingredient_id>", methods=["PUT"])
@jwt_required()
def add_to_pantry_count(ingredient_id):
    """
    Add to count of existing pantry item by a specified value

    Expects:
    {
        count: foobar
    }
    """
    claims = get_jwt()
    user = User.query.filter_by(user_id=claims["user_id"]).first()
    data = request.json
    requested_count = data.get("count", 1)

    existing_user_ingredients = UserIngredient.query.filter_by(
        user_id=user.user_id
    ).all()
    if not existing_user_ingredients:
        return super_jsonify(
            msg="None of requested ingredient found in user pantry", code=400
        )
    valid_ing_pairs = []
    total_store_count = 0
    for user_ingredient in existing_user_ingredients:
        store_id = user_ingredient.store_id
        existing_store_ingredient = StoreIngredient.query.filter_by(
            store_id=store_id, ingredient_id=ingredient_id, is_discontinued=False
        ).first()
        if existing_store_ingredient:
            if existing_store_ingredient.count >= 1:
                valid_ing_pairs.append((user_ingredient, existing_store_ingredient))
                total_store_count += existing_store_ingredient.count
    if total_store_count < requested_count:
        return super_jsonify(
            msg="UserIngredients not available in requested quantity at stores",
            code=400,
        )

    for ing_pair in valid_ing_pairs:
        store_ing = ing_pair[1]
        user_ing = ing_pair[0]
        if store_ing.count >= requested_count:
            store_ing.count -= requested_count
            user_ing.count += requested_count
            requested_count = 0
            db.session.commit()
            return super_jsonify(msg="Requested amount added to pantry", code=200)
        else:
            store_count = store_ing.count
            user_ing.count += store_count
            store_ing.count = 0
            requested_count -= store_count
            db.session.commit()


@pantry_bp.route("/delete/ingredient/<ingredient_id>", methods=["DELETE"])
@jwt_required()
def delete_pantry_item(ingredient_id):
    """Delete a pantry item by ingredient id. This will delete all instances of the ingredient bought from any store"""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    items_to_delete = UserIngredient.query.filter_by(
        ingredient_id=ingredient_id, user_id=user.user_id
    ).all()
    if not items_to_delete:
        return super_jsonify(msg="Pantry item not found", code=404)

    for item in items_to_delete:
        db.session.delete(item)
    db.session.commit()
    return super_jsonify(msg="Pantry item deleted", code=200)


@pantry_bp.route("/delete/user_ingredient/<user_ingredient_id>", methods=["DELETE"])
@jwt_required()
def delete_single_pantry_item(user_ingredient_id):
    """Delete a pantry item by useringredient id. This will delete instances bought from a single store"""
    current_username = get_jwt_identity()
    user = User.query.filter_by(user_name=current_username).first()

    item_to_delete = UserIngredient.query.filter_by(
        user_ingredient_id=user_ingredient_id, user_id=user.user_id
    ).first()
    if not item_to_delete:
        return super_jsonify(msg="Pantry item not found", code=404)

    db.session.delete(item_to_delete)
    db.session.commit()
    return super_jsonify(msg="Pantry item deleted", code=200)
