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
    store_name: Mapped[str] = mapped_column(String(25), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    store: Mapped["Store"] = relationship(back_populates="store_ingredients")
    ingredient: Mapped["Ingredient"] = relationship(back_populates="stores")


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
