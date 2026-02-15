from flask import Blueprint, request
from extensions import db, super_jsonify

pantry_bp = Blueprint("pantry", __name__)

#
# Pantry management endpoints
#

"""
Return list of pantry items
"""
@pantry_bp.route("", methods=["GET"])
def get_pantry():
    return super_jsonify({"status": "ok", "route": "GET /pantry"}), 200

"""
Add a new pantry item
"""
@pantry_bp.route("", methods=["POST"])
def add_pantry_item():
    data = request.json
    return super_jsonify({"status": "ok", "route": "POST /pantry", "data": data}), 201

"""
Delete a pantry item by ID
"""
@pantry_bp.route("/<int:item_id>", methods=["DELETE"])
def delete_pantry_item(item_id):
    return super_jsonify({"status": "ok", "route": f"DELETE /pantry/{item_id}"}), 200