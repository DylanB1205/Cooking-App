from pandas import DataFrame, read_csv
from os.path import join
from os import getcwd

def convert(table_name:str):
    data_path = join(getcwd(), f"{table_name}.csv")
    df = read_csv(filepath_or_buffer=data_path)
    headers = df.columns.to_list()
    with open (file=f"{table_name}_sql.txt", mode="w") as sql:
        sql.write(f"INSERT INTO {table_name} (\n")
        for i in range(len(headers)):
            if (i != len(headers)):
                sql.write(f"\t{headers[i]},\n")
            else:
                sql.write(f"\t{headers[i]};\n")
        sql.write(f") VALUES\n")
        for row in df.itertuples(index=False):
            entry = "("
            for i in range(len(row)):
                entry += f"{row[i]}"
                if i < len(row):
                    entry += ","
            entry += "),"
            sql.write(f"{entry}\n")

def main():
    convert("users_with_hashes")

if __name__ == "__main__":
    main()