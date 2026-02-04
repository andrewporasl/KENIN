let currentUrl = null;
let lastStartTime = null;
let timerInterval = null;


function getWeekString() {
  const d = new Date();
  const year = d.getFullYear();
  const oneJan = new Date(year, 0, 1);
  const week = Math.ceil((((d - oneJan) / 86400000) + oneJan.getDay() + 1) / 7);
  return `${year}-W${week}`;
}

function startTimerFor(url) {
  // stop previous timer
  stopTimer();

  currentUrl = url;
  lastStartTime = Date.now();

  timerInterval = setInterval(() => {
    const capturedUrl = currentUrl;
    if (!capturedUrl) return;

    const elapsed = Date.now() - lastStartTime;

    chrome.storage.local.get([capturedUrl], (data) => {

      const todayStr = new Date().toDateString();
      const weekStr = getWeekString();
      const prev = data[capturedUrl] || {
        today: 0,
        week: 0,
        all: 0,
        started: Date.now(),  // track first time seen
        lastUpdatedDay: todayStr,
        lastUpdatedWeek: weekStr
      };


      if (prev.lastUpdatedDay !== todayStr) {
        prev.today = 0;
        prev.lastUpdatedDay = todayStr;
      }

      if (prev.lastUpdatedWeek !== weekStr) {
        prev.week = 0;
        prev.lastUpdatedWeek = weekStr;
      }

      prev.today += elapsed;
      prev.week += elapsed;
      prev.all += elapsed;

      // Save updated stats
      chrome.storage.local.set({ [capturedUrl]: prev });
    });

    lastStartTime = Date.now();
  }, 1000);
}

function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

// Get active tab on load
chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabs) => {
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
    chrome.tabs.query({ active: true, windowId }, (tabs) => {
      if (tabs[0] && tabs[0].url) {
        startTimerFor(new URL(tabs[0].url).hostname);
      }
    });
  }
});
