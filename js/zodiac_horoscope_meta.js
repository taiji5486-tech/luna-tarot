/* Luna Tarot — zodiac (12 animals) & horoscope (12 signs) shared meta.
   Language-independent. Attaches to window.LUNA_DATA without replacing existing keys,
   so it can be loaded before or after js/data.js.

   Language text lives in js/i18n/fortune_<lang>.js and merges into
   window.LUNA_I18N.<lang>.zodiac / window.LUNA_I18N.<lang>.horoscope.

   Daily rotation (deterministic, same date + same item = same set every reload):
     var i = LUNA_DATA.fortune.index(dateKey, 'rat', 8);        // 0..7
     var set = LUNA_I18N.ko.zodiac.sets.rat[i];
   dateKey is 'YYYY-MM-DD' in the visitor's local date. */
(function (root) {
  var D = (root.LUNA_DATA = root.LUNA_DATA || {});

  /* ---------- 12 zodiac animals ---------- */
  var ZODIAC_ORDER = [
    'rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
    'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'
  ];

  /* Representative birth years (Gregorian). Lunar New Year caveat: a birthday in
     January / early February belongs to the previous animal year. UI may show the
     list as a hint, not as an exact lookup. */
  D.zodiac = {
    order: ZODIAC_ORDER,
    yearNote: 'lunar',
    animals: [
      { key: 'rat',     emoji: '🐭', years: [1960, 1972, 1984, 1996, 2008, 2020], element: 'water', polarity: 'yang', matches: ['dragon', 'monkey'] },
      { key: 'ox',      emoji: '🐮', years: [1961, 1973, 1985, 1997, 2009, 2021], element: 'earth', polarity: 'yin',  matches: ['snake', 'rooster'] },
      { key: 'tiger',   emoji: '🐯', years: [1962, 1974, 1986, 1998, 2010, 2022], element: 'wood',  polarity: 'yang', matches: ['horse', 'dog'] },
      { key: 'rabbit',  emoji: '🐰', years: [1963, 1975, 1987, 1999, 2011, 2023], element: 'wood',  polarity: 'yin',  matches: ['goat', 'pig'] },
      { key: 'dragon',  emoji: '🐲', years: [1964, 1976, 1988, 2000, 2012, 2024], element: 'earth', polarity: 'yang', matches: ['rat', 'monkey'] },
      { key: 'snake',   emoji: '🐍', years: [1965, 1977, 1989, 2001, 2013, 2025], element: 'fire',  polarity: 'yin',  matches: ['ox', 'rooster'] },
      { key: 'horse',   emoji: '🐴', years: [1966, 1978, 1990, 2002, 2014, 2026], element: 'fire',  polarity: 'yang', matches: ['tiger', 'goat'] },
      { key: 'goat',    emoji: '🐑', years: [1967, 1979, 1991, 2003, 2015, 2027], element: 'earth', polarity: 'yin',  matches: ['rabbit', 'horse'] },
      { key: 'monkey',  emoji: '🐵', years: [1968, 1980, 1992, 2004, 2016, 2028], element: 'metal', polarity: 'yang', matches: ['rat', 'dragon'] },
      { key: 'rooster', emoji: '🐔', years: [1969, 1981, 1993, 2005, 2017, 2029], element: 'metal', polarity: 'yin',  matches: ['ox', 'snake'] },
      { key: 'dog',     emoji: '🐶', years: [1970, 1982, 1994, 2006, 2018, 2030], element: 'earth', polarity: 'yang', matches: ['tiger', 'rabbit'] },
      { key: 'pig',     emoji: '🐷', years: [1971, 1983, 1995, 2007, 2019, 2031], element: 'water', polarity: 'yin',  matches: ['rabbit', 'goat'] }
    ]
  };

  /* ---------- 12 horoscope signs ---------- */
  var HOROSCOPE_ORDER = [
    'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
    'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];

  /* from / to are the usual tropical dates, MM-DD, inclusive. `range` is ready to
     print; `from`/`to` are for logic (capricorn wraps the new year). */
  D.horoscope = {
    order: HOROSCOPE_ORDER,
    signs: [
      { key: 'aries',       from: '03-21', to: '04-19', range: 'Mar 21 – Apr 19', element: 'fire',  modality: 'cardinal', matches: ['leo', 'sagittarius'] },
      { key: 'taurus',      from: '04-20', to: '05-20', range: 'Apr 20 – May 20', element: 'earth', modality: 'fixed',    matches: ['virgo', 'capricorn'] },
      { key: 'gemini',      from: '05-21', to: '06-20', range: 'May 21 – Jun 20', element: 'air',   modality: 'mutable',  matches: ['libra', 'aquarius'] },
      { key: 'cancer',      from: '06-21', to: '07-22', range: 'Jun 21 – Jul 22', element: 'water', modality: 'cardinal', matches: ['scorpio', 'pisces'] },
      { key: 'leo',         from: '07-23', to: '08-22', range: 'Jul 23 – Aug 22', element: 'fire',  modality: 'fixed',    matches: ['aries', 'sagittarius'] },
      { key: 'virgo',       from: '08-23', to: '09-22', range: 'Aug 23 – Sep 22', element: 'earth', modality: 'mutable',  matches: ['taurus', 'capricorn'] },
      { key: 'libra',       from: '09-23', to: '10-22', range: 'Sep 23 – Oct 22', element: 'air',   modality: 'cardinal', matches: ['gemini', 'aquarius'] },
      { key: 'scorpio',     from: '10-23', to: '11-21', range: 'Oct 23 – Nov 21', element: 'water', modality: 'fixed',    matches: ['cancer', 'pisces'] },
      { key: 'sagittarius', from: '11-22', to: '12-21', range: 'Nov 22 – Dec 21', element: 'fire',  modality: 'mutable',  matches: ['aries', 'leo'] },
      { key: 'capricorn',   from: '12-22', to: '01-19', range: 'Dec 22 – Jan 19', element: 'earth', modality: 'cardinal', matches: ['taurus', 'virgo'] },
      { key: 'aquarius',    from: '01-20', to: '02-18', range: 'Jan 20 – Feb 18', element: 'air',   modality: 'fixed',    matches: ['gemini', 'libra'] },
      { key: 'pisces',      from: '02-19', to: '03-20', range: 'Feb 19 – Mar 20', element: 'water', modality: 'mutable',  matches: ['cancer', 'scorpio'] }
    ]
  };

  /* ---------- deterministic daily picker ---------- */
  var F = (D.fortune = D.fortune || {});
  F.setCount = 8;

  /* FNV-1a 32-bit. Stable across browsers and reloads. */
  F.hash = function (str) {
    var h = 2166136261;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h >>> 0;
  };

  /* index(dateKey, itemKey, poolLength) -> 0 .. poolLength-1
     Same date + same item always lands on the same set; the next day moves on. */
  F.index = function (dateKey, itemKey, poolLength) {
    var len = poolLength || F.setCount;
    if (!len) return 0;
    return F.hash(String(dateKey) + '|' + String(itemKey)) % len;
  };

  /* pick(dateKey, itemKey, list) -> list[F.index(...)] */
  F.pick = function (dateKey, itemKey, list) {
    if (!list || !list.length) return null;
    return list[F.index(dateKey, itemKey, list.length)];
  };

  /* 'YYYY-MM-DD' from a Date (local time). */
  F.dayKey = function (d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  };

  /* 'MM-DD' or 'YYYY-MM-DD' -> horoscope sign key */
  F.signForDate = function (dateKey) {
    var md = String(dateKey).slice(-5);
    var signs = D.horoscope.signs;
    for (var i = 0; i < signs.length; i++) {
      var s = signs[i];
      if (s.from <= s.to) {
        if (md >= s.from && md <= s.to) return s.key;
      } else if (md >= s.from || md <= s.to) {
        return s.key;
      }
    }
    return null;
  };

  /* Gregorian year -> zodiac animal key */
  F.animalForYear = function (year) {
    var i = ((Number(year) - 4) % 12 + 12) % 12;
    return ZODIAC_ORDER[i];
  };

  /* Color key guard: every `color` in the language packs must exist in LUNA_DATA.colors. */
  F.isColor = function (key) {
    return !!(D.colors && Object.prototype.hasOwnProperty.call(D.colors, key));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
