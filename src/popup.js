document.addEventListener("DOMContentLoaded", () => {

  chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabs) => {
    if (!tabs || !tabs[0] || !tabs[0].url) return;

    const hostname = new URL(tabs[0].url).hostname;

    // Set header values
    const siteName = document.getElementById("site-name");
    const siteIcon = document.getElementById("site-icon");

    if (siteName) siteName.innerText = hostname;
    if (siteIcon) {
      siteIcon.src = "https://www.google.com/s2/favicons?domain=" + hostname + "&sz=32";
    }



    chrome.storage.local.get([hostname], (data) => {
      const stats = data[hostname] || { today: 0, week: 0, all: 0 };

      document.getElementById("today").innerText = format(stats.today);
      document.getElementById("week").innerText = format(stats.week);
      document.getElementById("all").innerText = format(stats.all);


      const started = stats.started || Date.now();

      const startedDate = new Date(started).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric"
      });

      const startedElem = document.getElementById("site-started");
      if (startedElem) startedElem.innerText = "Tracking since " + startedDate;

    });
  });

});

function format(ms) {
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${h}h ${m}m ${s}s`;
}
