import requests
import pandas as pd
import duckdb
import json
chevaux = {
    # mon écurie
    "Eden Rock de Savigny": "6ey9B9qvSU_HpR9ZvoBJIQ",
    "Dobra MF": "Y3YDIl9KSr6JaHZuI7bcuA",
    "Un Igor du Bois": "k6_QezcdQB__VKjhP24_uA",
    "Flicka du Jardin": "Ju5ikLwhQ2a3h4gtBqz49w",
    "Vagualam Rampanaise": "tYR1kc7rSzmY2QaJbAL2lg",
    "Alexandros": "OEMNfBlARDylZErI_Bqntw",
    "Canter des Claux": "8dPihDjHQY_VQFO1_xXtFw",
    "G du Charme Neosto": "B6K_Bst1Tlmeovxm1voakg",
    "Vite Dit Colicherie": "xtXjU5jTQP6JuO3y46pUlg",
    # chevaux célèbres/aléatoires
    "Jappeloup": "HGWcGUsJSi_xrKCh3xx7QQ",
    "Baloubet du Rouet": "mmf9lA0XRfCMf8oQQ4d_LA",
    "Galoubet A": "cIplDYydRJ63TjkiwzAIFw",
    "Quidam de Revel": "iOwG2ek_Q_KBWvVPlvFQ4w",
    "Diamant de Semilly": "f5nxDVJFT_SIM8Kg7Kk6lQ",
    "Rock'n Roll Semilly": "Q_TfZ8iLQ_GSNRoEx74Tlw",
    "Ourasi": "I4XuwHfHTFi7aY8U1XSQYw",
    "Trêve": "vds5Urg4QuSmnrpLEDNPSA",
}
arbres = {}
for a,id in chevaux.items():
    pedigrees = requests.get(f"https://api-equides.org/v1/equides/{id}/pedigree", params = {"generations":4})
    data = pedigrees.json()
    arbres[a]=data["arbre"]
with open("data/pedigrees.json", "w", encoding="utf-8") as f:
    json.dump(arbres, f, ensure_ascii=False, indent=2)