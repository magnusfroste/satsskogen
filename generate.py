#!/usr/bin/env python3
"""Bygger uppgifterna till Satsskogen och skriver public/data.js + stemmer.json.

Varje mening är handskriven med sin satsdel utpekad. verify.cjs kontrollerar
oberoende att orden stämmer med meningen, att det bara finns ett rätt ord och
att varje mening har en förklaring som namnger just det ordet.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")

# (mening, index för rätt ord, satsdel, förklaringens bisats)
PREDIKAT = [
    ("Flickan läser en bok", 1, "predikat", "verbet som talar om vad flickan gör"),
    ("Hunden sover på mattan", 1, "predikat", "verbet som talar om vad hunden gör"),
    ("Vi cyklade till sjön", 1, "predikat", "verbet som talar om vad vi gjorde"),
    ("Mamma bakar kanelbullar", 1, "predikat", "verbet som talar om vad mamma gör"),
    ("Tåget stannade vid stationen", 1, "predikat", "verbet som talar om vad tåget gjorde"),
    ("Fåglarna flyger över taken", 1, "predikat", "verbet som talar om vad fåglarna gör"),
]
SUBJEKT = [
    ("Båten låg vid bryggan", 0, "subjekt", "det som låg vid bryggan"),
    ("Grannen klippte häcken", 0, "subjekt", "den som klippte häcken"),
    ("Regnet träffade fönstret", 0, "subjekt", "det som träffade fönstret"),
    ("Lärarna samlades i salen", 0, "subjekt", "de som samlades i salen"),
    ("Katten jagar en mus", 0, "subjekt", "den som jagar en mus"),
    ("Vinden drog genom skogen", 0, "subjekt", "det som drog genom skogen"),
]
OBJEKT = [
    ("Pojken kastade bollen", 2, "objekt", "det som pojken kastade"),
    ("Vi köpte glass", 2, "objekt", "det som vi köpte"),
    ("Hon skrev brevet", 2, "objekt", "det som hon skrev"),
    ("Läraren rättade proven", 2, "objekt", "det som läraren rättade"),
    ("Jag målade staketet", 2, "objekt", "det som jag målade"),
    ("Farmor vattnade blommorna", 2, "objekt", "det som farmor vattnade"),
]
ADVERBIAL = [
    ("Igår regnade det", 0, "adverbial", "det säger när det regnade"),
    ("Vi cyklade hem", 2, "adverbial", "det säger vart vi cyklade"),
    ("Hon sjunger vackert", 2, "adverbial", "det säger hur hon sjunger"),
    ("Pojken sprang snabbt", 2, "adverbial", "det säger hur pojken sprang"),
    ("Vi möts imorgon", 2, "adverbial", "det säger när vi möts"),
    ("Boken ligger där", 2, "adverbial", "det säger var boken ligger"),
]

NIVAER = [
    (1, "predikat", PREDIKAT),
    (2, "subjekt", SUBJEKT),
    (3, "objekt", OBJEKT),
    (4, "adverbial", ADVERBIAL),
]

FRAGA = {
    "predikat": "Tryck på predikatet.",
    "subjekt": "Tryck på subjektet.",
    "objekt": "Tryck på objektet.",
    "adverbial": "Tryck på adverbialet.",
}
TIPS = {
    "predikat": "Predikatet är verbet – det berättar vad någon gör.",
    "subjekt": "Subjektet är den eller det som gör något i satsen.",
    "objekt": "Objektet är det som någon gör något med.",
    "adverbial": "Adverbialet säger när, var eller hur.",
}
NAMN = {
    "predikat": "Predikat",
    "subjekt": "Subjekt",
    "objekt": "Objekt",
    "adverbial": "Adverbial",
}
BEST = {
    "predikat": "Predikatet",
    "subjekt": "Subjektet",
    "objekt": "Objektet",
    "adverbial": "Adverbialet",
}

bank = {}
for niva, satsdel, lista in NIVAER:
    rader = []
    for nr, (mening, ratt, _, gloss) in enumerate(lista, 1):
        ord = mening.split(" ")
        assert 0 <= ratt < len(ord), mening
        assert ord.count(ord[ratt]) == 1, (mening, "dubbelt ord")
        svar = ord[ratt]
        rader.append({
            "niva": niva,
            "nr": nr,
            "mening": mening,
            "ord": ord,
            "ratt": ratt,
            "satsdel": satsdel,
            "svar": svar,
            "fraga": FRAGA[satsdel],
            "tips": TIPS[satsdel],
            "forklaring": "%s är ”%s” – %s." % (BEST[satsdel], svar, gloss),
            "sager": "%s. %s" % (mening, FRAGA[satsdel]),
            "visa": "%s: %s" % (NAMN[satsdel], svar),
        })
    bank["niva%d" % niva] = rader

with open(os.path.join(PUB, "data.js"), "w", encoding="utf-8") as f:
    f.write("/* Satsskogen – uppgifterna. Genererad av generate.py, kontrolleras av verify.cjs. */\n")
    f.write("window.__BANK = " + json.dumps(bank, ensure_ascii=False, indent=1) + ";\n")

INTRO = {
    1: "Nivå 1. Hitta predikatet. Det är verbet som berättar vad någon gör.",
    2: "Nivå 2. Hitta subjektet. Det är den eller det som gör något i satsen.",
    3: "Nivå 3. Hitta objektet. Det är det som någon gör något med.",
    4: "Nivå 4. Hitta adverbialet. Det säger när, var eller hur.",
}
rader = [INTRO[1], INTRO[2], INTRO[3], INTRO[4],
         "Tryck på predikatet.", "Tryck på subjektet.",
         "Tryck på objektet.", "Tryck på adverbialet.",
         "Rätt!", "Titta på ordet som lyser.",
         "Nästan. Läs tipset och försök igen.",
         "Nästan. Prova ett annat ord."]
for lista in bank.values():
    for t in lista:
        rader.append(t["sager"])
        rader.append(t["forklaring"])
for n in (1, 2, 3, 4):
    for k in range(0, 7):
        rader.append("Nivå %d klar. Du fick 1 stjärna." % n if k == 1
                     else "Nivå %d klar. Du fick %d stjärnor." % (n, k))
rader.append("Alla fyra nivåerna är klara!")

uniq = list(dict.fromkeys(rader))
with open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8") as f:
    json.dump(uniq, f, ensure_ascii=False, indent=1)
print("uppgifter:", sum(len(v) for v in bank.values()), "röstrader:", len(uniq))