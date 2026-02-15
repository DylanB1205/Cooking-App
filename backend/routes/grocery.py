from flask import Blueprint, request, jsonify
from extensions import db, super_jsonify
grocery_bp = Blueprint("grocery", __name__)

#
# Grocery management endpoints
#

# What I was thinking for these endpoints:

# /stores[GET] to get list of stores

# /items[GET] to get list of grocery items

# /items/<int:item_id>[PUT] update an item

# /items[POST] add a new grocery item

# /items/<int:item_id>[DELETE] delete an item

# Any other endpoints needed for grocery management you can think of, go ahead and add them.