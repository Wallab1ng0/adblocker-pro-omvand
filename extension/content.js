/* =========================================================================
   content.js — kör AdChaos-motorn på vanliga webbsidor
   Inställningar läses från chrome.storage och alla flikar lyssnar på ändringar,
   så av/på, skyddsnivå och Panik-rensa gäller i alla öppna flikar.
   ========================================================================= */
(function () {
  'use strict';
  if (window.__ADBLOCKER_OMVAND_LOADED__) return;
  window.__ADBLOCKER_OMVAND_LOADED__ = true;

  const DEFAULTS = { enabled: false, intensity: 'kaos', hydra: true, dodge: true, sound: true };
  let cfg = Object.assign({}, DEFAULTS);
  let engine = null;
  let host = null;

  function ensureEngine() {
    if (engine) {
      if (!host.isConnected) document.documentElement.appendChild(host);
      return engine;
    }
    host = document.createElement('div');
    host.id = 'adblocker-omvand-host';
    // CSSOM (inte style-attribut) så att sidans Content-Security-Policy inte blockerar
    host.style.setProperty('position', 'fixed', 'important');
    host.style.setProperty('inset', '0', 'important');
    host.style.setProperty('pointer-events', 'none', 'important');
    host.style.setProperty('z-index', '2147483647', 'important');
    document.documentElement.appendChild(host);

    engine = window.AdChaos.create({
      host,
      cssText: fetch(chrome.runtime.getURL('ads.css')).then((r) => r.text()),
      settings: cfg,
      onSpawn: reportSpawn
    });
    return engine;
  }

  function reportSpawn() {
    // background.js köar räknaren så att flera flikar inte skriver över varandra
    try {
      chrome.runtime.sendMessage({ type: 'AD_SPAWNED' }, () => void chrome.runtime.lastError);
    } catch (_) { /* tillägget laddades om — ignorera */ }
  }

  function apply(startNow) {
    if (!cfg.enabled && !engine) return; // skapa inget förrän det behövs
    const e = ensureEngine();
    e.setSettings({ hydra: cfg.hydra, dodge: cfg.dodge, sound: cfg.sound, intensity: cfg.intensity });
    e.setRunning(cfg.enabled, startNow);
  }

  chrome.storage.local.get(DEFAULTS, (stored) => {
    cfg = Object.assign({}, DEFAULTS, stored);
    // Starta bara direkt i fliken man tittar på; bakgrundsflikar startar när de visas
    apply(!document.hidden);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    const wasEnabled = cfg.enabled;
    Object.keys(DEFAULTS).forEach((key) => {
      if (changes[key]) cfg[key] = changes[key].newValue;
    });
    if (changes.clearNonce && engine) {
      engine.clearAll();
      engine.toast('Okej då, rensar bara för juryn …', 'success');
    }
    apply(!wasEnabled && cfg.enabled && !document.hidden);
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg) return;
    if (msg.type === 'SPAWN_ONE') ensureEngine().spawn();
    const stats = engine ? engine.stats() : { active: 0, closes: 0 };
    sendResponse({ ok: true, stats });
  });
})();
