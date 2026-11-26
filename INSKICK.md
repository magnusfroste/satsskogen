# Inskick – Satsskogen

| Fält | Värde |
|---|---|
| Titel | Satsskogen – hitta predikat, subjekt, objekt och adverbial |
| Kort beskrivning | Läs meningen och tryck på rätt satsdel. Svenska åk 7–9. |
| URL | https://satsskogen.shipholm.dev (branded: https://satsskogen.skolappar.com efter godkännande) |
| Ämne | Språk |
| Årskurs | 7–9 |
| Typ | Spel |
| Enhet | Alla enheter |
| Lgr22 | SV.7-9.1.6 |
| Kortbild | `public/kort.png` (1200×900, spelmoment: "Tryck på objektet", meningen *Pojken kastade bollen*, grön bricka och raden "Objekt: bollen") |
| Källa | Skolverket, Lgr22 – centralt innehåll Svenska åk 7–9 |

## long_description

Satsskogen tränar satsdelarna predikat, subjekt, objekt och adverbial i svenska åk 7–9. Varje
uppgift är en kort mening som visas som ordbrickor. Frågan står överst – "Tryck på predikatet",
"Tryck på objektet" – och eleven trycker på det ord som är rätt satsdel.

Fyra nivåer med sex meningar var: nivå 1 predikatet (verbet), nivå 2 subjektet (den som gör
något), nivå 3 objektet (det som får något gjort med sig) och nivå 4 adverbialet (när, var eller
hur). Meningarna är valda så att satsdelen är ett enda ord och bara ett ord kan vara rätt.

Rätt svar blir grönt, meningen får en rad med satsdelen utskriven – "Objekt: bollen" – och en
förklaring skrivs och läses upp: "Objektet är 'bollen' – det som pojken kastade." Fel svar kostar
ingen stjärna: brickan blir röd, eleven får en ledtråd och provar igen, och efter två försök
pulserar rätt ord. Stjärnan ges när svaret sitter på första försöket.

Allt ryms på en skärm utan scroll, alla tryckytor är minst 44 px, och varje mening som sägs finns
också som färdig röstfil – appen fungerar med ljudet avstängt. Ingen inloggning, ingen reklam,
inga länkar ut och inga uppgifter om barn sparas.

## Testbevis

- `node verify.cjs`: 24 meningar, ord följer meningen, ett enda rätt ord per mening, inget
  funktionsord som svar, förklaringen namnger ordet, uppläsningen är mening + fråga, samt
  rösttäckning **89/89 mp3** – 0 fel.
- Hela spelet spelat med äkta touch (`Input.dispatchTouchEvent`) på driftsatt URL: nivå 1→4,
  **24/24 stjärnor**, 32 mp3-uppspelningar.
- Felvägen prövad: ett fel → ledtråd, två fel på samma ord → rätt bricka pulserar, stjärna 0.
- 0 px scroll i 1024×768, 768×1024, 390×844 och 1440×900.
- `check_app` 15/15, 0 varningar.