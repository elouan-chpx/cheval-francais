import pandas as pd
import duckdb
df = pd.read_csv("data/raw/naissances.csv", sep=";", encoding="utf-8-sig", dtype=str)
df["NB"] = df["NB"].astype(float).astype(int)
df["ANNEEDENAISSANCE"] = df["ANNEEDENAISSANCE"].astype(float).astype(int)
naissances = duckdb.sql("""
    SELECT ANNEEDENAISSANCE AS annee, CASE WHEN NUMDEPARTEMENTLIEUELEVAGE IN ('2A', '2B') THEN '20' ELSE NUMDEPARTEMENTLIEUELEVAGE END AS dep, CODERACEPRODUIT as race, TYPEEQUIDEPRODUIT as type, SUM(NB) as nb
    FROM df
    WHERE NUMDEPARTEMENTLIEUELEVAGE NOT IN
          ('971', '972', '973', '974', '98', '986', '988', '99')
    GROUP BY annee, dep, race, type
    ORDER BY annee, dep, race
""").df()

naissances.to_csv("data/naissances.csv", index = False)