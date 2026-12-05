/* Luna Tarot — hand-drawn SVG card art (no external images). */
(function () {
  'use strict';

  var S = 'class="em-stroke"';      /* gold outline */
  var F = 'class="em-soft"';        /* translucent gold fill */
  var D = 'class="em-dot"';         /* solid gold dot */
  var T = 'class="em-thin"';        /* faint hairline */

  /* Every emblem is drawn inside a 100x100 box centred on (0,0). */
  var emblems = {
    fool:
      '<circle cx="28" cy="-28" r="8" ' + F + '/>' +
      '<g ' + S + '>' +
      '<line x1="28" y1="-42" x2="28" y2="-38"/><line x1="28" y1="-18" x2="28" y2="-14"/>' +
      '<line x1="42" y1="-28" x2="38" y2="-28"/><line x1="18" y1="-28" x2="14" y2="-28"/>' +
      '<path d="M-34 32 L-12 20 L4 26 L22 8 L36 16"/>' +
      '<path d="M-30 4 C-16 -6 -4 8 6 -4" stroke-dasharray="2 4"/>' +
      '</g><circle cx="36" cy="16" r="2.6" ' + D + '/><circle cx="-12" cy="20" r="2" ' + D + '/>',

    magician:
      '<circle cx="-8" cy="-28" r="7.5" ' + S + '/><circle cx="8" cy="-28" r="7.5" ' + S + '/>' +
      '<line x1="0" y1="-10" x2="0" y2="24" ' + S + '/>' +
      '<path d="M0 -38 L3.2 -32 L9.5 -31.5 L4.8 -27 L6.2 -20.8 L0 -24 L-6.2 -20.8 L-4.8 -27 L-9.5 -31.5 L-3.2 -32 Z" ' + D + '/>' +
      '<line x1="-30" y1="34" x2="30" y2="34" ' + S + '/>' +
      '<path d="M-26 34 L-26 26 M-18 34 L-18 29 M26 34 L26 26 M18 34 L18 29" ' + T + '/>' +
      '<circle cx="-8" cy="-28" r="2" ' + D + '/><circle cx="8" cy="-28" r="2" ' + D + '/>',

    priestess:
      '<path d="M4 -28 A24 24 0 1 0 4 24 A18 18 0 1 1 4 -28 Z" ' + S + '/' +
      '<line x1="-30" y1="-18" x2="-30" y2="26" ' + S + '/><line x1="30" y1="-18" x2="30" y2="26" ' + S + '/>' +
      '<line x1="-34" y1="-18" x2="-26" y2="-18" ' + S + '/><line x1="26" y1="-18" x2="34" y2="-18" ' + S + '/>' +
      '<line x1="-34" y1="26" x2="-26" y2="26" ' + S + '/><line x1="26" y1="26" x2="34" y2="26" ' + S + '/>' +
      '<rect x="-11" y="0" width="22" height="18" rx="2" ' + S + '/>' +
      '<line x1="-6" y1="6" x2="6" y2="6" ' + T + '/><line x1="-6" y1="11" x2="6" y2="11" ' + T + '/>' +
      '<circle cx="4" cy="-24" r="1.8" ' + D + '/>',

    empress:
      '<path d="M-24 -22 L-16 -36 L-6 -24 L0 -38 L6 -24 L16 -36 L24 -22 Z" ' + S + '/' +
      '<line x1="-24" y1="-22" x2="24" y2="-22" ' + S + '/>' +
      '<path d="M0 4 C-14 -10 -26 6 0 26 C26 6 14 -10 0 4 Z" ' + S + '/' +
      '<path d="M-30 32 C-24 24 -20 20 -14 16 M30 32 C24 24 20 20 14 16" ' + T + '/>' +
      '<circle cx="0" cy="-4" r="1.8" ' + D + '/>',

    emperor:
      '<path d="M-28 -26 a10 10 0 0 1 14 0 M28 -26 a10 10 0 0 0 -14 0" ' + S + '/>' +
      '<path d="M-20 -28 L-14 -38 L-6 -30 L0 -40 L6 -30 L14 -38 L20 -28 Z" ' + S + '/>' +
      '<rect x="-24" y="-16" width="48" height="44" rx="3" ' + S + '/>' +
      '<line x1="-24" y1="-6" x2="24" y2="-6" ' + T + '/>' +
      '<circle cx="0" cy="12" r="6" ' + S + '/><circle cx="0" cy="12" r="2" ' + D + '/>',

    hierophant:
      '<line x1="0" y1="-38" x2="0" y2="30" ' + S + '/>' +
      '<line x1="-16" y1="-26" x2="16" y2="-26" ' + S + '/>' +
      '<line x1="-22" y1="-14" x2="22" y2="-14" ' + S + '/>' +
      '<line x1="-13" y1="-2" x2="13" y2="-2" ' + S + '/>' +
      '<circle cx="-10" cy="18" r="6" ' + S + '/><line x1="-10" y1="24" x2="-10" y2="34" ' + S + '/>' +
      '<circle cx="10" cy="18" r="6" ' + S + '/><line x1="10" y1="24" x2="10" y2="34" ' + S + '/>' +
      '<circle cx="0" cy="-32" r="1.8" ' + D + '/>',

    lovers:
      '<circle cx="-10" cy="2" r="17" ' + S + '/><circle cx="10" cy="2" r="17" ' + S + '/>' +
      '<circle cx="0" cy="-30" r="6" ' + F + '/>' +
      '<g ' + T + '><line x1="0" y1="-40" x2="0" y2="-37"/><line x1="10" y1="-30" x2="7" y2="-30"/>' +
      '<line x1="-10" y1="-30" x2="-7" y2="-30"/></g>' +
      '<path d="M0 -2 C-4 -6 -8 -1 0 5 C8 -1 4 -6 0 -2 Z" ' + D + '/>',

    chariot:
      '<path d="M-28 -18 A28 14 0 0 1 28 -18" ' + S + '/>' +
      '<line x1="-28" y1="-18" x2="-28" y2="-4" ' + S + '/><line x1="28" y1="-18" x2="28" y2="-4" ' + S + '/>' +
      '<circle cx="0" cy="10" r="22" ' + S + '/><circle cx="0" cy="10" r="5" ' + S + '/>' +
      '<g ' + S + '><line x1="0" y1="-12" x2="0" y2="32"/><line x1="-22" y1="10" x2="22" y2="10"/>' +
      '<line x1="-15.5" y1="-5.5" x2="15.5" y2="25.5"/><line x1="15.5" y1="-5.5" x2="-15.5" y2="25.5"/></g>' +
      '<circle cx="0" cy="-26" r="2" ' + D + '/><circle cx="-28" cy="-30" r="1.6" ' + D + '/><circle cx="28" cy="-30" r="1.6" ' + D + '/>',

    strength:
      '<circle cx="-8" cy="-32" r="6" ' + S + '/><circle cx="8" cy="-32" r="6" ' + S + '/>' +
      '<circle cx="0" cy="8" r="20" ' + S + '/>' +
      '<path d="M-20 -2 L-26 -14 L-14 -10 M20 -2 L26 -14 L14 -10" ' + S + '/>' +
      '<circle cx="0" cy="12" r="8" ' + S + '/>' +
      '<path d="M0 8 L-4 14 L4 14 Z" ' + D + '/>' +
      '<path d="M0 18 L0 22 M-8 20 L-4 22 M8 20 L4 22" ' + T + '/>',

    hermit:
      '<rect x="-12" y="-26" width="24" height="28" rx="3" ' + S + '/>' +
      '<path d="M-6 -22 L0 -12 L6 -22 M0 -12 L0 -4" ' + T + '/>' +
      '<path d="M-12 -26 L0 -34 L12 -26" ' + S + '/>' +
      '<line x1="22" y1="-34" x2="22" y2="30" ' + S + '/>' +
      '<path d="M-30 34 h60" ' + S + '/>' +
      '<circle cx="0" cy="-16" r="2" ' + D + '/>',

    wheel:
      '<circle cx="0" cy="0" r="26" ' + S + '/><circle cx="0" cy="0" r="7" ' + S + '/>' +
      '<g ' + S + '><line x1="0" y1="-26" x2="0" y2="26"/><line x1="-26" y1="0" x2="26" y2="0"/>' +
      '<line x1="-18.4" y1="-18.4" x2="18.4" y2="18.4"/><line x1="18.4" y1="-18.4" x2="-18.4" y2="18.4"/></g>' +
      '<g ' + D + '><circle cx="0" cy="-34" r="1.8"/><circle cx="24" cy="-24" r="1.8"/>' +
      '<circle cx="34" cy="0" r="1.8"/><circle cx="24" cy="24" r="1.8"/>' +
      '<circle cx="0" cy="34" r="1.8"/><circle cx="-24" cy="24" r="1.8"/>' +
      '<circle cx="-34" cy="0" r="1.8"/><circle cx="-24" cy="-24" r="1.8"/></g>',

    justice:
      '<line x1="-16" y1="-40" x2="-16" y2="16" ' + S + '/>' +
      '<line x1="-27" y1="6" x2="-5" y2="6" ' + S + '/><circle cx="-16" cy="21" r="3" ' + S + '/>' +
      '<line x1="8" y1="-30" x2="8" y2="14" ' + S + '/>' +
      '<line x1="-8" y1="-22" x2="24" y2="-22" ' + S + '/>' +
      '<path d="M-14 -22 a6 7 0 0 0 12 0 Z" ' + S + '/><path d="M18 -22 a6 7 0 0 0 12 0 Z" ' + S + '/' +
      '<path d="M-2 -30 L8 -38 L18 -30" ' + T + '/>',

    hanged:
      '<line x1="0" y1="-40" x2="0" y2="-16" ' + S + '/>' +
      '<path d="M-18 -16 L18 -16 L0 14 Z" ' + S + '/>' +
      '<circle cx="0" cy="-2" r="5" ' + F + '/>' +
      '<path d="M-5 2 L-11 12 M5 2 L11 12" ' + S + '/>' +
      '<path d="M-26 30 h52" ' + T + '/>',

    death:
      '<path d="M-30 32 C-12 28 4 12 12 -16" ' + S + '/>' +
      '<line x1="-30" y1="32" x2="8" y2="-28" ' + S + '/>' +
      '<circle cx="16" cy="14" r="6" ' + S + '/>' +
      '<path d="M16 8 a4 4 0 0 1 0 8 a4 4 0 0 1 0 -8" ' + T + '/>' +
      '<path d="M-22 -26 h20 M-22 -32 v12" ' + T + '/>',

    temperance:
      '<path d="M-24 -16 h18 l-3 14 h-12 Z" ' + S + '/><path d="M8 -16 h18 l-3 14 h-12 Z" ' + S + '/>' +
      '<path d="M-14 -2 C-8 12 2 12 10 18" stroke-dasharray="2 4" ' + S + '/>' +
      '<path d="M0 -40 L9 -24 L-9 -24 Z" ' + S + '/>' +
      '<path d="M-30 30 h60" ' + T + '/><circle cx="0" cy="-28" r="1.6" ' + D + '/>',

    devil:
      '<path d="M0 26 L-15 -21 L24.7 8 L-24.7 8 L15 -21 Z" ' + S + '/>' +
      '<path d="M-24 -30 a10 10 0 0 1 12 6 M24 -30 a10 10 0 0 0 -12 6" ' + S + '/>' +
      '<g ' + S + '><circle cx="-14" cy="30" r="4"/><circle cx="0" cy="30" r="4"/><circle cx="14" cy="30" r="4"/></g>' +
      '<circle cx="0" cy="4" r="2" ' + D + '/>',

    tower:
      '<path d="M-18 -12 v-10 h8 v10 h6 v-10 h8 v10 h6 v-10 h8 v10" ' + S + '/>' +
      '<rect x="-18" y="-12" width="36" height="46" rx="2" ' + S + '/>' +
      '<rect x="-5" y="4" width="10" height="14" rx="5" ' + S + '/>' +
      '<path d="M18 -40 L6 -18 L16 -18 L2 4" ' + S + '/>' +
      '<circle cx="-24" cy="-30" r="1.6" ' + D + '/><circle cx="26" cy="-24" r="1.6" ' + D + '/>',

    star:
      '<rect x="-16" y="-16" width="32" height="32" ' + S + '/>' +
      '<rect x="-16" y="-16" width="32" height="32" transform="rotate(45)" ' + S + '/>' +
      '<circle cx="0" cy="0" r="4" ' + F + '/>' +
      '<g ' + D + '><circle cx="-32" cy="-30" r="1.5"/><circle cx="0" cy="-40" r="1.5"/>' +
      '<circle cx="32" cy="-30" r="1.5"/><circle cx="-36" cy="0" r="1.5"/><circle cx="36" cy="0" r="1.5"/>' +
      '<circle cx="-24" cy="24" r="1.5"/><circle cx="24" cy="24" r="1.5"/></g>' +
      '<path d="M-30 30 q7 -5 14 0 t14 0 t14 0" ' + T + '/>',

    moon:
      '<path d="M6 -26 A26 26 0 1 0 6 26 A20 20 0 1 1 6 -26 Z" ' + S + '/>' +
      '<path d="M-26 28 h10 v14 h-10 Z M16 28 h10 v14 h-10 Z" ' + S + '/>' +
      '<path d="M-18 4 l0 8 M18 0 l0 8 M-2 34 l0 6" ' + D + '/>' +
      '<circle cx="2" cy="0" r="1.8" ' + D + '/>',

    sun:
      '<circle cx="0" cy="0" r="16" ' + S + '/>' +
      '<g ' + S + '><line x1="0" y1="-34" x2="0" y2="-24"/><line x1="0" y1="24" x2="0" y2="34"/>' +
      '<line x1="-34" y1="0" x2="-24" y2="0"/><line x1="24" y1="0" x2="34" y2="0"/>' +
      '<line x1="-24" y1="-24" x2="-17" y2="-17"/><line x1="24" y1="-24" x2="17" y2="-17"/>' +
      '<line x1="-24" y1="24" x2="-17" y2="17"/><line x1="24" y1="24" x2="17" y2="17"/></g>' +
      '<path d="M-7 -3 a2 2 0 0 1 4 0 M3 -3 a2 2 0 0 1 4 0" ' + D + '/>' +
      '<path d="M-6 6 q6 5 12 0" ' + T + '/>',

    judgement:
      '<path d="M-34 6 L2 -4 L2 4 Z" ' + S + '/>' +
      '<path d="M2 -10 L18 -18 L18 18 L2 10 Z" ' + S + '/>' +
      '<path d="M-30 -20 a16 12 0 0 1 10 -10 M26 -22 a12 10 0 0 0 -8 -8" ' + T + '/>' +
      '<circle cx="-24" cy="24" r="2" ' + D + '/><circle cx="0" cy="30" r="2" ' + D + '/><circle cx="22" cy="24" r="2" ' + D + '/>',

    world:
      '<path d="M-4 -30 A26 30 0 0 0 -4 30" ' + S + '/><path d="M4 -30 A26 30 0 0 1 4 30" ' + S + '/>' +
      '<circle cx="0" cy="0" r="13" ' + S + '/><ellipse cx="0" cy="0" rx="5.5" ry="13" ' + S + '/>' +
      '<line x1="-13" y1="0" x2="13" y2="0" ' + S + '/>' +
      '<g ' + D + '><circle cx="-30" cy="-26" r="1.6"/><circle cx="30" cy="-26" r="1.6"/>' +
      '<circle cx="-30" cy="26" r="1.6"/><circle cx="30" cy="26" r="1.6"/></g>' +
      '<g ' + T + '><path d="M-22 -18 l-4 -4"/><path d="M-22 18 l-4 4"/><path d="M22 -18 l4 -4"/><path d="M22 18 l4 4"/></g>'
  };

  function starDots(seed) {
    /* deterministic sprinkle so every card back looks the same */
    var pts = [[14, 22], [32, 14], [58, 26], [86, 18], [100, 32], [20, 46], [44, 52],
               [76, 50], [104, 62], [12, 84], [36, 92], [62, 78], [92, 96], [108, 112],
               [18, 122], [48, 132], [80, 128], [102, 142], [26, 156], [64, 160], [94, 166]];
    var out = '';
    for (var i = 0; i < pts.length; i++) {
      var r = (i % 3 === 0) ? 1.5 : 0.9;
      out += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + r + '" class="em-dot" opacity="' +
        (i % 3 === 0 ? '.85' : '.45') + '"/>';
    }
    return out;
  }

  function cardBack() {
    return '<svg viewBox="0 0 120 180" class="face-svg" aria-hidden="true" focusable="false">' +
      '<rect x="0" y="0" width="120" height="180" rx="11" class="card-bg"/>' +
      starDots() +
      '<rect x="5" y="5" width="110" height="170" rx="8" class="frame"/>' +
      '<rect x="10" y="10" width="100" height="160" rx="6" class="frame thin"/>' +
      '<path d="M60 52 A26 26 0 1 0 60 104 A20 20 0 1 1 60 52 Z" class="emblem-line"/>' +
      '<circle cx="60" cy="78" r="2.4" class="em-dot"/>' +
      '<path d="M60 118 l4 8 l9 1 l-6.5 6 l2 9 l-8.5 -4.5 l-8.5 4.5 l2 -9 l-6.5 -6 l9 -1 Z" class="emblem-line thin"/>' +
      '<path d="M30 30 l6 2 M84 30 l6 2 M30 150 l6 -2 M84 150 l6 -2" class="em-thin"/>' +
      '</svg>';
  }

  function cardFace(card) {
    var em = emblems[card.emblem] || '';
    return '<svg viewBox="0 0 120 180" class="face-svg" aria-hidden="true" focusable="false">' +
      '<rect x="0" y="0" width="120" height="180" rx="11" class="card-bg"/>' +
      '<rect x="4" y="4" width="112" height="172" rx="9" class="frame"/>' +
      '<rect x="8.5" y="8.5" width="103" height="163" rx="6" class="frame thin"/>' +
      '<g class="corner"><circle cx="14" cy="14" r="1.6"/><circle cx="106" cy="14" r="1.6"/>' +
      '<circle cx="14" cy="166" r="1.6"/><circle cx="106" cy="166" r="1.6"/></g>' +
      '<g class="emblem" transform="translate(60,84) scale(0.92)">' + em + '</g>' +
      '</svg>';
  }

  window.LUNA_ART = { cardBack: cardBack, cardFace: cardFace };
})();
