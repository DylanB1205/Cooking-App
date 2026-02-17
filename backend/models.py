# External Imports
import uuid
from datetime import datetime
from typing import List, Optional
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import (
    String, Text, Boolean, Integer, ForeignKey, DateTime, text
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
# Local Imports
from extensions import db

class User(db.Model):
    __tablename__ = "users"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_name: Mapped[str] = mapped_column(
        String(25),
        nullable=False
    )
    user_password: Mapped[str] = mapped_column(
        String(120),
        nullable=False
    )
    user_type: Mapped[str] = mapped_column(
        String(20), 
        default="app_user",
        nullable=False
    )
    is_locked: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    incorrect_attempts: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )
    last_incorrect_attempt_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime,
        nullable=True
    )    
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        server_default=func.now()
    )


    stores: Mapped[List["Store"]] = relationship(back_populates="user")
    categories: Mapped[List["Category"]] = relationship(back_populates="user")
    pantries: Mapped[List["Pantry"]] = relationship(back_populates="user")
    recipes: Mapped[List["Recipe"]] = relationship(back_populates="user")
    saved_recipes: Mapped[List["UserSavedRecipe"]] = relationship(back_populates="user")
    ratings: Mapped[List["Rating"]] = relationship(back_populates="user")
    comments: Mapped[List["Comment"]] = relationship(back_populates="user")
    comment_edits: Mapped[List["CommentEdit"]] = relationship(back_populates="user")

    def to_dict(self) -> dict:
        return {
            "user_id": self.user_id,
            "user_name": self.user_name,
            "user_password": self.user_password,
            "user_type": self.user_type,
            "is_locked": self.is_locked,
            "incorrect_attempts": self.incorrect_attempts,
            "last_incorrect_attempt_at": self.last_incorrect_attempt_at,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "user_id": self.user_id,
            "user_name": self.user_name,
            "user_password": self.user_password,
            "user_type": self.user_type,
            "is_locked": self.is_locked,
            "incorrect_attempts": self.incorrect_attempts,
            "last_incorrect_attempt_at": self.last_incorrect_attempt_at,
            "created_at": self.created_at,

            "stores": [row.to_dict() for row in self.stores],
            "categories": [row.to_dict() for row in self.categories],
            "pantries": [row.to_dict() for row in self.pantries],
            "recipes": [row.to_dict() for row in self.recipes],
            "saved_recipes": [row.to_dict() for row in self.saved_recipes],
            "ratings": [row.to_dict() for row in self.ratings],
            "comments": [row.to_dict() for row in self.comments],
            "comment_edits": [row.to_dict() for row in self.comment_edits]
        }


class UserSavedRecipe(db.Model):
    __tablename__ = "userssavedrecipes"
    user_saved_recipe_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    recipe_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("recipes.recipe_id")
    )
    saved_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="saved_recipes")
    recipe: Mapped["Recipe"] = relationship(back_populates="saved_by_users")

    def to_dict(self) -> dict:
        return {
            "user_saved_recipe_id": self.user_saved_recipe_id,
            "user_id": self.user_id,
            "recipe_id": self.recipe_id,
            "saved_at": self.saved_at,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "user_saved_recipe_id": self.user_saved_recipe_id,
            "user_id": self.user_id,
            "recipe_id": self.recipe_id,
            "saved_at": self.saved_at,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "recipe": self.recipe.to_dict()
        }

class Store(db.Model):
    __tablename__ = "stores"


    store_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    store_name: Mapped[str] = mapped_column(String(25), nullable=False)
    store_img: Mapped[Optional[str]] = mapped_column(
        String(50)
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="stores")
    store_ingredients: Mapped[List["StoreIngredient"]] = relationship(
        back_populates="store"
    )
    def to_dict(self) -> dict:
        return {
            "store_id": self.store_id,
            "user_id": self.user_id,
            "store_name": self.store_name,
            "store_img": self.store_img,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "store_id": self.store_id,
            "user_id": self.user_id,
            "store_name": self.store_name,
            "store_img": self.store_img,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "store_ingredients": [row.to_dict() for row in self.store_ingredients]
        }


class Ingredient(db.Model):
    __tablename__ = "ingredients"


    ingredient_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    ingredient_name: Mapped[str] = mapped_column(Text, nullable=False)
    ingredient_img: Mapped[Optional[str]] = mapped_column(String(50))
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    categories: Mapped[List["CategoryIngredient"]] = relationship(back_populates="ingredient")
    pantries: Mapped[List["PantryIngredient"]] = relationship(back_populates="ingredient")
    recipes: Mapped[List["RecipeIngredient"]] = relationship(back_populates="ingredient")
    stores: Mapped[List["StoreIngredient"]] = relationship(back_populates="ingredient")

    def to_dict(self) -> dict:
        return {
            "ingredient_id": self.ingredient_id,
            "ingredient_name": self.ingredient_name,
            "ingredient_img": self.ingredient_img,
            "created_at": self.created_at
        }    
    def full_dict(self) -> dict:
        return {
            "ingredient_id": self.ingredient_id,
            "ingredient_name": self.ingredient_name,
            "ingredient_img": self.ingredient_img,
            "created_at": self.created_at,

            "categories": [row.to_dict() for row in self.categories],
            "pantries": [row.to_dict() for row in self.pantries],
            "recipes": [row.to_dict() for row in self.recipes],
            "stores": [row.to_dict() for row in self.stores]
        } 


class StoreIngredient(db.Model):
    __tablename__ = "storesingredients"


    store_ingredient_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    store_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("stores.store_id")
    )
    ingredient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("ingredients.ingredient_id")
    )
    count: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    store: Mapped["Store"] = relationship(back_populates="store_ingredients")
    ingredient: Mapped["Ingredient"] = relationship(back_populates="stores")

    def to_dict(self) -> dict:
        return {
            "store_ingredient_id": self.store_ingredient_id,
            "store_id": self.store_id,
            "ingredient_id": self.ingredient_id,
            "count": self.count,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "store_ingredient_id": self.store_ingredient_id,
            "store_id": self.store_id,
            "ingredient_id": self.ingredient_id,
            "count": self.count,
            "created_at": self.created_at,

            "store": self.store.to_dict(),
            "ingredient": self.ingredient.to_dict()
        }
    
class Category(db.Model):
    
    __tablename__ = "categories"


    category_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    category_name: Mapped[str] = mapped_column(String(50), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="categories")
    ingredients: Mapped[List["CategoryIngredient"]] = relationship(back_populates="category")

    def to_dict(self) -> dict:
        return {
            "recipe_id": self.category_id,
            "user_id": self.user_id,
            "category_name": self.category_name,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "recipe_id": self.category_id,
            "user_id": self.user_id,
            "category_name": self.category_name,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "ingredients": [row.to_dict() for row in self.ingredients]
        }
    
class CategoryIngredient(db.Model):
    __tablename__ = "categoriesingredients"


    category_ingredient_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    category_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("categories.category_id")
    )
    ingredient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("ingredients.ingredient_id")
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    category: Mapped["Category"] = relationship(back_populates="ingredients")
    ingredient: Mapped["Ingredient"] = relationship(back_populates="categories")

    def to_dict(self) -> dict:
        return {
            "category_ingredient_id": self.category_ingredient_id,
            "category_id": self.category_id,
            "ingredient_id": self.ingredient_id,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "category_ingredient_id": self.category_ingredient_id,
            "category_id": self.category_id,
            "ingredient_id": self.ingredient_id,
            "created_at": self.created_at,

            "category": self.category.to_dict(),
            "ingredient": self.ingredient.to_dict()
        }

class Pantry(db.Model):
    __tablename__ = "pantries"


    pantry_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="pantries")
    ingredients: Mapped[List["PantryIngredient"]] = relationship(back_populates="pantry")

    def to_dict(self) -> dict:
        return {
            "pantry_id": self.pantry_id,
            "user_id": self.user_id,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "pantry_id": self.pantry_id,
            "user_id": self.user_id,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "ingredients": [row.to_dict() for row in self.ingredients]
        }
    
    
class PantryIngredient(db.Model):
    __tablename__ = "pantriesingredients"


    pantry_ingredient_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    pantry_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("pantries.pantry_id")
    )
    ingredient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("ingredients.ingredient_id")
    )
    count: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    pantry: Mapped["Pantry"] = relationship(back_populates="ingredients")
    ingredient: Mapped["Ingredient"] = relationship(back_populates="pantries")

    def to_dict(self) -> dict:
        return {
            "pantry_ingredient_id": self.pantry_ingredient_id,
            "pantry_id": self.pantry_id,
            "ingredient_id": self.ingredient_id,
            "count": self.count,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "pantry_ingredient_id": self.pantry_ingredient_id,
            "pantry_id": self.pantry_id,
            "ingredient_id": self.ingredient_id,
            "count": self.count,
            "created_at": self.created_at,

            "pantry": self.pantry.to_dict(),
            "ingredient": self.ingredient.to_dict()
        }

class Recipe(db.Model):
    __tablename__ = "recipes"


    recipe_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    recipe_name: Mapped[str] = mapped_column(String(25), nullable=False)
    recipe_img: Mapped[str] = mapped_column(String(50))
    num_steps: Mapped[int] = mapped_column(Integer, nullable=False)
    is_public: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="recipes")
    ingredients: Mapped[List["RecipeIngredient"]] = relationship(back_populates="recipe")
    steps: Mapped[List["RecipeStep"]] = relationship(back_populates="recipe")
    ratings: Mapped[List["Rating"]] = relationship(back_populates="recipe")
    comments: Mapped[List["Comment"]] = relationship(back_populates="recipe")
    saved_by_users: Mapped[List["UserSavedRecipe"]] = relationship(back_populates="recipe")

    def to_dict(self) -> dict:
        return {
            "recipe_id": self.recipe_id,
            "user_id": self.user_id,
            "recipe_name": self.recipe_name,
            "recipe_img": self.recipe_img,
            "num_steps": self.num_steps,
            "is_public": self.is_public,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "recipe_id": self.recipe_id,
            "user_id": self.user_id,
            "recipe_name": self.recipe_name,
            "recipe_img": self.recipe_img,
            "num_steps": self.num_steps,
            "is_public": self.is_public,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "ingredients": [row.to_dict() for row in self.ingredients],
            "steps": [row.to_dict() for row in self.steps],
            "ratings": [row.to_dict() for row in self.ratings],
            "comments": [row.to_dict() for row in self.comments],
            "saved_by_users": [row.to_dict() for row in self.saved_by_users]
        }



class RecipeIngredient(db.Model):
    __tablename__ = "recipesingredients"

    recipe_ingredient_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    recipe_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("recipes.recipe_id")
    )
    ingredient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("ingredients.ingredient_id")
    )
    count: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    recipe: Mapped["Recipe"] = relationship(back_populates="ingredients")
    ingredient: Mapped["Ingredient"] = relationship(back_populates="recipes")

    def to_dict(self) -> dict:
        return {
            "recipe_ingredient_id": self.recipe_ingredient_id,
            "recipe_id": self.recipe_id,
            "ingredient_id": self.ingredient_id,
            "count": self.count,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "recipe_ingredient_id": self.recipe_ingredient_id,
            "recipe_id": self.recipe_id,
            "ingredient_id": self.ingredient_id,
            "count": self.count,
            "created_at": self.created_at,

            "recipe": self.recipe.to_dict(),
            "ingredient": self.ingredient.to_dict()
        }


class Rating(db.Model):
    __tablename__ = "ratings"


    rating_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    recipe_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("recipes.recipe_id")
    )
    rating_value: Mapped[int] = mapped_column(Integer, nullable=False)
    last_updated: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="ratings")
    recipe: Mapped["Recipe"] = relationship(back_populates="ratings")

    def to_dict(self) -> dict:
        return {
            "rating_id": self.rating_id,
            "user_id": self.user_id,
            "recipe_id": self.recipe_id,
            "rating_value": self.rating_value,
            "last_updated": self.last_updated,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "rating_id": self.rating_id,
            "user_id": self.user_id,
            "recipe_id": self.recipe_id,
            "rating_value": self.rating_value,
            "last_updated": self.last_updated,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "recipe": self.recipe.to_dict()
        }


class Comment(db.Model):
    __tablename__ = "comments"


    comment_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    recipe_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("recipes.recipe_id")
    )
    comment_text: Mapped[str] = mapped_column(Text, nullable=False)
    last_edited_at: Mapped[Optional[datetime]]
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="comments")
    recipe: Mapped["Recipe"] = relationship(back_populates="comments")
    edits: Mapped[List["CommentEdit"]] = relationship(back_populates="comment")

    def to_dict(self) -> dict:
        return {
            "comment_id": self.comment_id,
            "user_id": self.user_id,
            "recipe_id": self.recipe_id,
            "comment_text": self.comment_text,
            "last_edited_at": self.last_edited_at,
            "created_at": self.created_at
        }
    
    def full_dict(self) -> dict:
        return {
            "comment_id": self.comment_id,
            "user_id": self.user_id,
            "recipe_id": self.recipe_id,
            "comment_text": self.comment_text,
            "last_edited_at": self.last_edited_at,
            "created_at": self.created_at,

            "user": self.user.to_dict(),
            "recipe": self.recipe.to_dict(),
            "edits": [row.to_dict() for row in self.edits]
        }


class CommentEdit(db.Model):
    __tablename__ = "commentedits"


    comment_edit_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    comment_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("comments.comment_id")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.user_id")
    )
    edited_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    comment: Mapped["Comment"] = relationship(back_populates="edits")
    user: Mapped["User"] = relationship(back_populates="comment_edits")

    def to_dict(self) -> dict:
        return {
            "comment_edit_id": self.comment_edit_id,
            "comment_id": self.comment_id,
            "user_id": self.user_id,
            "edited_at": self.edited_at,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "comment_edit_id": self.comment_edit_id,
            "comment_id": self.comment_id,
            "user_id": self.user_id,
            "edited_at": self.edited_at,
            "created_at": self.created_at,

            "comment": self.comment.to_dict(),
            "user": self.user.to_dict()
        }

class RecipeStep(db.Model):
    __tablename__ = "recipesteps"


    step_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        server_default=text("gen_random_uuid()")
    )
    recipe_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("recipes.recipe_id")
    )
    step_desc: Mapped[str] = mapped_column(Text, nullable=False)
    step_num: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    has_timer: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    timer_mins: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    recipe: Mapped["Recipe"] = relationship(back_populates="steps")

    def to_dict(self) -> dict:
        return {
            "step_id": self.step_id,
            "recipe_id": self.recipe_id,
            "step_desc": self.step_desc,
            "has_timer": self.has_timer,
            "timer_mins": self.timer_mins,
            "created_at": self.created_at
        }
    def full_dict(self) -> dict:
        return {
            "step_id": self.step_id,
            "recipe_id": self.recipe_id,
            "step_desc": self.step_desc,
            "has_timer": self.has_timer,
            "timer_mins": self.timer_mins,
            "created_at": self.created_at,

            "recipe": self.recipe.to_dict()
        }
    