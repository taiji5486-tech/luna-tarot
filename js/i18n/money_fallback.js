/* 2027 money horoscope — labels for the five languages that do not have a translated pack yet.
   The sign names come from each language's own horoscope pack; the long text falls back to
   English and the card says so. Replace a language's entry with a real money_<code>.js pack
   (intro + months) to lift the fallback for that language.
   Load after js/i18n/<lang>.js and js/i18n/fortune_<lang>.js, before js/app.js. */
(function () {
  var I = (window.LUNA_I18N = window.LUNA_I18N || {});

  var packs = {
    es: {
      moneyTitle: 'Horóscopo del dinero 2027',
      moneySub: 'Encuentra tu signo y lee el lado económico de tu año. Enero, febrero y marzo son gratis.',
      moneyPickLabel: 'Elige tu signo',
      moneyEmpty: 'Elige tu signo arriba para leer enero – marzo de 2027.',
      moneyPreviewBadge: 'Vista gratuita · enero – marzo de 2027',
      moneyStyleLabel: 'Tu forma de gastar',
      moneyStripNote: 'Aquí solo está abierto enero – marzo. Abril – diciembre está en el libro.',
      moneyLockedTitle: 'Abril – diciembre está en el libro',
      moneyLockedBody: 'Nueve meses más para tu signo, las trampas que se llevan tu dinero y la receta de ahorro que le va — todo en el apéndice de Luna\'s Paycheck Budget & 100-Day Savings Challenge.',
      moneyCta: 'Ver el año completo en el libro',
      moneyCtaBadge: 'Apéndice del libro',
      moneyDisclaimer: 'Solo por entretenimiento; no es asesoramiento financiero.',
      moneyNote: 'Todos los nacidos bajo un signo leen las mismas palabras: una mirada al año, no una lectura diaria.',
      moneyTeaserBadge: '2027',
      moneyTeaserTitle: 'Horóscopo del dinero 2027',
      moneyTeaserBody: 'Doce signos, tres meses gratis. Mira qué hace tu signo con el dinero en enero, febrero y marzo.',
      moneyTeaserCta: 'Leer mi signo',
      moneyJump: 'Horóscopo del dinero 2027 · ene – mar gratis',
      moneyFallbackNote: 'El texto del horóscopo 2027 está por ahora en inglés.'
    },
    pt: {
      moneyTitle: 'Horóscopo do dinheiro 2027',
      moneySub: 'Encontre seu signo e leia o lado financeiro do seu ano. Janeiro, fevereiro e março são grátis.',
      moneyPickLabel: 'Escolha seu signo',
      moneyEmpty: 'Escolha seu signo acima para ler janeiro – março de 2027.',
      moneyPreviewBadge: 'Prévia gratuita · janeiro – março de 2027',
      moneyStyleLabel: 'Seu jeito de gastar',
      moneyStripNote: 'Aqui só janeiro – março está aberto. Abril – dezembro está no livro.',
      moneyLockedTitle: 'Abril – dezembro está no livro',
      moneyLockedBody: 'Mais nove meses para o seu signo, as armadilhas que drenam seu dinheiro e a receita de poupança que combina com ele — tudo no apêndice de Luna\'s Paycheck Budget & 100-Day Savings Challenge.',
      moneyCta: 'Ver o ano inteiro no livro',
      moneyCtaBadge: 'Apêndice do livro',
      moneyDisclaimer: 'Apenas entretenimento; não é orientação financeira.',
      moneyNote: 'Quem nasceu sob o mesmo signo lê as mesmas palavras: uma visão do ano, não uma leitura diária.',
      moneyTeaserBadge: '2027',
      moneyTeaserTitle: 'Horóscopo do dinheiro 2027',
      moneyTeaserBody: 'Doze signos, três meses grátis. Veja o que seu signo faz com o dinheiro em janeiro, fevereiro e março.',
      moneyTeaserCta: 'Ler meu signo',
      moneyJump: 'Horóscopo do dinheiro 2027 · jan – mar grátis',
      moneyFallbackNote: 'O texto do horóscopo 2027 está em inglês por enquanto.'
    },
    ru: {
      moneyTitle: 'Денежный гороскоп 2027',
      moneySub: 'Найдите свой знак и прочитайте денежную сторону года. Январь, февраль и март — бесплатно.',
      moneyPickLabel: 'Выберите знак',
      moneyEmpty: 'Выберите знак выше, чтобы прочитать январь – март 2027.',
      moneyPreviewBadge: 'Бесплатный отрывок · январь – март 2027',
      moneyStyleLabel: 'Ваш стиль трат',
      moneyStripNote: 'Здесь открыты только январь – март. Апрель – декабрь — в книге.',
      moneyLockedTitle: 'Апрель – декабрь — в книге',
      moneyLockedBody: 'Ещё девять месяцев для вашего знака, ловушки, в которые утекают деньги, и подходящий рецепт накоплений — всё в приложении к Luna\'s Paycheck Budget & 100-Day Savings Challenge.',
      moneyCta: 'Весь год — в книге',
      moneyCtaBadge: 'Приложение книги',
      moneyDisclaimer: 'Только для развлечения; это не финансовая консультация.',
      moneyNote: 'Все, родившиеся под одним знаком, читают одни и те же слова: взгляд на год, а не прогноз на день.',
      moneyTeaserBadge: '2027',
      moneyTeaserTitle: 'Денежный гороскоп 2027',
      moneyTeaserBody: 'Двенадцать знаков, три месяца бесплатно. Узнайте, что ваш знак делает с деньгами в январе, феврале и марте.',
      moneyTeaserCta: 'Читать мой знак',
      moneyJump: 'Денежный гороскоп 2027 · янв – март бесплатно',
      moneyFallbackNote: 'Текст гороскопа 2027 пока на английском.'
    },
    zh: {
      moneyTitle: '2027 金錢運勢',
      moneySub: '找到你的星座，讀一讀這一年的金錢面向。一月、二月、三月免費。',
      moneyPickLabel: '選擇你的星座',
      moneyEmpty: '在上方選擇星座，即可讀取 2027 年 1–3 月。',
      moneyPreviewBadge: '免費試讀 · 2027 年 1–3 月',
      moneyStyleLabel: '你的用錢風格',
      moneyStripNote: '這裡只開放 1–3 月，4–12 月在書裡。',
      moneyLockedTitle: '4–12 月在書裡',
      moneyLockedBody: '你星座剩下九個月的內容，還有讓錢漏掉的陷阱與對應的存錢處方，都收錄在《Luna\'s Paycheck Budget & 100-Day Savings Challenge》的附錄中。',
      moneyCta: '在書裡讀完整一年',
      moneyCtaBadge: '書本附錄',
      moneyDisclaimer: '僅供娛樂，並非理財建議。',
      moneyNote: '同一個星座讀到相同的文字 — 這是一整年的走向，不是每日運勢。',
      moneyTeaserBadge: '2027',
      moneyTeaserTitle: '2027 金錢運勢',
      moneyTeaserBody: '十二星座，三個月免費。看看你的星座在一月、二月、三月怎麼用錢。',
      moneyTeaserCta: '讀我的星座',
      moneyJump: '2027 金錢運勢 · 1–3 月免費',
      moneyFallbackNote: '2027 運勢內容目前為英文字。'
    },
    id: {
      moneyTitle: 'Ramalan Uang 2027',
      moneySub: 'Temukan zodiakmu dan baca sisi uang tahun ini. Januari, Februari, dan Maret gratis.',
      moneyPickLabel: 'Pilih zodiakmu',
      moneyEmpty: 'Pilih zodiak di atas untuk membaca Januari – Maret 2027.',
      moneyPreviewBadge: 'Pratinjau gratis · Januari – Maret 2027',
      moneyStyleLabel: 'Gaya uangmu',
      moneyStripNote: 'Di sini hanya Januari – Maret yang terbuka. April – Desember ada di buku.',
      moneyLockedTitle: 'April – Desember ada di buku',
      moneyLockedBody: 'Sembilan bulan berikutnya untuk zodiakmu, jebakan yang membuat uang bocor, dan resep menabung yang cocok — semuanya di lampiran Luna\'s Paycheck Budget & 100-Day Savings Challenge.',
      moneyCta: 'Baca setahun penuh di buku',
      moneyCtaBadge: 'Lampiran buku',
      moneyDisclaimer: 'Hanya untuk hiburan; bukan nasihat keuangan.',
      moneyNote: 'Semua yang lahir di bawah zodiak yang sama membaca kata yang sama — pandangan setahun, bukan ramalan harian.',
      moneyTeaserBadge: '2027',
      moneyTeaserTitle: 'Ramalan Uang 2027',
      moneyTeaserBody: 'Dua belas zodiak, tiga bulan gratis. Lihat bagaimana zodiakmu memperlakukan uang di Januari, Februari, dan Maret.',
      moneyTeaserCta: 'Baca zodiakku',
      moneyJump: 'Ramalan Uang 2027 · Jan – Mar gratis',
      moneyFallbackNote: 'Teks ramalan 2027 untuk sementara dalam bahasa Inggris.'
    }
  };

  Object.keys(packs).forEach(function (code) {
    if (!I[code]) return;
    I[code].ui = I[code].ui || {};
    Object.assign(I[code].ui, packs[code]);
    if (!I[code].money2027 || !I[code].money2027.intro) {
      I[code].money2027 = { fallback: 'en' };
    }
  });
})();
