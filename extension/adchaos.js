/* =========================================================================
   AdChaos — delad annonsmotor för AdBlocker™ Pro (Omvänd Edition)

   Används av både Chrome-tillägget (content.js) och demosidan (index.html).
   Annonserna själva definieras i ads.js (window.AdChaosAds) och stylas av
   ads.css. Allt ritas i en Shadow DOM så att värdsidans CSS inte stör.

   Användning:
     const engine = AdChaos.create({
       host,                 // element som får en shadow root (måste ligga i DOM:en)
       cssHref | cssText,    // ads.css som länk, eller som text/Promise<text>
       settings,             // { hydra, dodge, sound, intensity }
       getTopOffset,         // () => px som annonserna ska hålla sig under (t.ex. verktygsfält)
       toast,                // valfri (msg, variant) => void, annars egna toasts
       onSpawn,              // anropas för varje ny annons (för "Blockerade"-räknaren)
       onChange              // ({ active, closes }) => void
     });
     engine.setRunning(true); engine.spawn(); engine.clearAll(); engine.setSettings({...});
   ========================================================================= */
(function (global) {
  'use strict';
  if (global.AdChaos) return;

  const RATES = { lagom: 2200, kaos: 800, hardsmalta: 300 };
  const MAX_ADS = 60;

  const CTA_TOASTS = [
    'Tack för ditt klick! Som tack får du en annons till.',
    'Beställningen är mottagen. Beräknad leverans: om 6–8 läsår.',
    'Klick registrerat. Algoritmen tror nu att du vill ha mer reklam.',
    'Varukorgen uppdaterad: 1 st Mer reklam.',
    'Orderbekräftelse skickad till din skolmejl (som ingen läser).'
  ];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Vissa sajter kräver Trusted Types för innerHTML — skapa en policy om det går
  let ttPolicy = null;
  try {
    if (global.trustedTypes && global.trustedTypes.createPolicy) {
      ttPolicy = global.trustedTypes.createPolicy('adchaos', { createHTML: (s) => s });
    }
  } catch (_) { /* policyn finns redan eller är inte tillåten */ }

  function setHTML(el, html) {
    el.innerHTML = ttPolicy ? ttPolicy.createHTML(html) : html;
  }

  /* ---------------------------------------------------------------------
     Ljud — syntetiserade med Web Audio API, inga ljudfiler
     --------------------------------------------------------------------- */
  function createSound(isOn) {
    let ctx = null;
    function ensure() {
      if (!isOn()) return null;
      try {
        if (!ctx) {
          const AC = global.AudioContext || global.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
        }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx.state === 'running' ? ctx : null;
      } catch (_) {
        return null;
      }
    }
    function tone(type, f0, f1, dur, vol, delay) {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    return {
      pop() { tone('sine', 320 + Math.random() * 220, 880, 0.1, 0.1); },
      boing() { tone('triangle', 190, 520, 0.26, 0.14); },
      error() { tone('sawtooth', 220, 0, 0.32, 0.06); tone('sawtooth', 277.18, 0, 0.32, 0.06); },
      jackpot() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone('square', f, 0, 0.14, 0.05, i * 0.065)); },
      horn() { tone('sawtooth', 440, 0, 0.4, 0.1); tone('sawtooth', 455, 0, 0.4, 0.1); },
      whoosh() { tone('sine', 700, 140, 0.26, 0.12); },
      ding() { tone('sine', 1318.5, 0, 0.35, 0.08); tone('sine', 1760, 0, 0.45, 0.05, 0.08); }
    };
  }

  /* ---------------------------------------------------------------------
     Motorn
     --------------------------------------------------------------------- */
  function create(opts) {
    const settings = Object.assign({ hydra: true, dodge: true, sound: true, intensity: 'kaos' }, opts.settings || {});
    const getTop = opts.getTopOffset || (() => 0);
    const sound = createSound(() => settings.sound);

    const shadow = opts.host.shadowRoot || opts.host.attachShadow({ mode: 'open' });

    // Ladda ads.css in i shadow root. Annonser väntar tills CSS:en finns, annars mäts storlekar fel.
    let cssReady = false;
    const readyPromise = new Promise((resolve) => {
      if (opts.cssHref) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = opts.cssHref;
        link.onload = link.onerror = () => resolve();
        shadow.appendChild(link);
      } else if (opts.cssText) {
        Promise.resolve(opts.cssText).then((txt) => {
          try {
            // Constructable stylesheet — påverkas inte av sidans Content-Security-Policy
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(txt);
            shadow.adoptedStyleSheets = [sheet];
          } catch (_) {
            const s = document.createElement('style');
            s.textContent = txt;
            shadow.appendChild(s);
          }
          resolve();
        }, () => resolve());
      } else {
        resolve();
      }
    }).then(() => { cssReady = true; });

    const stage = document.createElement('div');
    stage.className = 'ac-stage';
    shadow.appendChild(stage);
    const toastBox = document.createElement('div');
    toastBox.className = 'ac-toasts';
    shadow.appendChild(toastBox);

    const ads = [];
    let ticker = null;
    let closes = 0;
    let z = 10;
    let deck = [];
    let deckIdx = 0;
    let raf = null;
    let timer = null;
    let running = false;

    function emit() {
      if (opts.onChange) opts.onChange({ active: ads.length + (ticker ? 1 : 0), closes });
    }

    function toast(msg, variant) {
      if (opts.toast) { opts.toast(msg, variant || 'dark'); return; }
      const t = document.createElement('div');
      t.className = 'ac-toast ac-toast-' + (variant || 'dark');
      t.textContent = msg;
      toastBox.appendChild(t);
      while (toastBox.children.length > 4) toastBox.firstElementChild.remove();
      setTimeout(() => {
        t.classList.add('ac-toast-out');
        setTimeout(() => t.remove(), 250);
      }, 3000);
    }

    function bringToFront(el) {
      z += 1;
      if (z > 2000000000) z = 10;
      el.style.zIndex = String(z);
    }

    function place(ad) {
      ad.el.style.left = Math.round(ad.x) + 'px';
      ad.el.style.top = Math.round(ad.y) + 'px';
    }

    function bottomPad() {
      return ticker ? 52 : 10;
    }

    /* ---------- Stängningskryss: Rymnings-X + Hydra-X ---------- */
    function wireClose(btn, ad, o) {
      o = o || {};
      let dodges = 0;
      const maxDodges = o.infiniteDodge ? 999 : 4;
      if (!btn.hasAttribute('aria-label')) btn.setAttribute('aria-label', 'Stäng annons');
      btn.classList.add('ac-dodge');

      // Närmaste förälder som klipper innehåll — krysset får aldrig rymma utanför den
      const clipBox = () => {
        let n = btn.parentElement;
        while (n && n !== ad.el) {
          if (getComputedStyle(n).overflow !== 'visible') return n;
          n = n.parentElement;
        }
        return ad.el;
      };

      const dodge = () => {
        if (!o.alwaysDodge && !settings.dodge) return;
        if (dodges >= maxDodges) return;
        dodges++;
        sound.boing();
        const pad = 4;
        const clip = clipBox().getBoundingClientRect();
        const r = btn.getBoundingClientRect();
        const tf = getComputedStyle(btn).transform;
        const m = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf) : null;
        const baseL = r.left - (m ? m.m41 : 0);
        const baseT = r.top - (m ? m.m42 : 0);
        const minX = Math.max(clip.left, 0) + pad - baseL;
        const maxX = Math.min(clip.right, innerWidth) - pad - r.width - baseL;
        const minY = Math.max(clip.top, getTop()) + pad - baseT;
        const maxY = Math.min(clip.bottom, innerHeight) - pad - r.height - baseT;
        const jump = 35 + Math.random() * (o.rangeX || 140);
        let dx = (Math.random() < 0.5 ? -1 : 1) * jump;
        if (dx < minX || dx > maxX) dx = -dx;
        dx = clamp(dx, minX, maxX);
        const dy = clamp(Math.random() * (o.rangeY || 90) - 10, minY, maxY);
        btn.style.transform = 'translate(' + Math.round(dx) + 'px, ' + Math.round(dy) + 'px)';
        if (dodges === 1 && !o.silent) toast('För långsam! Krysset flyttade på sig.');
      };

      btn.addEventListener('mouseenter', dodge);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (o.alwaysDodge) {
          dodge();
          if (o.onRefuse) o.onRefuse();
          return;
        }
        closes++;
        removeAd(ad);
        if (settings.hydra) {
          sound.boing();
          toast('Hydra-X: 1 annons stängd — 2 nya öppnade.', 'danger');
          spawn();
          setTimeout(() => spawn(), 140);
        } else {
          sound.pop();
          toast('Annonsen stängdes. Fler är på väg.');
        }
        emit();
      });
    }

    /* ---------- Kontext som varje annonsmall får ---------- */
    function makeCtx(ad) {
      const ctx = {
        html(str) {
          const w = document.createElement('div');
          setHTML(w, String(str).trim());
          return w.firstElementChild;
        },
        close: (btn, o) => wireClose(btn, ad, o),
        cta(btn, msg, extra) {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            sound.jackpot();
            toast(msg || pick(CTA_TOASTS), 'gold');
            spawn();
            for (let i = 0; i < (extra || 0); i++) setTimeout(() => spawn(), 180 * (i + 1));
          });
        },
        spawn: (id) => spawn(id),
        toast,
        sound,
        later(fn, ms) {
          const t = setTimeout(fn, ms);
          ad.cleanups.push(() => clearTimeout(t));
        },
        every(fn, ms) {
          const t = setInterval(fn, ms);
          ad.cleanups.push(() => clearInterval(t));
        },
        dismiss() {
          closes++;
          removeAd(ad);
          emit();
        },
        countClose() {
          closes++;
          emit();
        },
        wobble() {
          ad.el.classList.remove('ac-wobble');
          void ad.el.offsetWidth;
          ad.el.classList.add('ac-wobble');
        }
      };
      return ctx;
    }

    /* ---------- Dra och släpp (pointer events = mus + touch) ---------- */
    function makeDraggable(ad) {
      const el = ad.el;
      let ox = 0;
      let oy = 0;
      let pid = null;
      el.addEventListener('pointerdown', (e) => {
        bringToFront(el);
        if (e.button !== 0 || e.target.closest('button, a, input, select, label, textarea')) return;
        pid = e.pointerId;
        ad.dragging = true;
        ox = e.clientX - ad.x;
        oy = e.clientY - ad.y;
        try { el.setPointerCapture(pid); } catch (_) { /* ignorera */ }
        el.classList.add('ac-dragging');
      });
      el.addEventListener('pointermove', (e) => {
        if (!ad.dragging || e.pointerId !== pid) return;
        ad.x = clamp(e.clientX - ox, 4, innerWidth - 60);
        ad.y = clamp(e.clientY - oy, getTop() + 4, innerHeight - 40);
        place(ad);
      });
      const end = (e) => {
        if (e.pointerId !== pid) return;
        ad.dragging = false;
        pid = null;
        el.classList.remove('ac-dragging');
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    }

    /* ---------- DVD-studs ---------- */
    function ensureBounce() {
      if (raf) return;
      const step = () => {
        if (!ads.some((a) => a.bouncer)) { raf = null; return; }
        const top = getTop() + 6;
        const bottom = innerHeight - bottomPad();
        const right = innerWidth - 8;
        ads.forEach((b) => {
          if (!b.bouncer || b.dragging) return;
          b.x += b.vx;
          b.y += b.vy;
          let hit = false;
          if (b.x <= 6) { b.x = 6; b.vx = Math.abs(b.vx); hit = true; }
          else if (b.x + b.w >= right) { b.x = Math.max(6, right - b.w); b.vx = -Math.abs(b.vx); hit = true; }
          if (b.y <= top) { b.y = top; b.vy = Math.abs(b.vy); hit = true; }
          else if (b.y + b.h >= bottom) { b.y = Math.max(top, bottom - b.h); b.vy = -Math.abs(b.vy); hit = true; }
          if (hit) b.el.dataset.hue = String((Number(b.el.dataset.hue || 0) + 1) % 5);
          place(b);
        });
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    /* ---------- Skapa / ta bort ---------- */
    function nextTemplate(id) {
      const list = global.AdChaosAds || [];
      if (id) return list.find((t) => t.id === id) || null;
      if (deckIdx >= deck.length) {
        // Blandad kortlek: alla annonser visas innan någon upprepas
        deck = shuffle(list.slice());
        deckIdx = 0;
      }
      return deck[deckIdx++] || null;
    }

    function positionAd(ad, anchor) {
      const top = getTop() + 8;
      const maxX = Math.max(8, innerWidth - ad.w - 8);
      const maxY = Math.max(top, innerHeight - ad.h - bottomPad());
      const jitter = () => Math.random() * 24;
      switch (anchor) {
        case 'top-left':
          ad.x = 12 + jitter(); ad.y = top + jitter(); break;
        case 'top-right':
          ad.x = maxX - jitter(); ad.y = top + jitter(); break;
        case 'bottom-right':
          ad.x = maxX - jitter(); ad.y = maxY - jitter(); break;
        case 'bottom':
          ad.x = (innerWidth - ad.w) / 2 + (Math.random() - 0.5) * 60; ad.y = maxY - jitter(); break;
        default:
          ad.x = 8 + Math.random() * (maxX - 8);
          ad.y = top + Math.random() * (maxY - top);
      }
      ad.x = clamp(ad.x, 8, maxX);
      ad.y = clamp(ad.y, top, maxY);
    }

    function spawn(id) {
      if (!cssReady) { readyPromise.then(() => spawn(id)); return; }
      if (!id && !ticker && ads.length >= 2 && Math.random() < 0.12 && global.AdChaosTicker) {
        spawnTicker();
        return;
      }
      while (ads.length >= MAX_ADS) removeAd(ads[0], true);

      const tpl = nextTemplate(id);
      if (!tpl) return;
      const ad = {
        tpl,
        el: null,
        cleanups: [],
        bouncer: Boolean(tpl.bouncer),
        x: 0,
        y: 0,
        w: 0,
        h: 0,
        vx: (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 1.4),
        vy: (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 1.4),
        dragging: false
      };

      let el;
      try {
        el = tpl.build(makeCtx(ad));
      } catch (err) {
        console.warn('[AdChaos] kunde inte bygga annons', tpl.id, err);
        return;
      }
      ad.el = el;
      el.classList.add('ac-ad', 'ac-in');
      stage.appendChild(el);
      ad.w = el.offsetWidth;
      ad.h = el.offsetHeight;
      positionAd(ad, tpl.anchor);
      place(ad);
      bringToFront(el);
      makeDraggable(ad);
      ads.push(ad);

      (sound[tpl.sound] || sound.pop)();
      if (opts.onSpawn) opts.onSpawn();
      if (ad.bouncer) ensureBounce();
      emit();
    }

    function removeAd(ad, immediate) {
      const i = ads.indexOf(ad);
      if (i !== -1) ads.splice(i, 1);
      ad.cleanups.splice(0).forEach((fn) => {
        try { fn(); } catch (_) { /* ignorera */ }
      });
      if (immediate) {
        ad.el.remove();
      } else {
        ad.el.classList.add('ac-out');
        setTimeout(() => ad.el.remove(), 160);
      }
      emit();
    }

    function spawnTicker() {
      if (ticker) return;
      const ctx = makeCtx({ el: null, cleanups: [] });
      const bar = global.AdChaosTicker.build(ctx);
      bar.classList.add('ac-ticker-wrap');
      const closeBtn = bar.querySelector('.ac-ticker-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closes++;
          bar.remove();
          ticker = null;
          if (settings.hydra) {
            sound.boing();
            toast('Hydra-X: du stängde bannern — här kommer 2 fönster istället.', 'danger');
            spawn();
            setTimeout(() => spawn(), 150);
          }
          emit();
        });
      }
      shadow.appendChild(bar);
      ticker = bar;
      sound.pop();
      if (opts.onSpawn) opts.onSpawn();
      emit();
    }

    function clearAll() {
      while (ads.length) removeAd(ads[ads.length - 1], true);
      if (ticker) { ticker.remove(); ticker = null; }
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      emit();
    }

    function restartTimer() {
      if (timer) clearInterval(timer);
      timer = null;
      if (running) {
        timer = setInterval(() => {
          // Spara på datorn: skapa inga annonser i flikar man inte tittar på
          if (!document.hidden) spawn();
        }, RATES[settings.intensity] || 800);
      }
    }

    return {
      spawn,
      clearAll,
      toast,
      sound,
      setRunning(on, spawnNow) {
        const was = running;
        running = Boolean(on);
        restartTimer();
        if (running && !was && spawnNow !== false) {
          spawn();
          setTimeout(() => { if (running) spawn(); }, 260);
        }
      },
      isRunning: () => running,
      setSettings(next) {
        const oldIntensity = settings.intensity;
        Object.assign(settings, next || {});
        if (settings.intensity !== oldIntensity) restartTimer();
      },
      stats: () => ({ active: ads.length + (ticker ? 1 : 0), closes })
    };
  }

  global.AdChaos = { create, RATES };
})(typeof window !== 'undefined' ? window : this);
