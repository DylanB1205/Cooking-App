from .auth import auth_bp
from .users import users_bp
from .grocery import grocery_bp
from .comments import comments_bp
from .pantry import pantry_bp
from .recipes import recipes_bp
from .ratings import ratings_bp

# Add to this list as we create endpoints
__all__ = ["auth_bp", "users_bp", "grocery_bp", "comments_bp", "pantry_bp", "recipes_bp", "ratings_bp"]