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
    busy: false
  };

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

  /* ---------- product CTA ---------- */
  function applyProduct() {
    var ko = state.lang === 'ko';
    var url = ko ? DATA.links.kmong : DATA.links.gumroad;
    var sep = url.indexOf('?') > -1 ? '&' : '?';
    var cta = $('productCta');
    cta.href = url + sep + DATA.links.utm;
    cta.textContent = ko ? '크몽에서 보기' : t('productCta');
    $('productTitle').textContent = ko ? '오늘 리딩을 1년 계획으로 바꿔 보세요' : t('productTitle');
    $('productBody').textContent = ko
      ? '무료 리딩은 오늘의 스냅샷이에요. 2027 월급배분 자동 가계부·부업 수익관리 세트로 12개월을 숫자로 잡아 두면, 카드가 말한 변화를 실제 계획으로 만들 수 있어요.'
      : t('productBody');
    $('productBadge').textContent = ko ? '세이지노트 추천' : t('productBadge');
    cta.setAttribute('rel', 'noopener sponsored');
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

    var cta = $('productCta');
    if (cta) {
      cta.addEventListener('click', function () {
        track('cta_click', {
          link_domain: state.lang === 'ko' ? 'kmong' : 'gumroad',
          link_url: String(cta.href).split('?')[0],
          language: state.lang
        });
      });
    }

    var yearEl = $('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    setupTabs();
    if (!readHash()) { renderSpreadChooser(); }
    else {
      /* hash link opened: land on the reading */
      $('deck').classList.add('hidden');
      document.querySelector('.tab[data-tab="tarot"]').click();
    }
    updateLangBadge();
  }

  function updateLangBadge() {
    $('langCurrent').textContent = state.lang.toUpperCase();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
