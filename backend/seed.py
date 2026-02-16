from os import getcwd
from os.path import join
from pandas import DataFrame, read_csv

from extensions import db, hash_password
from models import Ingredient, User

def SeedData():
    # response = SeedIngredients()
    # if response != 200:
    #     print("SEED INGREDIENTS FAILED")
    response = SeedUsers()
    if response != 200:
        print("USER SEEDING FAILED")


def SeedIngredients() -> int:
    ingredients_path = join(getcwd(), "data", "ingredients.csv")
    ingredients_df = read_csv(filepath_or_buffer=ingredients_path)
    for row in ingredients_df.itertuples(index=False):
        try:
            new_ingredient = Ingredient(
                ingredient_name=row[0],
                ingredient_img=row[1]
            )
            db.session.add(new_ingredient)
            db.session.commit()
        except Exception as e:
            print(e)
            db.session.rollback()
            return 506
    return 200

def SeedUsers() -> int:
    if not User.query.first():
        users_path = join(getcwd(), "data", "users.csv")
        users_df = read_csv(filepath_or_buffer=users_path)
        for row in users_df.itertuples(index=False):
            try:
                new_user = User(
                    user_name=row[0],
                    user_password=hash_password(row[1]),
                    user_type=row[2]
                )
                db.session.add(new_user)
                db.session.commit()
            except Exception as e:
                print(e)
                db.session.rollback()
                return 506
        return 200
    return 300