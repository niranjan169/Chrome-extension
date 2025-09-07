let currentDomain = null;
let startTime = null;
let totalTimes = {};
const blockedSites = ["youtube.com", "instagram.com", "twitter.com", "facebook.com"];

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get("totalTimes", d => { if (d.totalTimes) totalTimes = d.totalTimes; });
});

function getDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return null; }
}

function stopTracking() {
  if (!currentDomain || !startTime) return;
  const duration = Date.now() - startTime;
  totalTimes[currentDomain] = (totalTimes[currentDomain] || 0) + duration;
  chrome.storage.local.set({ totalTimes });
  currentDomain = null; startTime = null;
}

function startTracking(url, tabId) {
  const domain = getDomain(url);
  if (!domain) return;
  currentDomain = domain;
  startTime = Date.now();
  if (blockedSites.includes(domain)) {
    chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"]
    });
  }
}


chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.status === 'complete' && tab.active && tab.url) {
    stopTracking();
    startTracking(tab.url, tabId);
  }
});


chrome.webNavigation.onHistoryStateUpdated.addListener(details => {
  chrome.tabs.get(details.tabId, tab => {
    if (tab && tab.url) {
      stopTracking();
      startTracking(tab.url, details.tabId);
    }
  });
});


chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.tabs.get(tabId, tab => {
    if (tab && tab.url) { stopTracking(); startTracking(tab.url, tabId); }
  });
});

chrome.windows.onFocusChanged.addListener(wid => {
  if (wid === chrome.windows.WINDOW_ID_NONE) stopTracking();
});

chrome.runtime.onSuspend.addListener(stopTracking);
