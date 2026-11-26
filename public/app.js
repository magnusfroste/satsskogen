/* Satsskogen — satsdelar i svenska åk 7–9.
   En mekanik: läs meningen, tryck på det ord som är rätt satsdel.
   Ingen tid, inga liv; fel svar kostar ingen stjärna och ger en förklaring. */
(function () {
  'use strict';
  var S = { ljud: true, niva: 1, index: 0, stjarnor: 0, totala: 0, forsok: 0, last: false, rader: [] };
  window.__ss = S;

  var $ = function (s) { return document.querySelector(s); };
  var BANK = window.__BANK;
  var el = {
    start: $('#startskarm'), spel: $('#spel'), fraga: $('#fraga'),
    satsdelNamn: $('#satsdelNamn'), fragaText: $('#fragaText'), tipsText: $('#tipsText'),
    ordRad: $('#ordRad'), svarRad: $('#svarRad'), aterkoppling: $('#aterkoppling'),
    visning: $('#visning'), nivaText: $('#nivaText'), stjarnText: $('#stjarnText'),
    prickar: $('#prickar'), klart: $('#klart'), klartTitel: $('#klartTitel'),
    klartText: $('#klartText'), klartStjarnor: $('#klartStjarnor'),
    klartKnapp: $('#klartKnapp'), klartIgen: $('#klartIgen'),
    ljud: $('#ljud'), framsteg: $('#framsteg'), kotten: $('#kotten')
  };

  /* ---------- ljud ---------- */
  var ljudCtx = null;
  function blipp(freq, slag, tid, volym) {
    if (!S.ljud) return;
    try {
      if (!ljudCtx) ljudCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = ljudCtx.createOscillator(), g = ljudCtx.createGain();
      o.type = slag || 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ljudCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(volym || 0.13, ljudCtx.currentTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, ljudCtx.currentTime + (tid || 0.2));
      o.connect(g); g.connect(ljudCtx.destination);
      o.start(); o.stop(ljudCtx.currentTime + (tid || 0.2) + 0.03);
    } catch (e) {}
  }
  function tal(text) {
    if (!S.ljud) return;
    try { if (typeof window.__rost === 'function' && window.__rost(text)) return; } catch (e) {}
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'sv-SE'; u.rate = 0.97; u.pitch = 1.02;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  window.addEventListener('pointerdown', function enGang() {
    try { if (ljudCtx && ljudCtx.state === 'suspended') ljudCtx.resume(); } catch (e) {}
    window.removeEventListener('pointerdown', enGang);
  });

  /* ---------- Kotten ---------- */
  function kottenSvg(slag) {
    var kunskap = {
      glad: { ov: 0, mun: 'le' }, funderar: { ov: 1, mun: 'krok' },
      firar: { ov: -1, mun: 'gap' }, nyfiken: { ov: -1, mun: 'o' },
      imponerad: { ov: 0, mun: 'le' }
    };
    var t = kunskap[slag] || kunskap.glad;
    var spridd = t.ov === 1 ? 4 : 0, mun = t.mun;
    return '' +
      '<ellipse cx="60" cy="86" rx="38" ry="42" fill="#8C5A34"/>' +
      '<path d="M26 96 q34 -14 68 0" stroke="#6E4225" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 78 q30 -13 60 0" stroke="#6E4225" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M36 62 q24 -11 48 0" stroke="#6E4225" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 122 q16 -7 32 0" stroke="#6E4225" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      (slag === 'imponerad' ? '<path d="M60 34 l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2z" fill="#E9B23C"/>' : '') +
      '<circle cx="46" cy="66" r="13" fill="#FFFDF7" stroke="#3A2718" stroke-width="3"/>' +
      '<circle cx="76" cy="66" r="13" fill="#FFFDF7" stroke="#3A2718" stroke-width="3"/>' +
      '<circle cx="' + (46 + (slag === 'nyfiken' ? 4 : 0)) + '" cy="' + (66 + (t.ov === 1 ? 3 : 0)) + '" r="6" fill="#222"/>' +
      '<circle cx="' + (76 + (slag === 'nyfiken' ? 4 : 0)) + '" cy="' + (66 + (t.ov === 1 ? 3 : 0)) + '" r="6" fill="#222"/>' +
      '<path d="M33 ' + (52 - spridd) + ' q13 -7 25 ' + (t.ov > 0 ? 5 : (t.ov < 0 ? -4 : 0)) + '" stroke="#3A2718" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M89 ' + (52 - spridd) + ' q-13 -7 -25 ' + (t.ov > 0 ? 5 : (t.ov < 0 ? -4 : 0)) + '" stroke="#3A2718" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      (mun === 'le' ? '<path d="M46 86 q14 14 28 0" stroke="#3A2718" stroke-width="4.5" fill="none" stroke-linecap="round"/>' : '') +
      (mun === 'o' ? '<ellipse cx="60" cy="88" rx="7" ry="9" fill="#3A2718"/>' : '') +
      (mun === 'krok' ? '<path d="M47 90 q8 -7 16 1 q5 5 11 -2" stroke="#3A2718" stroke-width="4.5" fill="none" stroke-linecap="round"/>' : '') +
      (mun === 'gap' ? '<path d="M44 82 q16 24 32 0 z" fill="#3A2718"/>' : '');
  }
  function sattKotten(slag) { el.kotten.innerHTML = kottenSvg(slag); }

  /* ---------- spel ---------- */
  function dt() { return S.rader[S.index] || null; }

  function visaPrickar() {
    var n = S.rader.length, i, d;
    el.prickar.innerHTML = '';
    for (i = 0; i < n; i++) {
      d = document.createElement('span');
      d.className = 'prick' + (i < S.index ? ' klar' : '') + (i === S.index ? ' nu' : '');
      el.prickar.appendChild(d);
    }
    el.framsteg.style.width = Math.round((S.index / n) * 100) + '%';
  }

  function intro(n) {
    if (n === 1) return 'Nivå 1. Hitta predikatet. Det är verbet som berättar vad någon gör.';
    if (n === 2) return 'Nivå 2. Hitta subjektet. Det är den eller det som gör något i satsen.';
    if (n === 3) return 'Nivå 3. Hitta objektet. Det är det som någon gör något med.';
    return 'Nivå 4. Hitta adverbialet. Det säger när, var eller hur.';
  }

  function visaFraga() {
    var t = dt();
    S.forsok = 0; S.last = false;
    el.svarRad.innerHTML = '';
    el.aterkoppling.textContent = '';
    el.aterkoppling.className = '';
    el.visning.textContent = '';
    el.satsdelNamn.textContent = t.visa.split(':')[0];
    el.satsdelNamn.className = 'satsdel ' + t.satsdel;
    el.fragaText.textContent = t.fraga;
    el.tipsText.textContent = t.tips;
    el.nivaText.textContent = 'Nivå ' + S.niva;
    el.stjarnText.textContent = S.stjarnor;
    sattKotten('nyfiken');

    el.ordRad.innerHTML = '';
    t.ord.forEach(function (ord, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ord';
      b.textContent = ord;
      b.dataset.i = String(i);
      b.setAttribute('aria-label', 'ord ' + ord);
      b.addEventListener('click', function () { valj(i, b); });
      el.ordRad.appendChild(b);
    });
    visaPrickar();
    tal(t.sager);
    if (window.skolappar && window.skolappar.event) window.skolappar.event('round_start');
  }

  function valj(i, b) {
    if (S.last) return;
    var t = dt();
    if (i === t.ratt) { ratt(t, b); return; }

    S.forsok++;
    b.classList.add('fel');
    blipp(230, 'sine', 0.18, 0.1);
    if (navigator.vibrate) { try { navigator.vibrate(35); } catch (e) {} }
    if (window.skolappar && window.skolappar.event) window.skolappar.event('hint');
    if (S.forsok >= 2) {
      el.aterkoppling.textContent = 'Titta på ordet som lyser.';
      pulsaRatt(t);
      tal('Titta på ordet som lyser.');
    } else {
      el.aterkoppling.textContent = 'Nästan. ' + t.tips;
      tal('Nästan. ' + t.tips);
    }
    el.aterkoppling.className = 'fel';
    sattKotten('funderar');
  }

  function pulsaRatt(t) {
    Array.prototype.forEach.call(el.ordRad.children, function (k) {
      if (Number(k.dataset.i) === t.ratt) { k.classList.add('puls'); k.classList.remove('slocknad'); }
    });
  }

  function ratt(t, b) {
    S.last = true;
    Array.prototype.forEach.call(el.ordRad.children, function (k) {
      k.disabled = true;
      if (Number(k.dataset.i) === t.ratt) { k.classList.add('ratt'); k.classList.remove('fel'); }
      else k.classList.add('slocknad');
      k.classList.remove('puls');
    });
    if (b) b.classList.remove('fel');
    var chip = document.createElement('span');
    chip.className = 'svarschip';
    chip.textContent = t.visa;
    el.svarRad.innerHTML = '';
    el.svarRad.appendChild(chip);
    if (S.forsok === 0) { S.stjarnor++; S.totala++; }
    el.stjarnText.textContent = S.stjarnor;
    el.aterkoppling.textContent = t.forklaring;
    el.aterkoppling.className = 'ratt';
    sattKotten(S.forsok === 0 ? 'glad' : 'imponerad');
    blipp(660, 'triangle', 0.16); setTimeout(function () { blipp(880, 'triangle', 0.22); }, 120);
    tal('Rätt! ' + t.forklaring);
    if (window.skolappar && window.skolappar.event) window.skolappar.event('round_done', 100);
    setTimeout(nasta, S.forsok === 0 ? 1900 : 2600);
  }

  function nasta() {
    S.index++;
    if (S.index >= S.rader.length) { klart(); return; }
    visaFraga();
  }

  function klart() {
    var n = S.rader.length, antal = S.stjarnor;
    el.klartStjarnor.textContent = antal > 0 ? new Array(antal + 1).join('⭐') : '–';
    el.klartTitel.textContent = 'Nivå ' + S.niva + ' klar!';
    el.klartText.textContent = antal + ' av ' + n + ' stjärnor. ' +
      (S.niva < 4 ? 'Nästa nivå väntar.' : 'Du har klarat alla fyra nivåerna – ' + S.totala + ' stjärnor.');
    el.klartKnapp.textContent = S.niva < 4 ? 'Nästa nivå' : 'Spela igen';
    el.klart.hidden = false;
    sattKotten(antal >= 5 ? 'imponerad' : 'firar');
    blipp(523, 'triangle', 0.18); setTimeout(function () { blipp(784, 'triangle', 0.3); }, 150);
    tal(S.niva < 4 ? 'Nivå ' + S.niva + ' klar. Du fick ' + antal + (antal === 1 ? ' stjärna.' : ' stjärnor.')
                   : 'Alla fyra nivåerna är klara!');
    if (window.skolappar && window.skolappar.event) window.skolappar.event('level', S.niva);
  }

  function blanda(arr) {
    var b = arr.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }

  function startaNiva(n) {
    S.niva = n; S.index = 0; S.stjarnor = 0;
    S.rader = blanda(BANK['niva' + n]);
    el.klart.hidden = true;
    el.spel.hidden = false;
    el.start.hidden = true;
    if (window.skolappar && window.skolappar.event) window.skolappar.event('level', n);
    visaFraga();
    tal(intro(n));
  }

  /* ---------- speltest-hake ---------- */
  window.__ssStarta = startaNiva;
  window.__ssValj = function (i) {
    var b = null;
    Array.prototype.forEach.call(el.ordRad.children, function (k) { if (Number(k.dataset.i) === i) b = k; });
    if (b && !b.disabled) { b.click(); return true; }
    return false;
  };
  window.__ssRatt = function () { var t = dt(); return t ? t.ratt : null; };

  /* ---------- start ---------- */
  $('#kottenStart').innerHTML = kottenSvg('nyfiken');
  $('#play').addEventListener('click', function () { startaNiva(1); });
  el.klartKnapp.addEventListener('click', function () {
    if (S.niva < 4) startaNiva(S.niva + 1); else startaNiva(1);
  });
  el.klartIgen.addEventListener('click', function () { startaNiva(S.niva); });
  el.ljud.addEventListener('click', function () {
    S.ljud = !S.ljud;
    el.ljud.textContent = S.ljud ? '🔊' : '🔇';
    el.ljud.setAttribute('aria-pressed', String(S.ljud));
    el.ljud.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Slå på ljudet');
    if (!S.ljud) {
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      if (typeof window.__rostStopp === 'function') window.__rostStopp();
      if (window.skolappar && window.skolappar.event) window.skolappar.event('sound_off');
    }
    blipp(600, 'triangle', 0.12);
  });
  document.addEventListener('keydown', function (ev) {
    if (el.start.hidden === false || !el.klart.hidden) return;
    var n = parseInt(ev.key, 10);
    if (n >= 1 && n <= 9) {
      var b = el.ordRad.children[n - 1];
      if (b && !b.disabled) b.click();
    }
  });
})();