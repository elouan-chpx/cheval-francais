import pandas as pd
import duckdb
df = pd.read_csv("data/raw/naissances.csv", sep=";", encoding="utf-8-sig", dtype=str)
df["NB"] = df["NB"].astype(float).astype(int)
df["ANNEEDENAISSANCE"] = df["ANNEEDENAISSANCE"].astype(float).astype(int)
duckdb.sql("SELECT MIN(ANNEEDENAISSANCE) FROM df").show()
duckdb.sql("SELECT MAX(ANNEEDENAISSANCE) FROM df").show()
duckdb.sql("SELECT DISTINCT NUMDEPARTEMENTLIEUELEVAGE FROM df ORDER BY NUMDEPARTEMENTLIEUELEVAGE ASC").show()
duckdb.sql("SELECT CODERACEPRODUIT, SUM(NB) FROM df GROUP BY CODERACEPRODUIT ORDER BY SUM(NB) DESC LIMIT 15").show()
duckdb.sql("""
    SELECT ANNEEDENAISSANCE AS annee,
           NUMDEPARTEMENTLIEUELEVAGE AS dep,
           CODERACEPRODUIT AS race,
           COUNT(*) AS nb_lignes,
           SUM(NB) AS total
    FROM df
    GROUP BY annee, dep, race
    HAVING COUNT(*) > 1
    ORDER BY nb_lignes DESC
""").show()
duckdb.sql("SELECT ANNEEDENAISSANCE, SUM(NB) FROM df GROUP BY ANNEEDENAISSANCE ORDER BY ANNEEDENAISSANCE DESC").show()