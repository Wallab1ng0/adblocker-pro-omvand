/* popup.js — kontrollpanelen i tilläggets popup.
   Sparar inställningar i chrome.storage; alla flikar lyssnar på ändringarna. */
const DEFAULTS = { enabled: false, intensity: 'kaos', hydra: true, dodge: true, sound: true, blockedCount: 0 };
let settings = Object.assign({}, DEFAULTS);

const $ = (id) => document.getElementById(id);
const enabledChk = $('enabledChk');
const hydraChk = $('hydraChk');
const dodgeChk = $('dodgeChk');
const soundChk = $('soundChk');
const msgBox = $('msgBox');
const levelBtns = document.querySelectorAll('.seg button');

const LEVEL_TEXT = {
  lagom: 'En annons var 2,2:e sekund.',
  kaos: 'En annons var 0,8:e sekund.',
  hardsmalta: 'En annons var 0,3:e sekund. Lycka till.'
};

function render() {
  enabledChk.checked = settings.enabled;
  hydraChk.checked = settings.hydra;
  dodgeChk.checked = settings.dodge;
  soundChk.checked = settings.sound;
  document.querySelector('.hero').classList.toggle('on', settings.enabled);
  $('statusTitle').textContent = settings.enabled ? 'Skyddet är PÅ' : 'Skyddet är av';
  $('statusSub').textContent = settings.enabled ? LEVEL_TEXT[settings.intensity] : 'Internet är tyvärr lugnt just nu.';
  $('blockedCount').textContent = String(settings.blockedCount || 0);
  levelBtns.forEach((b) => b.classList.toggle('selected', b.dataset.level === settings.intensity));
}

function sendToActiveTab(payload, successMsg) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab || tab.id == null) return;
    chrome.tabs.sendMessage(tab.id, payload, (res) => {
      if (chrome.runtime.lastError || !res) {
        msgBox.textContent = 'Öppna en vanlig webbsida (t.ex. svt.se) — tillägg kan inte köras här. Ladda om sidan om du nyss installerade.';
        $('activeCount').textContent = '–';
        return;
      }
      if (successMsg !== undefined) msgBox.textContent = successMsg;
      if (res.stats) $('activeCount').textContent = String(res.stats.active);
    });
  });
}

// blockedCount sparas inte härifrån — den ägs av background.js
function save(extra, successMsg) {
  const data = {
    enabled: settings.enabled,
    intensity: settings.intensity,
    hydra: settings.hydra,
    dodge: settings.dodge,
    sound: settings.sound
  };
  chrome.storage.local.set(Object.assign(data, extra || {}), () => {
    render();
    // Liten fördröjning så att fliken hunnit reagera innan vi läser statistiken
    setTimeout(() => sendToActiveTab({ type: 'PING' }, successMsg), 150);
  });
}

chrome.storage.local.get(DEFAULTS, (stored) => {
  settings = Object.assign({}, DEFAULTS, stored);
  render();
  sendToActiveTab({ type: 'PING' });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.blockedCount) {
    settings.blockedCount = changes.blockedCount.newValue;
    render();
  }
});

// Uppdatera "Aktiva i fliken" medan popupen är öppen
setInterval(() => sendToActiveTab({ type: 'PING' }), 1000);

enabledChk.addEventListener('change', () => {
  settings.enabled = enabledChk.checked;
  save(null, settings.enabled ? 'Skyddar dig mot ett lugnt internet …' : 'Pausat. Befintliga annonser stannar kvar för mysfaktorn.');
});

levelBtns.forEach((b) => b.addEventListener('click', () => {
  settings.intensity = b.dataset.level;
  save();
}));

hydraChk.addEventListener('change', () => { settings.hydra = hydraChk.checked; save(); });
dodgeChk.addEventListener('change', () => { settings.dodge = dodgeChk.checked; save(); });
soundChk.addEventListener('change', () => { settings.sound = soundChk.checked; save(); });

$('spawnBtn').addEventListener('click', () => sendToActiveTab({ type: 'SPAWN_ONE' }));

$('clearBtn').addEventListener('click', () => {
  settings.enabled = false;
  // clearNonce ändras varje gång → alla flikar rensar sina annonser
  save({ clearNonce: Date.now() }, 'Okej då, rensar bara för juryn …');
});

$('resetBtn').addEventListener('click', () => {
  chrome.storage.local.set({ blockedCount: 0 });
  chrome.action.setBadgeText({ text: '' });
});
