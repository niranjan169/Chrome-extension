function formatTime(ms) {
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / (1000 * 60)) % 60;
  const h = Math.floor(ms / (1000 * 60 * 60));
  return `${h}h ${m}m ${s}s`;
}

document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('timeList');
  const clearBtn = document.getElementById('clearBtn');

  chrome.storage.local.get('totalTimes', (data) => {
    const times = data.totalTimes || {};
    const entries = Object.entries(times).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
      list.innerHTML = "<li>No data yet.</li>";
      return;
    }

    entries.forEach(([domain, time]) => {
      const li = document.createElement('li');
      li.textContent = `${domain}: ${formatTime(time)}`;
      list.appendChild(li);
    });
  });

  clearBtn.addEventListener('click', () => {
    chrome.storage.local.set({ totalTimes: {} }, () => location.reload());
  });
});
