# Satsskogen — koncept och testplan

**Mål (en sak):** eleven ska kunna peka ut satsdelarna predikat, subjekt, objekt och adverbial
i en mening. Inget annat.

**Målgrupp:** svenska åk 7–9 (13–15 år). Katalogen har gott om appar för FK–2 och flera för
4–6, men satsdelar – ett av de mest förhörda momenten i svensk grammatik – fanns inte alls.

**Kärnmekanik (touch först):** en mening visas som ordbrickor. Frågan står överst med satsdelens
namn i en färgad etikett ("Tryck på predikatet") och en skriven ledtråd. Eleven trycker på det
ord som är rätt satsdel. Ordet blir grönt, en rad visar "Predikat: stannade" och en förklaring
skrivs och läses upp. Fel ord blir rött och skakar; efter två försök pulserar rätt ord.
Stjärna bara när svaret sitter på första försöket. Ingen klocka, inga liv.

**5-minuterssession:** fyra nivåer × sex meningar = 24 uppgifter. En nivå tar 2–3 minuter;
en hel runda 8–10 minuter och går att avbryta mellan nivåerna.

**Belöning barnet kan berätta om:** "Jag hittade alla 24 satsdelar" och stjärnraden på
slutskärmen. Ingen poäng som kan försvinna.

**Vad eleven lär:** att skilja predikat (verb), subjekt (den som gör), objekt (det som får något
gjort) och adverbial (när/var/hur) – och att förklaringen alltid namnger ordet i meningen.

**Lgr22:** SV.7-9.1.6 – "Språkliga strukturer och normer. Stavning, meningsbyggnad,
styckeindelning och olika typer av textbindning. Ordklasser och satsdelar."
(Skolverket, centralt innehåll Svenska åk 7–9.)

**Varför det funkar på iPad:** bara tryck, inga drag; ordbrickorna är 56–76 px höga och
20–40 px stora i texten; allt ryms på en skärm i liggande och stående; en enda mekanik som
upprepas; ljudet kan stängas av och allt som sägs står också skrivet.

## Testplan (mätbara krav)

1. **Spelbart med bara fingret:** hela rundan 4 nivåer spelas med `Input.dispatchTouchEvent`
   (touchStart/touchEnd), inte mus. Krav: 24/24 uppgifter går att svara på och alla fyra
   nivåerna nås.
2. **Allt ryms:** `scrollHeight − innerHeight = 0` och `scrollWidth − innerWidth = 0`
   i 1024×768, 768×1024, 390×844 och 1440×900 efter att startskärmen stängts.
3. **Svensk text i elevens nivå:** meningarna är vardagliga och korta; frågan är en rad;
   förklaringen en rad; ingen engelska, inga förkortningar.
4. **Återkoppling + nytt försök:** rätt svar ger grönt ord, rad och uppläsning; fel svar ger
   röd bricka och ledtråd, kostar ingen stjärna, och efter två försök pulserar rätt ord.
5. **Ingen inloggning, reklam eller länkar ut:** `check_app` 15/15.
6. **Korrekt fakta:** varje mening har handskriven satsdel; var och en kontrolleras av
   `node verify.cjs` (ord följer meningen, ett enda rätt ord, funktionsord aldrig rätt,
   förklaringen namnger ordet, uppläsningen är meningen + frågan) samt rösttäckning 1:1.
7. **Ljud:** varje mening som sägs finns som mp3 (sv-SE-Sofie); `speechSynthesis` bara reserv.

## Kritisk granskning innan bygget (go/no-go)

- **Skulle en elev frivilligt spela 5 minuter?** Ja, om meningsurvalet känns rimligt och inte
  som ett prov. Risken är att grammatik känns torrt; motmedlet är korta, konkreta meningar och
  att appen aldrig straffar. GO.
- **Träffar det ett verkligt kunskapskrav?** Ja – "Ordklasser och satsdelar" står ordagrant i
  SV.7-9.1.6 och satsdelar förhörs i nationella provens språkliga del. GO.
- **Teknisk risk?** Låg: statisk HTML/CSS/JS, inga bilder, inget canvas, ingen fysik. Den enda
  verkliga risken är tvetydiga meningar, och den hanteras genom att varje satsdel är ett enda
  ord och bara ett ord kan vara rätt. GO.

## Ändringar efter test

- Första speltestet visade att fel bricka blev `disabled`, så ett andra tryck på samma ord
  gav ingen återkoppling alls och puls-hjälpen kom aldrig. Rättat: fel bricka går att trycka på
  igen och varje försök räknas.
- Förklaringen skrev "Predikat är …" i stället för "Predikatet är …". Rättat i generate.py,
  verify.cjs kontrollerar nu bestämd form.