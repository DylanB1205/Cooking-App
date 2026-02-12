from os import getcwd
from os.path import join
from pandas import DataFrame, read_csv

from extensions import db
from models import Ingredient

def SeedData():
    response = SeedIngredients()
    if response != 200:
        print("SEED INGREDIENTS FAILED")

def SeedIngredients() -> int:
    ingredients_path = join(getcwd(), "data", "ingredients.csv")
    ingredients_df = read_csv(filepath_or_buffer=ingredients_path, header=True)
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