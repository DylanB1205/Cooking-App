from os import getcwd
from os.path import join
from pandas import DataFrame, read_csv

from extensions import db, hash_password
from models import Ingredient, User, Store, Category

def SeedData():
    print("BEGIN DATA SEEDING")
    # response = SeedIngredients()
    # if response != 200:
    #     print("SEED INGREDIENTS FAILED")
    # response = SeedUsers()
    # if response != 200:
    #     print("USER SEEDING FAILED")
    # response = SeedStores()
    # if response != 200:
    #     print("STORE SEEDING FAILED")
    print("END DATA SEEDING")



def SeedIngredients() -> int:
    if not Ingredient.query.first():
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
    else:
        return 300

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
    else:
        return 300

def SeedStores() -> int:
    if not Store.query.first():
        stores_path = join(getcwd(), "data", "stores.csv")
        stores_df = read_csv(filepath_or_buffer=stores_path)
        for row in stores_df.itertuples(index=False):
            try:
                new_store = Store(
                    store_name=row[0],
                    user_id=row[1],
                    store_img=row[2]
                )
                db.session.add(new_store)
                db.session.commit()
            except Exception as e:
                print(e)
                db.session.rollback()
                return 506
        return 200
    else:
        return 300
    
# def SeedCategories():
#     if not Store.query.first():
#         categories_path = join(getcwd(), "data", "stores.csv")
#         stores_df = read_csv(filepath_or_buffer=categories_path)
#         for row in stores_df.itertuples(index=False):
#             try:
#                 new_category = Category(
#                     store_name=row[0],
#                     user_id=row[1],
#                     store_img=row[2]
#                 )
#                 db.session.add(new_store)
#                 db.session.commit()
#             except Exception as e:
#                 print(e)
#                 db.session.rollback()
#                 return 506
#         return 200
#     else:
#         return 300