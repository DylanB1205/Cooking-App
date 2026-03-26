from pandas import DataFrame, read_csv
from os.path import join
from os import getcwd

def convert():
    data_path = join(getcwd(), f"silly.csv")
    df = read_csv(filepath_or_buffer=data_path)
    headers = df.columns.to_list()
    for row in df.itertuples():
        old_ing_name = row[2]
        ing_name_parts = old_ing_name.split("_")
        new_ing_name = ""
        for word in ing_name_parts:
            new_ing_name = new_ing_name + word.capitalize() + " "
        df.at[row.Index, "ingredient_name"] = new_ing_name.strip()
    
    df.to_csv(path_or_buf="silly_formatted.csv",index=False)
            


def main():
    convert()

if __name__ == "__main__":
    main()