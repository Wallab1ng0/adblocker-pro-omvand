/* =========================================================================
   background.js — service worker som äger räknaren "Blockerade"
   Flera flikar kan skapa annonser samtidigt. Genom att köa uppdateringarna här
   försvinner inga minskningar, och ikonens badge visar det (negativa) antalet.
   ========================================================================= */
let queue = Promise.resolve();

function formatBadge(n) {
  if (!n) return '';
  if (n <= -1000) return Math.round(n / 1000) + 'k';
  return String(n);
}

function updateBadge(n) {
  chrome.action.setBadgeBackgroundColor({ color: '#d93025' });
  chrome.action.setBadgeText({ text: formatBadge(n) });
}

chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.type !== 'AD_SPAWNED') return;
  queue = queue
    .then(() => chrome.storage.local.get({ blockedCount: 0 }))
    .then((stored) => {
      const next = (stored.blockedCount || 0) - 1;
      updateBadge(next);
      return chrome.storage.local.set({ blockedCount: next });
    })
    .catch(() => {});
});

chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get({ blockedCount: 0 }, (s) => updateBadge(s.blockedCount));
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get({ blockedCount: 0 }, (s) => updateBadge(s.blockedCount));
});
