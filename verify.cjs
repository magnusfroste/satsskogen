#!/usr/bin/env node
/* Oberoende kontroll av Satsskogen: meningen, det utpekade ordet och röstfilerna.
   Läser public/data.js som text och räknar om allt själv – litar inte på generate.py. */
const fs = require('fs');
const path = require('path');

const PUB = path.join(__dirname, 'public');
global.window = {};
eval(fs.readFileSync(path.join(PUB, 'data.js'), 'utf8'));
const BANK = global.window.__BANK;

let fel = 0;
const f = (m) => { console.log('FEL:', m); fel++; };

const NAMN = { predikat: 'Predikat', subjekt: 'Subjekt', objekt: 'Objekt', adverbial: 'Adverbial' };
const BEST = { predikat: 'Predikatet', subjekt: 'Subjektet', objekt: 'Objektet', adverbial: 'Adverbialet' };
const FRAGA = {
  predikat: 'Tryck på predikatet.', subjekt: 'Tryck på subjektet.',
  objekt: 'Tryck på objektet.', adverbial: 'Tryck på adverbialet.'
};
const STOPP = new Set(['en', 'ett', 'på', 'vid', 'till', 'i', 'över', 'genom', 'med', 'som', 'och', 'det', 'vi']);

const sedda = new Set();
let antal = 0;
for (const niva of ['niva1', 'niva2', 'niva3', 'niva4']) {
  const lista = BANK[niva];
  if (!Array.isArray(lista) || lista.length !== 6) f(niva + ' ska ha 6 uppgifter');
  lista.forEach((t, i) => {
    antal++;
    const id = niva + '#' + (i + 1);
    if (t.niva !== Number(niva.slice(4))) f(id + ' nivånummer');
    if (sedda.has(t.mening)) f(id + ' mening upprepas: ' + t.mening);
    sedda.add(t.mening);

    // meningen och orden hör ihop exakt
    if (t.ord.join(' ') !== t.mening) f(id + ' ord != mening');
    if (t.ord.length < 3) f(id + ' för kort mening');
    if (!(t.ratt >= 0 && t.ratt < t.ord.length)) f(id + ' rätt index utanför');
    if (t.ord[t.ratt] !== t.svar) f(id + ' svar != ord[ratt]');
    if (t.ord.filter((o) => o === t.svar).length !== 1) f(id + ' rätt ord finns flera gånger');
    if (STOPP.has(t.svar.toLowerCase())) f(id + ' rätt ord är ett funktionsord: ' + t.svar);

    // satsdelen måste stämma med nivån och frågan
    const vantad = ['predikat', 'subjekt', 'objekt', 'adverbial'][Number(niva.slice(4)) - 1];
    if (t.satsdel !== vantad) f(id + ' satsdel ' + t.satsdel + ' i nivå för ' + vantad);
    if (t.fraga !== FRAGA[t.satsdel]) f(id + ' frågetext');
    if (!t.tips || t.tips.length < 20) f(id + ' tips saknas');

    // förklaringen ska namnge rätt ord och rätt satsdel
    if (!t.forklaring.includes('”' + t.svar + '”')) f(id + ' förklaringen namnger inte ordet');
    if (!t.forklaring.startsWith(BEST[t.satsdel] + ' är')) f(id + ' förklaringen börjar fel');
    if (!/[.!?]$/.test(t.forklaring)) f(id + ' förklaringen saknar punkt');
    if (t.visa !== NAMN[t.satsdel] + ': ' + t.svar) f(id + ' visa-raden');

    // uppläsningen ska vara meningen + frågan
    if (t.sager !== t.mening + '. ' + t.fraga) f(id + ' sager-raden');
    if ((t.sager.match(/\.\./g) || []).length) f(id + ' dubbel punkt i sager');
  });
}
if (antal !== 24) f('antal uppgifter ' + antal + ' != 24');

// rösttäckning: varje mening appen säger ska ha en mp3-fil
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));
const linesSrc = fs.readFileSync(path.join(PUB, 'ljud', 'lines.js'), 'utf8');
const ROST = JSON.parse(linesSrc.replace(/^window\.__ROST = /, '').replace(/;\s*$/, ''));
let mp3 = 0;
for (const text of stemmer) {
  const hash = ROST[text];
  if (!hash) { f('röst saknas: ' + text.slice(0, 60)); continue; }
  const fil = path.join(PUB, 'ljud', hash + '.mp3');
  if (!fs.existsSync(fil) || fs.statSync(fil).size < 400) f('mp3-fil saknas/tom: ' + hash);
  else mp3++;
}
for (const t of Object.values(BANK).flat()) {
  if (!stemmer.includes(t.sager)) f('sager saknas i stemmer.json: ' + t.sager);
  if (!stemmer.includes(t.forklaring)) f('förklaring saknas i stemmer.json: ' + t.forklaring);
}

console.log('uppgifter:', antal, 'röster:', mp3 + '/' + stemmer.length, 'fel:', fel);
process.exit(fel ? 1 : 0);