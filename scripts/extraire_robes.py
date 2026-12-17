import requests
import pandas as pd
import duckdb
races = {"Trotteur Francais":"Trotteur Français", "Selle Francais": "Selle Français", "Pur Sang":"Pur Sang", "Arabe":"Arabe", "Camargue":"Camargue", "Shetland":"Shetland", "Trait Comtois":"Comtois","Trait Breton":"Breton", "Trait Percheron":"Percheron","Cheval Fjord":"Fjord", "Poney Haflinger":"Haflinger","Vercors De Barraquand":"Vercors de Barraquand", "Cheval Autre Que Pur Sang":"AQPS", "Poney Francais De Selle":"Poney Français de Selle", "Anglo-Arabe":"Anglo-arabe (y.c. demi sang)", "*Anglo-Arabe*":"Anglo-arabe (y.c. demi sang)", "Anglo-Arabe De Complement":"Anglo-arabe (y.c. demi sang)", "*Anglo-Arabe Complement*":"Anglo-arabe (y.c. demi sang)", "Anglo-Arabe De Croisement":"Anglo-arabe (y.c. demi sang)", "Demi Sang Anglo-Arabe":"Anglo-arabe (y.c. demi sang)"} #dictionnaire ou on fait correspondre les noms des races dans l'api et dans le csv
lignes = []
for a,b in races.items():
    rep=requests.get("https://api-equides.org/v1/stats/repartition", params= {"dimension":"robe", "race":a,"annee_min":2008, "annee_max":2023,"limite":1000})
    data=rep.json()
    for x in data["donnees"]:
        dic={"race":b,"robe":x["valeur"],"nb":x["nombre"]}
        lignes.append(dic)
repToutes=requests.get("https://api-equides.org/v1/stats/repartition", params= {"dimension":"robe","annee_min":2008, "annee_max":2023,"limite":1000})
dataToutes=repToutes.json()
for x in dataToutes["donnees"]:
    dic={"race":"Toutes","robe":x["valeur"],"nb":x["nombre"]}
    lignes.append(dic)
familles = { # on fait un dictionnaire qui regroupe les robes en familles pour qu'on puisse les identifier à une robe de l'image svg.
    "Bai": "Bai", "Bai Clair": "Bai", "Bai Cerise": "Bai",
    "Bai Fonce": "Bai brun", "Noir Pangare": "Bai brun",
    "Alezan": "Alezan", "Alezan Brule": "Alezan",
    "Alezan Fonce": "Alezan", "Alezan Cuivre": "Alezan",
    "Alezan Crins Laves": "Alezan crins lavés",
    "Noir": "Noir",
    "Isabelle": "Isabelle",
    "Palomino": "Palomino",
    "Souris": "Souris",
    "Gris": "Gris", "Gris Clair": "Gris", "Gris Fonce": "Gris",
    "Gris Fer": "Gris", "Gris Truite": "Gris",
    "Gris Mouchete": "Gris", "Gris Tourterelle": "Gris",
    "Noir Pie": "Pie noir", "Noir Pangare Pie": "Pie noir",
    "Alezan Pie": "Pie alezan", "Alezan Brule Pie": "Pie alezan",
    "Bai Pie": "Pie bai",
}
df = pd.DataFrame(lignes)
df["famille"]=df["robe"].map(familles).fillna("Autres")
df= duckdb.sql("""
    SELECT race,famille, SUM(nb) as nb
    FROM df
    GROUP BY race,famille
    ORDER BY race, nb DESC
""").df()
print(df.groupby("race")["nb"].sum())
df.to_csv("data/robes.csv", index=False)