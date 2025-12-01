let currentUrl = null;
let lastStartTime = null;
let timerInterval = null;

function startTimerFor(url) {
  // stop previous timer
  stopTimer();

  currentUrl = url;
  lastStartTime = Date.now();

  timerInterval = setInterval(() => {
    if (!currentUrl) return;

    const elapsed = Date.now() - lastStartTime;

    chrome.storage.local.get([currentUrl], (data) => {
      const prev = data[currentUrl] || {
        today: 0,
        week: 0,
        all: 0,
        started: Date.now()  // track first time seen
      };
      
      prev.today += elapsed;
      prev.week += elapsed;
      prev.all += elapsed;

      // Save updated stats
      chrome.storage.local.set({ [currentUrl]: prev });
    });

    lastStartTime = Date.now();
  }, 1000);
}

function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

// Get active tab on load
chrome.tabs.query({active: true, lastFocusedWindow: true}, (tabs) => {
  if (tabs[0]) startTimerFor(new URL(tabs[0].url).hostname);
});

// Tab changed
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (tab && tab.url) {
      startTimerFor(new URL(tab.url).hostname);
    }
  });
});

// URL changed (same tab)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.url) {
    startTimerFor(new URL(changeInfo.url).hostname);
  }
});

// Window focus lost
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    stopTimer();
  } else {
    chrome.tabs.query({active: true, windowId}, (tabs) => {
      if (tabs[0] && tabs[0].url) {
        startTimerFor(new URL(tabs[0].url).hostname);
      }
    });
  }
});
