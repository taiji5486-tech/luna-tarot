/* Luna Tarot — shared structure (language independent).
   Card text, dream text and UI strings live in js/i18n/<lang>.js */
window.LUNA_DATA = {
  order: ['en', 'es', 'pt', 'ru', 'zh', 'id', 'ko'],

  langs: [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'zh', label: '繁體中文', flag: '🇹🇼' },
    { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' },
    { code: 'ko', label: '한국어', flag: '🇰🇷' }
  ],

  /* 22 Major Arcana. `color` points at LUNA_DATA.colors, `number` is the lucky number. */
  cards: [
    { id: 0,  roman: '0',    color: 'gold',     number: 7, emblem: 'fool' },
    { id: 1,  roman: 'I',    color: 'red',      number: 1, emblem: 'magician' },
    { id: 2,  roman: 'II',   color: 'silver',   number: 2, emblem: 'priestess' },
    { id: 3,  roman: 'III',  color: 'green',    number: 3, emblem: 'empress' },
    { id: 4,  roman: 'IV',   color: 'orange',   number: 4, emblem: 'emperor' },
    { id: 5,  roman: 'V',    color: 'violet',   number: 5, emblem: 'hierophant' },
    { id: 6,  roman: 'VI',   color: 'pink',     number: 6, emblem: 'lovers' },
    { id: 7,  roman: 'VII',  color: 'orange',   number: 7, emblem: 'chariot' },
    { id: 8,  roman: 'VIII', color: 'gold',     number: 8, emblem: 'strength' },
    { id: 9,  roman: 'IX',   color: 'silver',   number: 9, emblem: 'hermit' },
    { id: 10, roman: 'X',    color: 'blue',     number: 3, emblem: 'wheel' },
    { id: 11, roman: 'XI',   color: 'blue',     number: 6, emblem: 'justice' },
    { id: 12, roman: 'XII',  color: 'lavender', number: 3, emblem: 'hanged' },
    { id: 13, roman: 'XIII', color: 'white',    number: 8, emblem: 'death' },
    { id: 14, roman: 'XIV',  color: 'lavender', number: 6, emblem: 'temperance' },
    { id: 15, roman: 'XV',   color: 'violet',   number: 9, emblem: 'devil' },
    { id: 16, roman: 'XVI',  color: 'orange',   number: 7, emblem: 'tower' },
    { id: 17, roman: 'XVII', color: 'blue',     number: 2, emblem: 'star' },
    { id: 18, roman: 'XVIII',color: 'silver',   number: 9, emblem: 'moon' },
    { id: 19, roman: 'XIX',  color: 'gold',     number: 1, emblem: 'sun' },
    { id: 20, roman: 'XX',   color: 'white',    number: 5, emblem: 'judgement' },
    { id: 21, roman: 'XXI',  color: 'green',    number: 4, emblem: 'world' }
  ],

  colors: {
    gold: '#e8c479', red: '#d95c5c', pink: '#e79ab5', green: '#7fbf8a',
    blue: '#7fa9d9', lavender: '#b9a3e3', silver: '#cfd6e4',
    orange: '#e5a165', white: '#f2eefc', violet: '#9b7fd4'
  },

  /* Dream symbols in display order. `type`: good | caution | psych */
  dreams: [
    { id: 'snake',     type: 'good' },
    { id: 'water',     type: 'psych' },
    { id: 'teeth',     type: 'caution' },
    { id: 'money',     type: 'good' },
    { id: 'cat',       type: 'psych' },
    { id: 'flying',    type: 'good' },
    { id: 'falling',   type: 'caution' },
    { id: 'exam',      type: 'caution' },
    { id: 'baby',      type: 'good' },
    { id: 'death',     type: 'psych' },
    { id: 'dog',       type: 'good' },
    { id: 'hair',      type: 'caution' },
    { id: 'fire',      type: 'good' },
    { id: 'blood',     type: 'good' },
    { id: 'spider',    type: 'caution' },
    { id: 'wedding',   type: 'good' },
    { id: 'pregnancy', type: 'good' },
    { id: 'ghost',     type: 'caution' },
    { id: 'mountain',  type: 'good' },
    { id: 'ocean',     type: 'psych' },
    { id: 'rain',      type: 'good' },
    { id: 'mirror',    type: 'psych' },
    { id: 'shoes',     type: 'psych' },
    { id: 'chased',    type: 'caution' },
    { id: 'naked',     type: 'psych' },
    { id: 'fish',      type: 'good' },
    { id: 'bird',      type: 'good' },
    { id: 'flower',    type: 'good' },
    { id: 'key',       type: 'good' },
    { id: 'car',       type: 'psych' },
    { id: 'door',      type: 'psych' },
    { id: 'stairs',    type: 'psych' }
  ],

  /* Outbound destinations. Swap here when products change. */
  links: {
    gumroad: 'https://taijimaster23.gumroad.com/l/2027-paycheck-budget-tracker',
    kmong: 'https://kmong.com/@%EC%84%B8%EC%9D%B4%EC%A7%80%EB%85%B8%ED%8A%B8',
    utm: 'utm_source=luna_tarot&utm_medium=cta&utm_campaign=web_tool'
  }
};
