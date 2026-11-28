/* =========================================================================
   ads.js — alla annonser i AdBlocker™ Pro (Omvänd Edition)

   Varje annons: { id, sound, anchor?, bouncer?, build(ctx) → HTMLElement }
   ctx (från adchaos.js): html(), close(btn, opts), cta(btn, msg, extra),
   spawn(id?), toast(), sound, later(), every(), dismiss(), countClose(), wobble()

   Alla företag är påhittade parodier (Lidel, Kontorsgiganten, Skolplattan …).
   Inga inline style-attribut — all styling ligger i ads.css (strikt CSP på vissa sajter).
   ========================================================================= */
(function (global) {
  'use strict';

  const CHOICES_ICON =
    '<svg viewBox="0 0 15 15" width="12" height="12" aria-hidden="true">' +
    '<circle cx="7.5" cy="7.5" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
    '<rect x="6.8" y="6.4" width="1.4" height="4.3" fill="currentColor"/>' +
    '<circle cx="7.5" cy="4.5" r=".9" fill="currentColor"/></svg>';

  // "Annons"-etikett + AdChoices + litet grått kryss, som på riktiga displayannonser
  const META = (label) =>
    '<span class="ad-label">' + (label || 'Annons') + '</span>' +
    '<div class="ad-meta"><span class="ad-choices" title="Varför ser jag den här annonsen?">' +
    CHOICES_ICON + '</span><button type="button" class="ad-x">×</button></div>';

  // Kopplar krysset (.ad-x) och alla .js-cta-knappar på en standardannons
  function wire(el, ctx, ctaMsg, extra) {
    const x = el.querySelector('.ad-x');
    if (x) ctx.close(x);
    el.querySelectorAll('.js-cta').forEach((b) => ctx.cta(b, ctaMsg, extra));
    return el;
  }

  /* ---------------- Produktbilder (SVG) ---------------- */
  const SVG = {
    can:
      '<svg class="can" viewBox="0 0 60 120" aria-hidden="true"><defs>' +
      '<linearGradient id="acCanG" x1="0" x2="1"><stop offset="0" stop-color="#0c2f24"/><stop offset=".45" stop-color="#1d9a62"/><stop offset=".55" stop-color="#27b673"/><stop offset="1" stop-color="#0c2f24"/></linearGradient>' +
      '<linearGradient id="acCanTop" x1="0" x2="1"><stop offset="0" stop-color="#9aa1a8"/><stop offset=".5" stop-color="#e6e9ec"/><stop offset="1" stop-color="#9aa1a8"/></linearGradient></defs>' +
      '<rect x="7" y="10" width="46" height="100" rx="6" fill="url(#acCanG)"/>' +
      '<rect x="9" y="4" width="42" height="9" rx="3" fill="url(#acCanTop)"/>' +
      '<rect x="9" y="106" width="42" height="9" rx="3" fill="url(#acCanTop)"/>' +
      '<text x="30" y="60" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="14" fill="#d7ff3a" transform="rotate(-90 30 60)">PLUGG</text>' +
      '<text x="30" y="94" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">BOOST</text>' +
      '<text x="30" y="101" text-anchor="middle" font-family="Arial" font-size="5" fill="#cfe">500 ml</text>' +
      '<rect x="13" y="12" width="4" height="94" fill="#fff" opacity=".18"/></svg>',

    calc: (() => {
      let keys = '';
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 5; c++) {
          const fill = r === 0 ? '#4a7fd1' : r === 1 && c > 2 ? '#8a9099' : '#4b5059';
          keys += '<rect x="' + (10 + c * 10.4) + '" y="' + (46 + r * 10.5) + '" width="8" height="7" rx="1.5" fill="' + fill + '"/>';
        }
      }
      return '<svg class="prod" viewBox="0 0 72 120" aria-hidden="true">' +
        '<rect x="2" y="2" width="68" height="116" rx="9" fill="#2a2e35"/>' +
        '<rect x="4" y="4" width="64" height="112" rx="8" fill="none" stroke="#3d434c"/>' +
        '<rect x="9" y="11" width="54" height="28" rx="2" fill="#a9bea3"/>' +
        '<path d="M12 33 L19 24 L26 29 L34 17 L42 26 L50 20 L60 30" stroke="#2c3a28" stroke-width="1.4" fill="none"/>' +
        '<line x1="11" y1="30" x2="61" y2="30" stroke="#6d7f68" stroke-width=".6"/>' +
        keys +
        '<text x="36" y="113" text-anchor="middle" font-family="Arial" font-size="5" fill="#b7bcc4">TX-84 Plus</text></svg>';
    })(),

    truck:
      '<svg class="truck" viewBox="0 0 120 60" aria-hidden="true">' +
      '<rect x="2" y="18" width="78" height="26" fill="#f1f3f4" stroke="#202124" stroke-width="2"/>' +
      '<path d="M80 26 H100 L112 36 V44 H80 Z" fill="#1a73e8" stroke="#202124" stroke-width="2"/>' +
      '<rect x="88" y="29" width="10" height="7" fill="#e8f0fe"/>' +
      '<circle cx="22" cy="47" r="7" fill="#202124"/><circle cx="96" cy="47" r="7" fill="#202124"/>' +
      '<circle cx="22" cy="47" r="3" fill="#bdc1c6"/><circle cx="96" cy="47" r="3" fill="#bdc1c6"/>' +
      '<path d="M8 18 L14 6 L20 18 M24 18 L30 4 L36 18 M44 18 L50 7 L56 18 M62 18 L68 5 L74 18" stroke="#202124" stroke-width="1.6" fill="none"/>' +
      '<text x="41" y="35" text-anchor="middle" font-family="Arial Black,Arial" font-size="9" fill="#202124">STUDENT 27</text></svg>',

    bag:
      '<svg class="bag" viewBox="0 0 80 90" aria-hidden="true">' +
      '<path d="M22 14 Q40 -2 58 14" stroke="#555" stroke-width="2" fill="none"/>' +
      '<path d="M12 18 H68 L62 84 H18 Z" fill="#5f7d95"/>' +
      '<path d="M12 18 H68 L66 30 H14 Z" fill="#4c6679"/>' +
      '<circle cx="40" cy="55" r="12" fill="none" stroke="#e8eaed" stroke-width="2"/>' +
      '<path d="M34 55 h12 M40 49 v12" stroke="#e8eaed" stroke-width="2"/>' +
      '<path d="M48 64 q4 -8 9 -3 q-3 6 -9 3" fill="#a3c46b" opacity=".8"/>' +
      '<path d="M57 70 q2 -5 6 -2" stroke="#8a6d3b" stroke-width="1.5" fill="none" opacity=".6"/></svg>',

    pack:
      '<svg class="pack" viewBox="0 0 70 80" aria-hidden="true">' +
      '<rect x="12" y="10" width="46" height="64" rx="12" fill="#1e3a5f"/>' +
      '<rect x="18" y="40" width="34" height="26" rx="6" fill="#274b78"/>' +
      '<rect x="24" y="44" width="22" height="3" rx="1.5" fill="#f9ab00"/>' +
      '<path d="M26 10 Q35 0 44 10" stroke="#1e3a5f" stroke-width="4" fill="none"/>' +
      '<rect x="8" y="30" width="6" height="30" rx="3" fill="#15304f"/><rect x="56" y="30" width="6" height="30" rx="3" fill="#15304f"/></svg>',

    gift:
      '<svg class="gift" viewBox="0 0 70 70" aria-hidden="true">' +
      '<rect x="8" y="28" width="54" height="36" fill="#d93025"/><rect x="5" y="20" width="60" height="12" fill="#ea4335"/>' +
      '<rect x="31" y="20" width="8" height="44" fill="#fbbc04"/>' +
      '<path d="M35 20 C22 4 12 14 24 20 M35 20 C48 4 58 14 46 20" stroke="#fbbc04" stroke-width="4" fill="none"/></svg>',

    sack:
      '<svg class="sack" viewBox="0 0 80 100" aria-hidden="true">' +
      '<path d="M16 14 H64 L70 92 H10 Z" fill="#e8f0fe" stroke="#0b57d0" stroke-width="2"/>' +
      '<path d="M16 14 L22 6 H58 L64 14" fill="#c2d7fb" stroke="#0b57d0" stroke-width="2"/>' +
      '<path d="M40 30 C40 30 28 46 28 54 A12 12 0 0 0 52 54 C52 46 40 30 40 30 Z" fill="#0b57d0" opacity=".85"/>' +
      '<text x="40" y="80" text-anchor="middle" font-family="Arial Black,Arial" font-size="9" fill="#0b57d0">H2O</text>' +
      '<text x="40" y="88" text-anchor="middle" font-family="Arial" font-size="6" fill="#0b57d0">PULVER 10 KG</text></svg>',

    eraser:
      '<svg class="eraser" viewBox="0 0 110 44" aria-hidden="true">' +
      '<path d="M10 30 L34 6 H100 L76 30 Z" fill="#f28b82"/><path d="M10 30 H76 V40 H10 Z" fill="#e06055"/>' +
      '<path d="M76 30 L100 6 V16 L76 40 Z" fill="#c5473d"/><rect x="40" y="10" width="34" height="12" fill="#4285f4" transform="skewX(-45) translate(18 0)"/></svg>',

    shield:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#202124" d="M12 2 4 5v6.1c0 5 3.4 9.8 8 10.9 4.6-1.1 8-5.9 8-10.9V5l-8-3z"/>' +
      '<path fill="#fff" d="m10.6 15.6-3.3-3.3 1.4-1.4 1.9 1.9 4.6-4.6 1.4 1.4z"/></svg>',

    warn:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',

    bell:
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#5f6368" d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',

    lock:
      '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="#5f6368" d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zM9 6a3 3 0 0 1 6 0v2H9V6z"/></svg>',

    hat:
      '<svg class="hat" viewBox="0 0 64 44" aria-hidden="true"><ellipse cx="32" cy="34" rx="28" ry="8" fill="#111"/>' +
      '<path d="M8 32 Q8 10 32 8 Q56 10 56 32 Z" fill="#fff"/><path d="M8 30 Q32 38 56 30" stroke="#111" stroke-width="3" fill="none"/>' +
      '<circle cx="32" cy="22" r="4" fill="#fbbc04"/></svg>'
  };

  // Små "foton" till native-annonserna — dova färger som riktiga tumnaglar
  const THUMB = [
    '<svg viewBox="0 0 160 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="80" fill="#c9b79c"/><rect y="52" width="160" height="28" fill="#8d6e4f"/><rect x="40" y="38" width="56" height="16" fill="#efe6d6"/><rect x="44" y="30" width="48" height="10" fill="#b03a2e"/><rect x="48" y="22" width="40" height="9" fill="#2e5e8c"/><circle cx="120" cy="30" r="12" fill="#e2c3a3"/><rect x="108" y="42" width="24" height="24" rx="6" fill="#3b5249"/></svg>',
    '<svg viewBox="0 0 160 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="80" fill="#7a8a99"/><rect x="0" y="0" width="160" height="34" fill="#a7b6c2"/><circle cx="80" cy="34" r="16" fill="#d8b59a"/><rect x="58" y="50" width="44" height="30" rx="8" fill="#455a64"/><rect x="64" y="22" width="32" height="8" fill="#5d4037"/></svg>',
    '<svg viewBox="0 0 160 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="80" fill="#e9e4dc"/><path d="M40 56 L64 32 H120 L96 56 Z" fill="#f28b82"/><path d="M40 56 H96 V64 H40 Z" fill="#d9655b"/><text x="128" y="24" font-family="Arial Black,Arial" font-size="12" fill="#c5221f">2,4 MKR</text></svg>',
    '<svg viewBox="0 0 160 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="80" fill="#b5c4b1"/><rect x="10" y="10" width="140" height="34" fill="#2f4f3f"/><path d="M20 30 h40 M20 22 h60" stroke="#e8eaed" stroke-width="2" opacity=".7"/><g fill="#8d6e4f"><rect x="14" y="56" width="26" height="14"/><rect x="50" y="56" width="26" height="14"/><rect x="86" y="56" width="26" height="14"/><rect x="122" y="56" width="26" height="14"/></g><circle cx="135" cy="50" r="6" fill="#d8b59a"/></svg>'
  ];

  const today = () => {
    try { return new Date().toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (_) { return 'idag'; }
  };

  /* =======================================================================
     ANNONSERNA
     ======================================================================= */
  const ADS = [
    /* 1. Lidel — gratis energidryck till elever */
    {
      id: 'lidel-energy',
      sound: 'jackpot',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-lidel sz-300x250">' + META() +
          '<div class="hdr"><span class="logo">Lidel</span><span class="tag">Skolstartsfynd v. 34</span></div>' +
          '<div class="body">' + SVG.can +
            '<div><h3>Gratis energidryck*</h3><p class="sub">till alla med giltigt elevkort. Perfekt inför matteprovet!</p>' +
            '<div class="row"><span class="price">0<sup>:-</sup></span><button type="button" class="btn js-cta">Hämta i butik</button></div></div>' +
          '</div>' +
          '<p class="fine">*Vid köp av 24-pack PluggBoost à 359:-. Pant tillkommer. Säljs ej till personer under 15 år. Max 1 per elev. Ej giltigt under lektionstid.</p>' +
          '</div>'
        );
        return wire(el, ctx, 'Varukorg: 24-pack PluggBoost (359:-). Din gratis burk ligger längst ner.');
      }
    },

    /* 2. Kontorsgiganten — grafräknare */
    {
      id: 'calculator',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-calc sz-300x250">' + META() +
          '<div class="kg-hdr"><span class="kg-logo">KONTORS<b>GIGANTEN</b></span><span class="kg-pill">-94 %</span></div>' +
          '<div class="body">' + SVG.calc +
            '<div><h3>Texaz TX-84 Plus</h3><p class="kind">Grafräknare · Silverutgåva</p>' +
            '<p class="stars">★★★★☆<span>(1 312)</span></p>' +
            '<p class="was">Ord. pris <s>1 495:-</s></p><span class="price">89<sup>:-</sup></span>' +
            '<p class="claim">Räknar rätt i 9 av 10 fall*</p></div>' +
          '</div>' +
          '<div class="foot"><p class="fine">*Fall 10: slumpmässigt svar. Ej godkänd för nationella prov. Batterier ingår ej (kräver 7 st AAAA).</p><button type="button" class="btn js-cta">Köp</button></div>' +
          '</div>'
        );
        return wire(el, ctx, 'TX-84 Plus tillagd i varukorgen. Frakt: 249:-. Batterier: slut i lager.');
      }
    },

    /* 3. Studielån Express — snabblån till skollunchen */
    {
      id: 'study-loan',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-loan sz-300x250">' + META() +
          '<p class="brand">Studielån Express <span>· svar direkt</span></p>' +
          '<h3>Låna till skollunchen — pengarna på kontot på 3 sekunder</h3>' +
          '<div class="amount"><span>Lånebelopp</span><b class="js-amt">500 kr</b></div>' +
          '<input type="range" min="100" max="5000" step="100" value="500" aria-label="Lånebelopp" />' +
          '<button type="button" class="btn btn-full js-cta">Ansök nu</button>' +
          '<p class="fine js-ex">Räkneexempel: 500 kr i 14 dagar. Effektiv ränta 4 899 %. Totalt att betala 3 400 kr. Ingen UC (vi gissar bara).</p>' +
          '<div class="warn"><i>!</i>Det här är en högkostnadskredit</div>' +
          '</div>'
        );
        const range = el.querySelector('input');
        const amt = el.querySelector('.js-amt');
        const ex = el.querySelector('.js-ex');
        range.addEventListener('input', () => {
          const v = Number(range.value);
          amt.textContent = v.toLocaleString('sv-SE') + ' kr';
          ex.textContent = 'Räkneexempel: ' + v.toLocaleString('sv-SE') + ' kr i 14 dagar. Effektiv ränta 4 899 %. Totalt att betala ' +
            Math.round(v * 6.8).toLocaleString('sv-SE') + ' kr. Ingen UC (vi gissar bara).';
        });
        range.addEventListener('pointerdown', (e) => e.stopPropagation());
        return wire(el, ctx, 'Ansökan beviljad! Första avbetalningen: din lunch, varje dag, i 40 år.');
      }
    },

    /* 4. Sökannons — Uppsatsfix */
    {
      id: 'essay-ai',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-search">' + META() +
          '<div class="s-top"><span class="s-badge">Sponsrad</span></div>' +
          '<div class="s-top"><span class="s-fav">U</span><div><div class="s-site">Uppsatsfix</div><div class="s-url">https://www.uppsatsfix.se › svenska-2</div></div></div>' +
          '<a class="s-title js-cta">Skriv hela uppsatsen på 4 sekunder – 100 % unik text*</a>' +
          '<p class="s-desc">Över 40 000 nöjda elever. Välj ämne, tryck på knappen och luta dig tillbaka. Läraren märker ingenting**.</p>' +
          '<div class="s-links"><a class="js-cta">Svenska 2</a><a class="js-cta">Historia</a><a class="js-cta">Fysik 1</a><a class="js-cta">Gratis prov</a></div>' +
          '<p class="fine">*Samma text som skickats till 4 212 andra elever i din kommun. **Läraren märker allt.</p>' +
          '</div>'
        );
        return wire(el, ctx, 'Din uppsats är klar: "Vatten är blött" (1 ord). Betyg: F, men snabbt!');
      }
    },

    /* 5. Native-annonser — "Du kanske också gillar" */
    {
      id: 'native-grid',
      sound: 'pop',
      build(ctx) {
        const items = [
          ['Lärare i chock: elev i Borås fick A utan att öppna boken', 'Plugghack.se'],
          ['Så ser din gamla vaktmästare ut idag', 'Nostalgi24'],
          ['Det här suddgummit kostar mer än en villa', 'Lyxliv.nu'],
          ['Därför ska du aldrig sitta längst bak i klassrummet', 'Skolsanning']
        ];
        const tiles = items.map((it, i) =>
          '<div class="tile js-cta">' + THUMB[i] + '<b>' + it[0] + '</b><span>' + it[1] + '</span></div>'
        ).join('');
        const el = ctx.html(
          '<div class="ad-native">' + META('Sponsrat') +
          '<div class="n-hdr"><b>Du kanske också gillar</b><span>Sponsrade länkar av Tabula</span></div>' +
          '<div class="grid">' + tiles + '</div>' +
          '</div>'
        );
        return wire(el, ctx, 'Artikeln har 47 sidor. Sida 1 av 47: en annons.');
      }
    },

    /* 6. Videoannons — går aldrig att hoppa över på riktigt */
    {
      id: 'video-preroll',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-video">' + META() +
          '<div class="screen"><div class="scene"></div>' +
            '<div class="cap"><small>STUDENTMÖSSAN.SE</small><b>Studentmössa på avbetalning</b><span>36 mån · 0 % ränta*</span></div>' +
            SVG.hat +
            '<div class="info"><b>Annons</b> · 1 av 3 · <span class="js-time">0:14</span></div>' +
            '<button type="button" class="skip">Du kan hoppa över om 5</button>' +
          '</div>' +
          '<div class="bar"><i></i></div>' +
          '<div class="below"><div class="site">Studentmössan<span>studentmossan.se</span></div>' +
          '<button type="button" class="mute">Stäng av ljud</button><button type="button" class="btn js-cta">Besök</button></div>' +
          '</div>'
        );
        const skip = el.querySelector('.skip');
        const time = el.querySelector('.js-time');
        let n = 5;
        let secs = 14;
        ctx.every(() => {
          secs = secs <= 1 ? 14 : secs - 1;
          time.textContent = '0:' + String(secs).padStart(2, '0');
          if (skip.classList.contains('ready')) return;
          n -= 1;
          if (n <= 0) {
            skip.textContent = 'Hoppa över annons ▸|';
            skip.classList.add('ready');
          } else {
            skip.textContent = 'Du kan hoppa över om ' + n;
          }
        }, 1000);
        skip.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!skip.classList.contains('ready')) return;
          ctx.toast('Annons 2 av 3 börjar strax …');
          skip.classList.remove('ready');
          n = 5;
          skip.textContent = 'Du kan hoppa över om 5';
          ctx.spawn('video-preroll');
        });
        const mute = el.querySelector('.mute');
        mute.addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.sound.horn();
          mute.textContent = 'Ljud: 200 %';
          ctx.toast('Tack! Vi höjde volymen till 200 %.', 'danger');
        });
        return wire(el, ctx, 'Studentmössan beställd. Du tar studenten 2027, mössan levereras 2031.');
      }
    },

    /* 7. Cookie-banner — "Neka" går inte att träffa */
    {
      id: 'cookie-cmp',
      sound: 'pop',
      anchor: 'bottom',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-cmp">' +
          '<h3>Vi värdesätter din integritet</h3>' +
          '<p>Vi och våra <a class="partners js-cta">84 912 partner</a> använder cookies för att anpassa annonser, mäta hur länge du stirrar på dem och sälja vidare din skostorlek. Du kan när som helst ändra dig genom att skicka ett rekommenderat brev till vårt kontor i Örebro.</p>' +
          '<div class="btns"><button type="button" class="btn accept js-cta">Acceptera alla</button><button type="button" class="btn deny">Neka alla</button></div>' +
          '<button type="button" class="cont">Fortsätt utan att acceptera</button>' +
          '</div>'
        );
        ctx.close(el.querySelector('.cont'), { silent: true });
        ctx.close(el.querySelector('.deny'), {
          alwaysDodge: true, infiniteDodge: true, silent: true, rangeX: 90, rangeY: 40,
          onRefuse: () => { ctx.toast('Du kan inte neka våra 84 912 partner.', 'danger'); ctx.spawn(); }
        });
        el.querySelectorAll('.js-cta').forEach((b) => ctx.cta(b, 'Tack! Alla 84 912 partner har nu din skostorlek.'));
        return el;
      }
    },

    /* 8. Webbläsarens aviseringsfråga — båda knapparna säger Tillåt */
    {
      id: 'push-prompt',
      sound: 'ding',
      anchor: 'top-left',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-push">' +
          '<button type="button" class="x">×</button>' +
          '<div class="site">' + SVG.lock + 'skolplattan.se vill</div>' +
          '<div class="row">' + SVG.bell + 'Visa aviseringar</div>' +
          '<div class="btns"><button type="button" class="btn js-allow">Tillåt</button><button type="button" class="btn primary js-allow">Tillåt</button></div>' +
          '</div>'
        );
        ctx.close(el.querySelector('.x'));
        el.querySelectorAll('.js-allow').forEach((b) => b.addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.sound.ding();
          ctx.toast('Aviseringar på! Du får nu 40 läxpåminnelser i timmen.', 'gold');
          ctx.dismiss();
          ctx.spawn('schedule-alert');
          ctx.later(() => ctx.spawn('schedule-alert'), 400);
        }));
        return el;
      }
    },

    /* 9. Skolplattan-notis — schemaändring */
    {
      id: 'schedule-alert',
      sound: 'ding',
      anchor: 'top-right',
      build(ctx) {
        const notices = [
          ['Schemaändring', 'Matematik 2c flyttas till lördag 07:15 i sal B-404. Ta med grafräknare (se erbjudande).'],
          ['Nytt meddelande från mentor', 'Påminnelse: Imorgon är det prov på allt vi gått igenom sedan förskolan.'],
          ['Frånvaro registrerad', 'Du är registrerad som frånvarande på lektionen du sitter i just nu.'],
          ['Ny inlämning', 'Uppsats (Svenska 2) ska lämnas in om 4 minuter. Glöm inte källhänvisningar.']
        ];
        const n = notices[Math.floor(Math.random() * notices.length)];
        const el = ctx.html(
          '<div class="ad-notice">' +
          '<button type="button" class="x">×</button>' +
          '<div class="top"><span class="ico">S</span>Skolplattan · nu</div>' +
          '<h4>' + n[0] + '</h4><p>' + n[1] + '</p>' +
          '<div class="btns"><button type="button" class="btn js-show">Visa</button><button type="button" class="btn js-read">Markera som läst</button></div>' +
          '</div>'
        );
        ctx.close(el.querySelector('.x'));
        el.querySelector('.js-show').addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.toast('Laddar Skolplattan … (beräknad tid: 3 lektioner)');
          ctx.spawn('calculator');
        });
        el.querySelector('.js-read').addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.toast('Markerat som läst. Här är 2 nya olästa.');
          ctx.dismiss();
          ctx.spawn('schedule-alert');
          ctx.later(() => ctx.spawn(), 200);
        });
        return el;
      }
    },

    /* 10. Lyckohjul med skolpriser */
    {
      id: 'spin-wheel',
      sound: 'jackpot',
      build(ctx) {
        const prizes = [
          { label: 'Ledig fredag', color: '#188038', msg: 'Du vann: Ledig fredag! (Gäller fredag 31 februari.)', count: 1 },
          { label: 'Extra läxa', color: '#1a73e8', msg: 'Du vann: Extra läxa. Lämnas in igår.', count: 2 },
          { label: 'Mer reklam', color: '#f9ab00', msg: 'Du vann: Mer reklam!', count: 2 },
          { label: 'Kvarsittning', color: '#9334e6', msg: 'Du vann: Kvarsittning med Studie-Bertil.', count: 1, special: 'chat-bot' },
          { label: '-10% suddis', color: '#d93025', msg: 'Du vann: 10 % rabatt på ett suddgummi för 2,4 Mkr.', count: 2 },
          { label: 'JACKPOT', color: '#202124', msg: 'JACKPOT: 3 nya annonser!', count: 3 }
        ];
        const R = 80;
        const C = 85;
        let segs = '';
        prizes.forEach((p, i) => {
          const a0 = (i * 60 - 90) * Math.PI / 180;
          const a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
          const x0 = C + R * Math.cos(a0); const y0 = C + R * Math.sin(a0);
          const x1 = C + R * Math.cos(a1); const y1 = C + R * Math.sin(a1);
          segs += '<path d="M' + C + ' ' + C + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + R + ' ' + R + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="' + p.color + '" stroke="#fff" stroke-width="2"/>';
          const mid = i * 60 + 30 - 90;
          segs += '<text x="' + (C + 18) + '" y="' + (C + 3.5) + '" fill="#fff" font-family="Arial" font-weight="700" font-size="9.5" transform="rotate(' + mid + ' ' + C + ' ' + C + ')">' + p.label + '</text>';
        });
        const el = ctx.html(
          '<div class="ad-wheel">' + META() +
          '<p class="brand">Skolshoppen.se</p>' +
          '<h3>Snurra och vinn!</h3><p class="sub">Alla vinner något. Tyvärr.</p>' +
          '<div class="wheel-box"><div class="pointer"></div>' +
          '<svg class="wheel" viewBox="0 0 170 170" aria-hidden="true">' + segs +
          '<circle cx="' + C + '" cy="' + C + '" r="13" fill="#fff" stroke="#202124" stroke-width="2"/></svg></div>' +
          '<p class="result"></p>' +
          '<button type="button" class="btn js-spin">Snurra</button>' +
          '<p class="fine">Ett snurr per elev och sekund. Vinster kan inte bytas mot pengar, betyg eller frihet.</p>' +
          '</div>'
        );
        const wheel = el.querySelector('.wheel');
        const btn = el.querySelector('.js-spin');
        const result = el.querySelector('.result');
        let rot = 0;
        let spinning = false;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (spinning) return;
          spinning = true;
          ctx.sound.boing();
          rot += 1080 + Math.floor(Math.random() * 360);
          wheel.style.transform = 'rotate(' + rot + 'deg)';
          btn.textContent = 'Snurrar …';
          result.textContent = '';
          ctx.later(() => {
            spinning = false;
            btn.textContent = 'Snurra igen';
            const norm = ((360 - (rot % 360)) + 360) % 360;
            const p = prizes[Math.floor(norm / 60) % 6];
            result.textContent = p.msg;
            ctx.sound.jackpot();
            ctx.toast(p.msg, 'gold');
            if (p.special) ctx.spawn(p.special);
            for (let i = 0; i < p.count; i++) ctx.later(() => ctx.spawn(), 160 * (i + 1));
          }, 2250);
        });
        return wire(el, ctx);
      }
    },

    /* 11. Studentflak — studsar runt som DVD-logon */
    {
      id: 'studentflak',
      sound: 'boing',
      bouncer: true,
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-flak sz-320x100">' + META() + SVG.truck +
          '<div><b>Studentflak 2027</b><span>Boka nu – betala aldrig*</span><p class="fine">*Betalas av dina föräldrar.</p></div>' +
          '<button type="button" class="btn js-cta">Boka</button>' +
          '</div>'
        );
        return wire(el, ctx, 'Flaket bokat! Det kör åt fel håll i 4 timmar men musiken är bra.');
      }
    },

    /* 12. Fyndhörnan — nedräkning som aldrig tar slut */
    {
      id: 'flash-sale',
      sound: 'error',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-flash sz-300x250">' + META() +
          '<div class="bar"><span>BLIXTREA · Fyndhörnan</span><span class="clock">00:00:04</span></div>' +
          '<div class="body">' + SVG.bag +
            '<div><h3>Begagnad gympapåse</h3><p class="muted">Använd 1 termin. Luktar lite. Innehåll ingår.</p>' +
            '<span class="price">299<sup>:-</sup></span><p class="was">Ord. pris 298:-</p></div>' +
          '</div>' +
          '<button type="button" class="btn js-cta">Köp innan tiden tar slut</button>' +
          '<p class="fine">Erbjudandet förlängs automatiskt varje gång det tar slut.</p>' +
          '</div>'
        );
        const clock = el.querySelector('.clock');
        let s = 4;
        ctx.every(() => {
          s -= 1;
          if (s < 0) s = 5;
          clock.textContent = '00:00:0' + s;
        }, 1000);
        return wire(el, ctx, 'Gympapåsen är din! Innehållet (en ensam strumpa) ingår.');
      }
    },

    /* 13. Högskoleprov-quiz */
    {
      id: 'hp-quiz',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-quiz sz-300x250">' + META() +
          '<p class="brand">Smartest.se · Quiz</p>' +
          '<h3>Klarar du högskoleprovet? 92 % misslyckas!</h3>' +
          '<div class="meter"><i></i></div>' +
          '<p class="q">Fråga 1 av 1: Vad är 2 + 2?</p>' +
          '<div class="opts"><button type="button" class="opt">4</button><button type="button" class="opt">Fisk</button><button type="button" class="opt">Jag ber en vuxen om hjälp</button></div>' +
          '</div>'
        );
        const q = el.querySelector('.q');
        el.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', (e) => {
          e.stopPropagation();
          q.textContent = 'Ditt resultat: 2,0! Ange ditt mobilnummer för att se rätt svar.';
          ctx.sound.jackpot();
          ctx.toast('Du svarade "' + b.textContent + '". Resultat: 2,0 – diplom skickas via annons.', 'gold');
          ctx.spawn();
        }));
        return wire(el, ctx);
      }
    },

    /* 14. Chattwidget — Studie-Bertil */
    {
      id: 'chat-bot',
      sound: 'ding',
      anchor: 'bottom-right',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-chat">' +
          '<div class="head"><span class="ava"></span><div class="who"><b>Studie-Bertil</b><span>Studievägledare (bot) · svarar direkt</span></div><button type="button" class="min">×</button></div>' +
          '<div class="log"><div class="typing"><i></i><i></i><i></i></div></div>' +
          '<div class="quick"><button type="button" class="js-yes">Ja, berätta mer</button><button type="button" class="js-no">Nej tack</button></div>' +
          '</div>'
        );
        const log = el.querySelector('.log');
        const say = (txt) => {
          const m = ctx.html('<div class="msg"></div>');
          m.textContent = txt;
          const typing = log.querySelector('.typing');
          if (typing) typing.remove();
          log.appendChild(m);
        };
        ctx.later(() => say('Hej! 👋 Jag ser att du läser en sida. Har du funderat på att byta till Ekonomiprogrammet? Endast 299 kr/termin.'), 900);
        ctx.close(el.querySelector('.min'));
        el.querySelector('.js-yes').addEventListener('click', (e) => {
          e.stopPropagation();
          say('Toppen! Jag skickar en broschyr. Och en till. Och några till.');
          ctx.sound.jackpot();
          ctx.spawn();
          ctx.later(() => ctx.spawn(), 200);
        });
        el.querySelector('.js-no').addEventListener('click', (e) => {
          e.stopPropagation();
          say('Jag tolkar det som ett ja!');
          ctx.spawn();
        });
        return el;
      }
    },

    /* 15. Hitta rätt kryss */
    {
      id: 'x-hunt',
      sound: 'boing',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-xhunt sz-300x250"><span class="ad-label">Annons</span>' +
          '<div class="xs"><button type="button" class="fx" aria-label="Stäng annons">×</button><button type="button" class="fx" aria-label="Stäng annons">×</button><button type="button" class="fx" aria-label="Stäng annons">×</button></div>' +
          '<p class="brand">Suddis &amp; Co</p>' +
          '<h3>Hitta rätt kryss och vinn ett suddgummi!</h3>' +
          '<p>Ett av kryssen i hörnet stänger annonsen. Väljer du fel beställer du en överraskning.</p>' +
          SVG.eraser +
          '<button type="button" class="btn js-cta">Ge upp och acceptera mitt öde</button>' +
          '</div>'
        );
        let wrong = 0;
        el.querySelectorAll('.fx').forEach((b) => b.addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.countClose();
          ctx.sound.boing();
          ctx.wobble();
          wrong += 1;
          if (wrong >= 4) {
            ctx.toast('Okej, du får stänga den. Men jag lämnar en souvenir.', 'danger');
            ctx.dismiss();
          } else {
            ctx.toast('Fel kryss! Försök igen.', 'danger');
          }
          ctx.spawn();
        }));
        el.querySelectorAll('.js-cta').forEach((b) => ctx.cta(b, 'Klokt att ge upp i tid. Här är en extra annons.'));
        return el;
      }
    },

    /* 16. Säkerhetsvarning */
    {
      id: 'virus-alert',
      sound: 'error',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-virus">' + META() +
          '<div class="head">' + SVG.warn + 'Säkerhetsvarning</div>' +
          '<div class="body"><h3>Din skoldator kan vara infekterad (3)</h3>' +
          '<ul><li>Läxor_v12_FINAL.exe<b>Hög risk</b></li><li>Måndag.dll<b>Kritisk</b></li><li>Prov_imorgon.zip<b>Hög risk</b></li></ul>' +
          '<div class="prog"><i></i><span>Skannar … 99 %</span></div>' +
          '<div class="btns"><button type="button" class="btn ign">Ignorera risken</button><button type="button" class="btn scan js-cta">Skanna nu</button></div></div>' +
          '</div>'
        );
        ctx.close(el.querySelector('.ign'), { silent: true });
        return wire(el, ctx, 'Skanningen hittade 1 hot: Måndag.dll. Den kan tyvärr inte tas bort.');
      }
    },

    /* 17. Leaderboard 728x90 — Back to school */
    {
      id: 'back-to-school',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-board sz-728x90">' + META() +
          '<div class="left"><span class="kg-logo">KONTORS<b>GIGANTEN</b></span><span>Back to school</span></div>' +
          '<div class="mid"><b>UPP TILL -70 %</b><span>Ryggsäckar, pennfodral, grafräknare och 400 sorters post-it-lappar</span></div>' +
          SVG.pack +
          '<div class="pr"><span class="price">199<sup>:-</sup></span><span class="was">Ord. <s>649:-</s></span></div>' +
          '<div class="cta"><button type="button" class="btn js-cta">Handla nu</button></div>' +
          '</div>'
        );
        return wire(el, ctx, 'Ryggsäck 30 L tillagd. Plats för 2 böcker och 14 energidrycker.');
      }
    },

    /* 18. Öppna i appen */
    {
      id: 'app-install',
      sound: 'ding',
      anchor: 'bottom',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-app">' +
          '<div class="row"><span class="icon">S</span><div><b>Skolplattan</b><span class="dev">Skolplattan AB · Utbildning</span>' +
          '<p class="stars">★☆☆☆☆<span>1,2 (48 112 betyg)</span></p></div></div>' +
          '<div class="btns"><button type="button" class="btn stay">Fortsätt i webbläsaren</button><button type="button" class="btn open js-cta">Öppna appen</button></div>' +
          '</div>'
        );
        ctx.close(el.querySelector('.stay'), { silent: true });
        el.querySelectorAll('.js-cta').forEach((b) => ctx.cta(b, 'Appen öppnas … logga in med BankID, skol-ID, lösenord och ditt favoritdjur.'));
        return el;
      }
    },

    /* 19. Enkät-bluff — dagens besökare nr 1 000 000 */
    {
      id: 'visitor-million',
      sound: 'jackpot',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-survey">' + META() +
          '<div class="head"><b>Grattis! Du har valts ut</b><span>' + today() + '</span></div>' +
          '<div class="body">' + SVG.gift +
            '<div><p>Du är dagens <b>1 000 000:e</b> besökare. Svara på 3 snabba frågor och vinn en begagnad cykelpump.</p>' +
            '<p class="left">Endast 2 kvar!</p></div>' +
          '</div>' +
          '<button type="button" class="btn js-cta">Starta enkäten</button>' +
          '<div class="cmt"><b>Elin, 16</b> Fick min cykelpump igår. Den fungerar nästan! 👍 · 2 min</div>' +
          '</div>'
        );
        return wire(el, ctx, 'Fråga 1 av 3: Vill du ha mer reklam? (Ja / Ja)');
      }
    },

    /* 20. Fynd-Hallen — vatten i pulverform */
    {
      id: 'powdered-water',
      sound: 'pop',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-water sz-300x250">' + META() +
          '<div class="hdr"><span class="fh">FYND-HALLEN</span><span class="new">NYHET</span></div>' +
          '<div class="body">' + SVG.sack +
            '<div><h3>Vatten i pulverform</h3><p class="sub">Tillsätt bara vatten. Bäst i test enligt vår egen mamma.</p>' +
            '<span class="price">199<sup>:-</sup></span><p class="cmp">10 kg · Jfr-pris 19,90/kg</p></div>' +
          '</div>' +
          '<button type="button" class="btn js-cta">Köp</button>' +
          '<p class="fine">Blanda 1 liter pulver med 1 liter vatten för 1 liter vatten.</p>' +
          '</div>'
        );
        return wire(el, ctx, 'Tips: Pulvret blir godare om du tillsätter vatten.');
      }
    },

    /* 21. AdBlocker™ Pro Premium — tillägget gör reklam för sig självt */
    {
      id: 'premium-upsell',
      sound: 'jackpot',
      build(ctx) {
        const el = ctx.html(
          '<div class="ad-premium sz-300x250">' + META() +
          '<div class="brand">' + SVG.shield + 'AdBlocker™ Pro Premium</div>' +
          '<h3>Trött på reklam? Uppgradera till ännu mer.</h3>' +
          '<ul><li>Annonser i 4K HDR</li><li>Prioriterad popup-leverans</li><li>Support via annons</li><li>Blockerar 0 % fler annonser</li></ul>' +
          '<button type="button" class="btn js-cta">Prova gratis i 30 dagar</button>' +
          '<p class="fine">Därefter 999 kr/vecka. Uppsägning sker via fax.</p>' +
          '</div>'
        );
        return wire(el, ctx, 'Premium aktiverat! Här är dina 2 exklusiva bonusannonser.', 1);
      }
    }
  ];

  /* ---------------- Banderoll i nederkant ---------------- */
  const TICKER = {
    build(ctx) {
      const items = [
        '<b>Kontorsgiganten:</b> Grafräknare 89:-',
        '<b>Lidel:</b> Gratis energidryck* till alla elever',
        '<b>Studentflak 2027:</b> Få platser kvar',
        '<b>Skolplattan:</b> Ditt schema har ändrats (igen)',
        '<b>Uppsatsfix:</b> Hela uppsatsen på 4 sekunder',
        '<b>Studielån Express:</b> Låna till lunchen idag',
        '<b>Fyndhörnan:</b> Begagnad gympapåse 299:-'
      ].join(' &nbsp;•&nbsp; ');
      return ctx.html(
        '<div><span class="lbl">ANNONS</span><div class="view"><div class="track"><span>' + items + '</span><span>' + items + '</span></div></div>' +
        '<button type="button" class="ac-ticker-close">Stäng ×</button></div>'
      );
    }
  };

  global.AdChaosAds = ADS;
  global.AdChaosTicker = TICKER;
})(typeof window !== 'undefined' ? window : this);
