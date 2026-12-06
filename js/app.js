/* Luna Tarot — app logic (vanilla JS, no build step) */
(function () {
  'use strict';

  var DATA = window.LUNA_DATA;
  var ART = window.LUNA_ART;
  var I18N = window.LUNA_I18N;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- analytics ---------- */
  /* GA4 is optional: blocked tags, offline use or a missing gtag.js all drop events silently. */
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (e) {}
  }

  var state = {
    lang: 'en',
    pack: I18N.en,
    spread: 'ppa',
    cards: [],
    flipped: [false, false, false],
    busy: false,
    fortune: { zodiac: null, horoscope: null },
    money: { sign: null }
  };

  var activateTab = null;

  var SPREADS = {
    ppa: ['past', 'present', 'advice'],
    lma: ['love', 'money', 'action']
  };

  /* ---------- language ---------- */
  function detectLang() {
    var saved = null;
    try { saved = localStorage.getItem('luna_lang'); } catch (e) {}
    if (saved && I18N[saved]) return saved;
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var raw = String(list[i] || '').toLowerCase();
      var base = raw.split('-')[0];
      if (I18N[base]) {
        if (base === 'zh') {
          /* Traditional script for zh-TW/HK/MO, simplified map still shows 繁體 pack */
          return 'zh';
        }
        return base;
      }
    }
    return 'en';
  }

  function t(key) {
    var ui = state.pack.ui;
    return ui[key] === undefined ? (I18N.en.ui[key] || key) : ui[key];
  }

  function setLang(code, save) {
    if (!I18N[code]) code = 'en';
    state.lang = code;
    state.pack = I18N[code];
    if (save) { try { localStorage.setItem('luna_lang', code); } catch (e) {} }
    document.documentElement.lang = code === 'zh' ? 'zh-Hant' : code;
    document.title = state.pack.meta.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', state.pack.meta.desc);
    $('langCurrent').textContent = code.toUpperCase();
    applyStatic();
    applyProduct();
    renderSpreadChooser();
    renderDreamChips();
    renderDreamResults($('dreamSearch').value);
    renderFortunePickers();
    refreshFortune('zodiac');
    refreshFortune('horoscope');
    renderMoneyPicker();
    refreshMoney();
    applyMoneyDisclaimer();
    $('drawBtn').textContent = state.cards.length ? t('again') : t('ctaDraw');
    if (state.cards.length) renderSpread(true);
    if (state.cards.length && state.flipped.indexOf(true) > -1) updateResultText();
  }

  function applyStatic() {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-i18n');
      if (state.pack.ui[k] !== undefined) nodes[i].textContent = state.pack.ui[k];
      else if (k.indexOf('pos.') === 0) {
        var p = k.slice(4);
        nodes[i].textContent = t('pos' + p.charAt(0).toUpperCase() + p.slice(1));
      }
    }
    var phs = document.querySelectorAll('[data-i18n-ph]');
    for (var j = 0; j < phs.length; j++) {
      phs[j].setAttribute('placeholder', t(phs[j].getAttribute('data-i18n-ph')));
    }
    var pageTitle = document.querySelector('[data-i18n-title]');
    if (pageTitle) pageTitle.textContent = t('heroTitle') + ' — ' + state.pack.ui.brand;
    var dateEl = $('dateLine');
    try {
      dateEl.textContent = new Intl.DateTimeFormat(state.pack.ui.dateLocale, {
        weekday: 'long', month: 'long', day: 'numeric'
      }).format(new Date());
    } catch (e) { dateEl.textContent = ''; }
    $('langBtn').setAttribute('aria-label', t('langTitle'));
  }

  function buildLangSheet() {
    var wrap = $('langList');
    wrap.innerHTML = '';
    DATA.langs.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lang-item' + (l.code === state.lang ? ' active' : '');
      b.innerHTML = '<span class="flag">' + l.flag + '</span><span>' + l.label + '</span>';
      b.addEventListener('click', function () {
        setLang(l.code, true);
        closeSheet();
      });
      wrap.appendChild(b);
    });
  }

  function openSheet() {
    buildLangSheet();
    $('langSheet').classList.add('open');
    $('langSheet').setAttribute('aria-hidden', 'false');
  }
  function closeSheet() {
    $('langSheet').classList.remove('open');
    $('langSheet').setAttribute('aria-hidden', 'true');
  }

  /* ---------- tarot ---------- */
  function renderSpreadChooser() {
    var ppa = $('spreadPpa'), lma = $('spreadLma');
    ppa.textContent = t('spreadPpa');
    lma.textContent = t('spreadLma');
    ppa.classList.toggle('active', state.spread === 'ppa');
    lma.classList.toggle('active', state.spread === 'lma');
    $('spreadLabel').textContent = t('spreadLabel');
  }

  function renderDeck() {
    var deck = $('deck');
    deck.innerHTML = '';
    for (var i = 0; i < 7; i++) {
      var d = document.createElement('div');
      d.className = 'deck-card';
      d.style.setProperty('--i', i);
      d.innerHTML = ART.cardBack();
      deck.appendChild(d);
    }
    deck.classList.remove('shuffling');
  }

  function pickCards() {
    var pool = DATA.cards.map(function (c) { return c.id; });
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }

  function draw() {
    if (state.busy) return;
    state.busy = true;
    state.cards = pickCards();
    state.flipped = [false, false, false];
    track('tarot_draw', {
      spread: state.spread,
      language: state.lang,
      cards: state.cards.join('-')
    });
    $('resultSection').hidden = true;
    $('spreadHint').hidden = true;
    $('spreadArea').innerHTML = '';

    var deck = $('deck');
    deck.classList.remove('hidden');
    deck.classList.add('shuffling');
    $('drawBtn').disabled = true;
    $('drawBtn').textContent = t('shuffling');

    window.setTimeout(function () {
      deck.classList.add('hidden');
      deck.classList.remove('shuffling');
      renderSpread(false);
      $('drawBtn').disabled = false;
      $('drawBtn').textContent = t('again');
      $('spreadHint').hidden = false;
      var hintSpan = $('spreadHint').querySelector('span');
      if (hintSpan) hintSpan.textContent = t('tapHint');
      $('revealAllBtn').hidden = false;
      state.busy = false;
      updateHash();
    }, 820);
  }

  function renderSpread(keepFlip) {
    var area = $('spreadArea');
    var positions = SPREADS[state.spread];
    area.innerHTML = '';
    for (var i = 0; i < 3; i++) {
      var card = DATA.cards.filter(function (c) { return c.id === state.cards[i]; })[0];
      var text = state.pack.cards[card.id];
      var wrap = document.createElement('button');
      wrap.type = 'button';
      wrap.className = 'card' + ((keepFlip && state.flipped[i]) ? ' flipped' : '');
      wrap.setAttribute('aria-label', t('pos' + capitalize(positions[i])));
      wrap.style.setProperty('--tint', DATA.colors[card.color]);
      wrap.style.setProperty('--delay', (i * 90) + 'ms');
      wrap.innerHTML =
        '<div class="card-inner">' +
          '<div class="card-face card-back">' + ART.cardBack() + '</div>' +
          '<div class="card-face card-front">' + ART.cardFace(card) +
            '<span class="card-num">' + card.roman + '</span>' +
            '<span class="card-name">' + text.n + '</span>' +
          '</div>' +
        '</div>';
      (function (idx, el) {
        el.addEventListener('click', function () { flip(idx); });
      })(i, wrap);
      area.appendChild(wrap);
    }
    area.classList.remove('dealing');
    void area.offsetWidth;
    area.classList.add('dealing');

    if (!keepFlip) {
      state.flipped = [false, false, false];
      $('resultCards').innerHTML = '';
    }
  }

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function flip(i) {
    if (state.busy) return;
    var el = $('spreadArea').children[i];
    if (!el) return;
    state.flipped[i] = true;
    el.classList.add('flipped');
    $('resultSection').hidden = false;
    renderReadings();
    if (state.flipped.every(Boolean)) {
      $('spreadHint').hidden = true;
      $('revealAllBtn').hidden = true;
      updateResultText();
      $('resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderReadings() {
    var box = $('resultCards');
    box.innerHTML = '';
    var positions = SPREADS[state.spread];
    state.cards.forEach(function (id, i) {
      var card = DATA.cards.filter(function (c) { return c.id === id; })[0];
      var text = state.pack.cards[id];
      var el = document.createElement('article');
      el.className = 'reading' + (state.flipped[i] ? ' show' : '');
      el.id = 'reading-' + i;
      el.hidden = !state.flipped[i];
      el.innerHTML =
        '<div class="reading-top">' +
          '<span class="pos">' + t('pos' + capitalize(positions[i])) + '</span>' +
          '<span class="numeral">' + card.roman + '</span>' +
        '</div>' +
        '<h3>' + text.n + '</h3>' +
        '<p class="kw">' + text.k.map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</p>' +
        '<p class="meaning">' + text.m + '</p>' +
        '<p class="lucky"><i style="background:' + DATA.colors[card.color] + '"></i>' +
          '<span>' + t('luckyColor') + ' ' + state.pack.colors[card.color] + '</span>' +
          '<span class="lucky-num"><span class="dot" aria-hidden="true">·</span> ' + t('luckyNumber') + ' ' + card.number + '</span>' +
        '</p>';
      box.appendChild(el);
    });
  }

  function updateResultText() {
    renderReadings();
    var adviceIdx = state.flipped.lastIndexOf(true);
    if (adviceIdx < 0) adviceIdx = 2;
    var cardId = state.cards[2];
    var adviceText = state.pack.cards[cardId];
    $('keyWord').textContent = adviceText.k[0];
    $('resultTitle').textContent = t('resultTitle');
    updateHash();
  }

  function revealAll() {
    [0, 1, 2].forEach(function (i) { if (!state.flipped[i]) flip(i); });
  }

  function updateHash() {
    if (!state.cards.length) return;
    var h = '#r=' + state.cards.join('-') + '&s=' + state.spread;
    try { history.replaceState(null, '', h); } catch (e) { location.hash = h; }
  }

  function readHash() {
    var m = /r=([0-9]+)-([0-9]+)-([0-9]+)/.exec(location.hash || '');
    var sm = /s=(ppa|lma)/.exec(location.hash || '');
    if (!m) return false;
    var ids = [Number(m[1]), Number(m[2]), Number(m[3])];
    var valid = ids.every(function (id) { return id >= 0 && id <= 21; }) && new Set(ids).size === 3;
    if (!valid) return false;
    state.cards = ids;
    state.spread = sm ? sm[1] : 'ppa';
    renderSpreadChooser();
    state.flipped = [true, true, true];
    renderSpread(false);
    state.flipped = [true, true, true];
    renderSpread(true);
    renderReadings();
    $('resultSection').hidden = false;
    $('spreadHint').hidden = true;
    $('revealAllBtn').hidden = true;
    $('drawBtn').textContent = t('again');
    updateResultText();
    return true;
  }

  /* ---------- share ---------- */
  function shareText() {
    var positions = SPREADS[state.spread];
    var lines = [t('shareIntro')];
    state.cards.forEach(function (id, i) {
      lines.push('• ' + t('pos' + capitalize(positions[i])) + ': ' + state.pack.cards[id].n);
    });
    lines.push(location.origin + location.pathname + (location.hash || ''));
    return lines.join('\n');
  }

  function doShare() {
    var text = shareText();
    if (navigator.share) {
      navigator.share({ title: state.pack.ui.brand, text: text }).catch(function () {});
    } else {
      copyText(text);
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(toast, function () { legacyCopy(text); });
    } else {
      legacyCopy(text);
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    toast();
  }

  var toastTimer = null;
  function toast() {
    var el = $('toast');
    el.textContent = t('copied');
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------- product CTA (one block per panel) ---------- */
  /* Korean readers go to Kmong, everyone else to Gumroad. Same link for every book CTA. */
  function bookLink() {
    var url = state.lang === 'ko' ? DATA.links.kmong : DATA.links.gumroad;
    var sep = url.indexOf('?') > -1 ? '&' : '?';
    return url + sep + DATA.links.utm;
  }

  function applyProduct() {
    var ko = state.lang === 'ko';
    var ctaText = ko ? '크몽에서 보기' : t('productCta');
    var title = ko ? 'Luna\'s Paycheck Budget & 100-Day Savings Challenge' : t('productTitle');
    var body = ko
      ? '오늘의 느낌 말고 1년 계획으로. 2027년 12개월 시트와 자동 합계, 순자산 페이지까지 한 번에 받아 엑셀과 구글시트에서 쓰세요.'
      : t('productBody');
    var badge = ko ? '세이지노트 추천' : t('productBadge');

    document.querySelectorAll('[data-product="cta"]').forEach(function (a) {
      a.href = bookLink();
      a.textContent = ctaText;
      a.setAttribute('rel', 'noopener sponsored');
      a.setAttribute('target', '_blank');
    });
    document.querySelectorAll('[data-product="title"]').forEach(function (el) { el.textContent = title; });
    document.querySelectorAll('[data-product="body"]').forEach(function (el) { el.textContent = body; });
    document.querySelectorAll('[data-product="badge"]').forEach(function (el) { el.textContent = badge; });
  }

  /* ---------- dreams ---------- */
  function renderDreamChips() {
    var box = $('dreamChips');
    box.innerHTML = '';
    $('popularLabel').textContent = t('popular');
    DATA.dreams.forEach(function (d) {
      var txt = state.pack.dreams[d.id];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip type-' + d.type;
      b.innerHTML = '<span class="chip-dot"></span>' + txt.n;
      b.addEventListener('click', function () {
        $('dreamSearch').value = txt.n;
        var hits = renderDreamResults(txt.n);
        track('dream_search', {
          search_term: txt.n,
          results: hits,
          language: state.lang,
          method: 'chip'
        });
        $('dreamResults').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      box.appendChild(b);
    });
  }

  function norm(s) {
    return String(s).toLowerCase()
      .normalize ? String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : String(s).toLowerCase();
  }

  /* returns the number of dream cards shown for this query */
  function renderDreamResults(query) {
    var box = $('dreamResults');
    var q = norm(query || '').trim();
    box.innerHTML = '';
    $('noResult').hidden = true;
    if (!q) return 0;

    var hits = [];
    DATA.dreams.forEach(function (d) {
      var txt = state.pack.dreams[d.id];
      var hay = [txt.n].concat(txt.al || []).join(' ');
      if (norm(hay).indexOf(q) > -1 || d.id.indexOf(q) > -1) hits.push({ d: d, txt: txt });
    });

    if (!hits.length) {
      $('noResult').hidden = false;
      $('noResultText').textContent = t('noResult');
      $('noResultHint').textContent = t('noResultHint');
      return 0;
    }

    hits.slice(0, 3).forEach(function (h) {
      var el = document.createElement('article');
      el.className = 'dream-card type-' + h.d.type;
      el.innerHTML =
        '<div class="dream-head">' +
          '<h3>' + h.txt.n + '</h3>' +
          '<span class="badge-type">' + t('type' + capitalize(h.d.type)) + '</span>' +
        '</div>' +
        '<p>' + h.txt.m + '</p>';
      box.appendChild(el);
    });
    return hits.length;
  }

  /* ---------- zodiac & horoscope ---------- */
  var SIGN_GLYPHS = {
    aries: '♈', taurus: '♉', gemini: '♊', cancer: '♋', leo: '♌', virgo: '♍',
    libra: '♎', scorpio: '♏', sagittarius: '♐', capricorn: '♑', aquarius: '♒', pisces: '♓'
  };

  function fortuneMeta(kind, key) {
    var list = kind === 'zodiac' ? DATA.zodiac.animals : DATA.horoscope.signs;
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  function fortuneName(kind, key) {
    var pack = state.pack[kind] || {};
    var base = (pack.names && pack.names[key]) || key;
    return kind === 'zodiac' ? base + (state.pack.ui.zodiacSuffix || '') : base;
  }

  function fortuneSymbol(kind, key) {
    if (kind === 'zodiac') {
      var meta = fortuneMeta('zodiac', key);
      return meta ? meta.emoji : '';
    }
    return SIGN_GLYPHS[key] || '';
  }

  /* today's set for one item, chosen by the local date (same all day, changes tomorrow) */
  function fortuneSet(kind, key) {
    var pack = state.pack[kind];
    if (!pack || !pack.sets || !pack.sets[key]) return null;
    return DATA.fortune.pick(DATA.fortune.dayKey(new Date()), key, pack.sets[key]);
  }

  function shortYears(years) {
    return years.slice(-3).join('·');
  }

  function localizedRange(sign) {
    try {
      var fmt = new Intl.DateTimeFormat(state.pack.ui.dateLocale, { month: 'short', day: 'numeric' });
      var fm = Number(sign.from.slice(0, 2)), fd = Number(sign.from.slice(3, 5));
      var tm = Number(sign.to.slice(0, 2)), td = Number(sign.to.slice(3, 5));
      var a = new Date(2001, fm - 1, fd);
      var b = new Date(2001 + (sign.from > sign.to ? 1 : 0), tm - 1, td);
      return fmt.format(a) + ' – ' + fmt.format(b);
    } catch (e) { return sign.range; }
  }

  function longDate() {
    try {
      return new Intl.DateTimeFormat(state.pack.ui.dateLocale, {
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
      }).format(new Date());
    } catch (e) { return DATA.fortune.dayKey(new Date()); }
  }

  function renderFortunePickers() {
    if (!DATA.zodiac || !DATA.horoscope) return;
    renderPicker('zodiac', DATA.zodiac.order, $('zodiacPickLabel'), $('zodiacPicker'));
    renderPicker('horoscope', DATA.horoscope.order, $('horoscopePickLabel'), $('horoscopePicker'));
  }

  function renderPicker(kind, order, labelEl, box) {
    if (!box) return;
    if (labelEl) labelEl.textContent = t(kind === 'zodiac' ? 'fortunePickZodiac' : 'fortunePickSign');
    box.setAttribute('aria-label', t(kind === 'zodiac' ? 'zodiacTitle' : 'horoscopeTitle'));
    box.innerHTML = '';
    order.forEach(function (key) {
      var meta = fortuneMeta(kind, key);
      if (!meta) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick' + (state.fortune[kind] === key ? ' active' : '');
      b.setAttribute('data-key', key);
      b.setAttribute('aria-pressed', state.fortune[kind] === key ? 'true' : 'false');

      var emoji = document.createElement('span');
      emoji.className = 'emoji';
      emoji.setAttribute('aria-hidden', 'true');
      emoji.textContent = fortuneSymbol(kind, key);

      var name = document.createElement('span');
      name.className = 'pick-name';
      name.textContent = fortuneName(kind, key);

      var sub = document.createElement('span');
      sub.className = 'sub';
      sub.textContent = kind === 'zodiac'
        ? shortYears(meta.years)
        : meta.from.replace('-', '.') + '–' + meta.to.replace('-', '.');

      b.appendChild(emoji);
      b.appendChild(name);
      b.appendChild(sub);
      b.addEventListener('click', function () { showFortune(kind, key, 'picker'); });
      box.appendChild(b);
    });
  }

  function updatePickerSelection(kind) {
    var box = $(kind + 'Picker');
    if (!box) return;
    Array.prototype.forEach.call(box.children, function (b) {
      var on = b.getAttribute('data-key') === state.fortune[kind];
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function showFortune(kind, key, source) {
    if (!fortuneMeta(kind, key) || !fortuneSet(kind, key)) return;
    state.fortune[kind] = key;
    renderFortuneCard(kind, key);
    var empty = $(kind + 'Empty');
    if (empty) empty.hidden = true;
    var box = $(kind + 'Result');
    if (box) box.hidden = false;
    updatePickerSelection(kind);
    if (source !== 'hash') {
      try { history.replaceState(null, '', '#f=' + kind + '-' + key); } catch (e) {}
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    track('fortune_view', {
      fortune_type: kind,
      item: key,
      language: state.lang,
      date: DATA.fortune.dayKey(new Date()),
      source: source || 'select'
    });
  }

  /* redraw the open card in the current language without tracking or moving the page */
  function refreshFortune(kind) {
    var key = state.fortune[kind];
    if (!key) return;
    if (!fortuneSet(kind, key)) { state.fortune[kind] = null; return; }
    renderFortuneCard(kind, key);
    var empty = $(kind + 'Empty');
    if (empty) empty.hidden = true;
    var box = $(kind + 'Result');
    if (box) box.hidden = false;
  }

  function renderFortuneCard(kind, key) {
    var box = $(kind + 'Result');
    if (!box) return;
    box.innerHTML = '';
    var meta = fortuneMeta(kind, key);
    var set = fortuneSet(kind, key);
    if (!meta || !set) { box.hidden = true; return; }

    var card = document.createElement('article');
    card.className = 'fortune-card';

    var head = document.createElement('div');
    head.className = 'fortune-head';
    var sym = document.createElement('span');
    sym.className = 'fortune-symbol';
    sym.setAttribute('aria-hidden', 'true');
    sym.textContent = fortuneSymbol(kind, key);
    var headText = document.createElement('div');
    var h3 = document.createElement('h3');
    h3.textContent = fortuneName(kind, key);
    var metaLine = document.createElement('p');
    metaLine.className = 'fortune-meta';
    metaLine.textContent = kind === 'zodiac'
      ? t('fortuneYearsLabel') + ' · ' + meta.years.join(' · ')
      : t('fortuneDateRange') + ' · ' + localizedRange(meta);
    headText.appendChild(h3);
    headText.appendChild(metaLine);
    head.appendChild(sym);
    head.appendChild(headText);
    card.appendChild(head);

    var dateP = document.createElement('p');
    dateP.className = 'fortune-date';
    dateP.textContent = longDate();
    card.appendChild(dateP);

    [['fortuneOverall', set.general],
     ['fortuneWealth', set.wealth],
     ['fortuneLove', set.love],
     ['fortuneCaution', set.caution]].forEach(function (row) {
      var div = document.createElement('div');
      div.className = 'fortune-row';
      var label = document.createElement('span');
      label.className = 'f-label';
      label.textContent = t(row[0]);
      var p = document.createElement('p');
      p.textContent = row[1];
      div.appendChild(label);
      div.appendChild(p);
      card.appendChild(div);
    });

    var lucky = document.createElement('p');
    lucky.className = 'lucky';
    var dot = document.createElement('i');
    dot.style.background = DATA.colors[set.color] || '#e8c479';
    var colorSpan = document.createElement('span');
    colorSpan.textContent = t('luckyColor') + ' ' + (state.pack.colors[set.color] || set.color);
    var numSpan = document.createElement('span');
    numSpan.className = 'lucky-num';
    var numDot = document.createElement('span');
    numDot.className = 'dot';
    numDot.setAttribute('aria-hidden', 'true');
    numDot.textContent = '·';
    numSpan.appendChild(numDot);
    numSpan.appendChild(document.createTextNode(' ' + t('luckyNumber') + ' ' + set.number));
    lucky.appendChild(dot);
    lucky.appendChild(colorSpan);
    lucky.appendChild(numSpan);
    card.appendChild(lucky);

    var match = document.createElement('p');
    match.className = 'fortune-match';
    match.appendChild(document.createTextNode(
      t(kind === 'zodiac' ? 'fortuneMatchZodiac' : 'fortuneMatchSign') + ' '));
    var strong = document.createElement('strong');
    strong.textContent = (kind === 'zodiac' ? fortuneSymbol('zodiac', set.match) + ' ' : '') + fortuneName(kind, set.match);
    match.appendChild(strong);
    card.appendChild(match);

    var actions = document.createElement('div');
    actions.className = 'fortune-actions';
    var shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'btn btn-primary';
    shareBtn.textContent = t('share');
    shareBtn.addEventListener('click', function () { shareFortune(kind, key); });
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-ghost';
    copyBtn.textContent = t('copy');
    copyBtn.addEventListener('click', function () { copyText(fortuneShareText(kind, key)); });
    actions.appendChild(shareBtn);
    actions.appendChild(copyBtn);
    card.appendChild(actions);

    box.appendChild(card);

    var note = document.createElement('p');
    note.className = 'fortune-note';
    note.textContent = t('fortuneDailyNote');
    box.appendChild(note);
  }

  function fortuneShareText(kind, key) {
    var set = fortuneSet(kind, key);
    if (!set) return '';
    var lines = [t(kind === 'zodiac' ? 'fortuneShareIntroZodiac' : 'fortuneShareIntroSign')];
    lines.push(fortuneName(kind, key) + ' — ' + t('fortuneOverall') + ': ' + set.general);
    lines.push(t('luckyColor') + ' ' + (state.pack.colors[set.color] || set.color) +
      ' · ' + t('luckyNumber') + ' ' + set.number);
    lines.push(location.origin + location.pathname + '#f=' + kind + '-' + key);
    return lines.join('\n');
  }

  function shareFortune(kind, key) {
    var text = fortuneShareText(kind, key);
    if (navigator.share) {
      navigator.share({ title: state.pack.ui.brand, text: text }).catch(function () {});
    } else {
      copyText(text);
    }
  }

  function readFortuneHash() {
    var m = /f=(zodiac|horoscope)-([a-z]+)/.exec(location.hash || '');
    if (!m || !fortuneMeta(m[1], m[2])) return false;
    showFortune(m[1], m[2], 'hash');
    var tab = document.querySelector('.tab[data-tab="' + m[1] + '"]');
    if (tab) tab.click();
    return true;
  }

  /* ---------- 2027 money horoscope (January – March free preview) ---------- */
  /* Only the sign introduction and Jan/Feb/Mar live in the site packs. April to December
     stay in the book appendix; nothing here renders or fetches them. */
  var MONEY_MONTHS = ['jan', 'feb', 'mar'];
  var MONEY_MONTH_INDEX = { jan: 0, feb: 1, mar: 2 };
  var MONEY_EN_DISCLAIMER = 'For entertainment only — not financial advice.';

  function moneyPack() {
    var own = state.pack && state.pack.money2027;
    if (own && own.intro && own.months) return { text: own, fallback: false };
    var en = I18N.en && I18N.en.money2027;
    return { text: en, fallback: true };
  }

  function monthName(index, style) {
    try {
      return new Intl.DateTimeFormat(state.pack.ui.dateLocale, { month: style || 'long' })
        .format(new Date(2027, index, 1));
    } catch (e) {
      return ['January', 'February', 'March', 'April', 'May', 'June', 'July',
        'August', 'September', 'October', 'November', 'December'][index];
    }
  }

  function applyMoneyDisclaimer() {
    var local = $('moneyDisclaimerLocal');
    if (local) local.hidden = state.lang === 'en';
  }

  function renderMoneyPicker() {
    var box = $('moneyPicker');
    if (!box || !DATA.horoscope) return;
    var label = $('moneyPickLabel');
    if (label) label.textContent = t('moneyPickLabel');
    box.setAttribute('aria-label', t('moneyTitle'));
    box.innerHTML = '';
    DATA.horoscope.order.forEach(function (key) {
      var meta = fortuneMeta('horoscope', key);
      if (!meta) return;
      var on = state.money.sign === key;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick' + (on ? ' active' : '');
      b.setAttribute('data-key', key);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');

      var glyph = document.createElement('span');
      glyph.className = 'emoji';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = fortuneSymbol('horoscope', key);

      var name = document.createElement('span');
      name.className = 'pick-name';
      name.textContent = fortuneName('horoscope', key);

      var sub = document.createElement('span');
      sub.className = 'sub';
      sub.textContent = meta.from.replace('-', '.') + '–' + meta.to.replace('-', '.');

      b.appendChild(glyph);
      b.appendChild(name);
      b.appendChild(sub);
      b.addEventListener('click', function () { showMoneySign(key, 'picker'); });
      box.appendChild(b);
    });
  }

  function updateMoneyPickerSelection() {
    var box = $('moneyPicker');
    if (!box) return;
    Array.prototype.forEach.call(box.children, function (b) {
      var on = b.getAttribute('data-key') === state.money.sign;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function showMoneySign(key, source) {
    if (!fortuneMeta('horoscope', key)) return;
    if (!moneyPack().text) return;
    state.money.sign = key;
    renderMoneyCard(key);
    var empty = $('moneyEmpty');
    if (empty) empty.hidden = true;
    var box = $('moneyResult');
    if (box) box.hidden = false;
    updateMoneyPickerSelection();
    if (source !== 'hash') {
      try { history.replaceState(null, '', '#money=' + key); } catch (e) {}
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    track('money_horoscope_view', {
      sign: key,
      language: state.lang,
      year: 2027,
      months: 'jan-mar',
      source: source || 'picker'
    });
  }

  /* redraw the open preview in the current language without tracking or moving the page */
  function refreshMoney() {
    var key = state.money.sign;
    if (!key) return;
    if (!fortuneMeta('horoscope', key) || !moneyPack().text) { state.money.sign = null; return; }
    renderMoneyCard(key);
    var empty = $('moneyEmpty');
    if (empty) empty.hidden = true;
    var box = $('moneyResult');
    if (box) box.hidden = false;
  }

  function moneyMetaLine(meta) {
    return t('fortuneDateRange') + ' · ' + localizedRange(meta);
  }

  function renderMoneyCard(key) {
    var box = $('moneyResult');
    if (!box) return;
    var meta = fortuneMeta('horoscope', key);
    var mp = moneyPack();
    var text = mp.text;
    if (!meta || !text || !text.intro[key] || !text.months[key]) { box.hidden = true; return; }
    var months = text.months[key];

    box.innerHTML = '';
    var card = document.createElement('article');
    card.className = 'fortune-card money-card';

    /* head: glyph, sign name, dates */
    var head = document.createElement('div');
    head.className = 'fortune-head';
    var sym = document.createElement('span');
    sym.className = 'fortune-symbol';
    sym.setAttribute('aria-hidden', 'true');
    sym.textContent = fortuneSymbol('horoscope', key);
    var headText = document.createElement('div');
    var h3 = document.createElement('h3');
    h3.textContent = fortuneName('horoscope', key);
    var metaLine = document.createElement('p');
    metaLine.className = 'fortune-meta';
    metaLine.textContent = moneyMetaLine(meta);
    headText.appendChild(h3);
    headText.appendChild(metaLine);
    head.appendChild(sym);
    head.appendChild(headText);
    card.appendChild(head);

    var badge = document.createElement('span');
    badge.className = 'money-badge';
    badge.textContent = t('moneyPreviewBadge');
    card.appendChild(badge);

    if (mp.fallback && state.lang !== 'en') {
      var fb = document.createElement('p');
      fb.className = 'money-fallback';
      fb.textContent = t('moneyFallbackNote');
      card.appendChild(fb);
    }

    /* the sign's relationship with money, then the three free months */
    var rows = [['moneyStyleLabel', text.intro[key]]].concat(
      MONEY_MONTHS.map(function (m) { return [monthName(MONEY_MONTH_INDEX[m]), months[m]]; })
    );
    rows.forEach(function (row, i) {
      var div = document.createElement('div');
      div.className = 'fortune-row';
      var label = document.createElement('span');
      label.className = 'f-label';
      label.textContent = i === 0 ? t(row[0]) : row[0];
      var p = document.createElement('p');
      p.textContent = row[1];
      div.appendChild(label);
      div.appendChild(p);
      card.appendChild(div);
    });

    /* twelve month slots: three open, nine waiting in the book */
    var strip = document.createElement('div');
    strip.className = 'money-strip';
    strip.setAttribute('aria-hidden', 'true');
    for (var m = 0; m < 12; m++) {
      var cell = document.createElement('span');
      var free = m < 3;
      cell.className = free ? 'free' : 'locked';
      cell.textContent = monthName(m, 'short');
      cell.title = free ? t('moneyPreviewBadge') : t('moneyLockedTitle');
      strip.appendChild(cell);
    }
    card.appendChild(strip);

    var stripNote = document.createElement('p');
    stripNote.className = 'money-strip-note';
    stripNote.textContent = t('moneyStripNote');
    card.appendChild(stripNote);

    /* the book: April – December plus the money traps and savings prescription */
    var locked = document.createElement('div');
    locked.className = 'money-locked';
    var lBadge = document.createElement('span');
    lBadge.className = 'money-badge';
    lBadge.textContent = t('moneyCtaBadge');
    var lh = document.createElement('h4');
    lh.textContent = t('moneyLockedTitle');
    var lp = document.createElement('p');
    lp.textContent = t('moneyLockedBody');
    var cta = document.createElement('a');
    cta.className = 'btn btn-primary';
    cta.setAttribute('data-money-cta', 'money2027');
    cta.setAttribute('rel', 'noopener sponsored');
    cta.setAttribute('target', '_blank');
    cta.href = bookLink();
    cta.textContent = t('moneyCta');
    locked.appendChild(lBadge);
    locked.appendChild(lh);
    locked.appendChild(lp);
    locked.appendChild(cta);
    card.appendChild(locked);

    /* disclaimer repeated where the book button is */
    var disc = document.createElement('p');
    disc.className = 'money-card-disc';
    var enLine = document.createElement('span');
    enLine.className = 'md-en';
    enLine.textContent = MONEY_EN_DISCLAIMER;
    disc.appendChild(enLine);
    if (state.lang !== 'en') {
      var localLine = document.createElement('span');
      localLine.className = 'md-local';
      localLine.textContent = t('moneyDisclaimer');
      disc.appendChild(localLine);
    }
    card.appendChild(disc);

    box.appendChild(card);
  }

  function readMoneyHash() {
    var m = /money=([a-z]+)/.exec(location.hash || '');
    if (!m || !fortuneMeta('horoscope', m[1])) return false;
    showMoneySign(m[1], 'hash');
    if (activateTab) activateTab('horoscope');
    var sec = $('money2027');
    if (sec) window.setTimeout(function () { sec.scrollIntoView({ block: 'start' }); }, 130);
    return true;
  }
  function jumpToMoney(source) {
    if (activateTab) activateTab('horoscope');
    var sec = $('money2027');
    track('money_horoscope_open', { source: source || 'teaser', language: state.lang, year: 2027 });
    if (!sec) return;
    window.setTimeout(function () {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  /* ---------- tabs ---------- */
  function setupTabs() {
    var tabs = document.querySelectorAll('.tab');
    function activate(name) {
      document.querySelectorAll('.tab').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tab') === name);
        b.setAttribute('aria-selected', b.getAttribute('data-tab') === name ? 'true' : 'false');
      });
      document.querySelectorAll('.panel').forEach(function (p) {
        p.classList.toggle('active', p.id === 'panel-' + name);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { activate(b.getAttribute('data-tab')); });
    });
    return activate;
  }

  /* ---------- init ---------- */
  function init() {
    setLang(detectLang(), false);
    buildLangSheet();
    renderDeck();
    applyProduct();

    $('langBtn').addEventListener('click', openSheet);
    $('sheetClose').addEventListener('click', closeSheet);
    $('langSheet').addEventListener('click', function (e) {
      if (e.target === $('langSheet')) closeSheet();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSheet();
    });
    window.addEventListener('hashchange', function () {
      if (/r=\d+-\d+-\d+/.test(location.hash)) {
        readHash();
        $('deck').classList.add('hidden');
        document.querySelector('.tab[data-tab="tarot"]').click();
      } else if (/f=(zodiac|horoscope)-/.test(location.hash)) {
        readFortuneHash();
        $('deck').classList.add('hidden');
      } else if (/money=[a-z]+/.test(location.hash)) {
        readMoneyHash();
        $('deck').classList.add('hidden');
      }
    });

    $('drawBtn').addEventListener('click', draw);
    $('againBtn').addEventListener('click', function () {
      $('resultSection').hidden = true;
      draw();
    });
    $('revealAllBtn').addEventListener('click', revealAll);
    $('shareBtn').addEventListener('click', doShare);
    $('copyBtn').addEventListener('click', function () { copyText(shareText()); });

    $('spreadPpa').addEventListener('click', function () {
      if (state.spread === 'ppa') return;
      state.spread = 'ppa';
      renderSpreadChooser();
      if (state.cards.length) { state.flipped = [false, false, false]; renderSpread(false); $('resultSection').hidden = true; $('spreadHint').hidden = false; $('revealAllBtn').hidden = false; updateHash(); }
    });
    $('spreadLma').addEventListener('click', function () {
      if (state.spread === 'lma') return;
      state.spread = 'lma';
      renderSpreadChooser();
      if (state.cards.length) { state.flipped = [false, false, false]; renderSpread(false); $('resultSection').hidden = true; $('spreadHint').hidden = false; $('revealAllBtn').hidden = false; updateHash(); }
    });

    var search = $('dreamSearch');
    var timer = null;
    search.addEventListener('input', function () {
      clearTimeout(timer);
      var v = search.value;
      timer = setTimeout(function () {
        var hits = renderDreamResults(v);
        var term = v.trim();
        if (term) {
          track('dream_search', {
            search_term: term.slice(0, 100),
            results: hits,
            language: state.lang,
            method: 'input'
          });
        }
      }, 120);
    });

    document.addEventListener('click', function (e) {
      var target = e.target && e.target.closest ? e.target : null;
      if (!target || !target.closest) return;
      var moneyCta = target.closest('[data-money-cta]');
      var a = moneyCta || target.closest('[data-product="cta"]');
      if (!a) return;
      track('cta_click', {
        link_domain: state.lang === 'ko' ? 'kmong' : 'gumroad',
        link_url: String(a.href).split('?')[0],
        language: state.lang,
        section: moneyCta ? 'money2027' : ((a.closest('.panel') || {}).id || 'tarot')
      });
    });

    document.querySelectorAll('[data-money-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        jumpToMoney(btn.getAttribute('data-money-jump'));
      });
    });

    var yearEl = $('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    activateTab = setupTabs();
    renderFortunePickers();
    if (readHash()) {
      /* hash link opened: land on the reading */
      $('deck').classList.add('hidden');
      document.querySelector('.tab[data-tab="tarot"]').click();
    } else if (readFortuneHash()) {
      $('deck').classList.add('hidden');
    } else if (readMoneyHash()) {
      $('deck').classList.add('hidden');
    } else {
      renderSpreadChooser();
    }
    updateLangBadge();
  }

  function updateLangBadge() {
    $('langCurrent').textContent = state.lang.toUpperCase();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
