// Popup script for displaying stats and handling user interactions

// Load and display current stats
async function loadStats() {
  try {
    const data = await chrome.storage.local.get(['todayStats', 'currentDate', 'settings']);
    const stats = data.todayStats || { gmail: 0, linkedin: 0, total: 0, amountOwed: 0 };
    const settings = data.settings || { threshold: 2, penaltyAmount: 50, currency: 'PLN', trackingEnabled: true };

    // Update date
    document.getElementById('currentDate').textContent = formatDate(data.currentDate);

    // Update counts
    document.getElementById('gmailCount').textContent = stats.gmail;
    document.getElementById('linkedinCount').textContent = stats.linkedin;
    document.getElementById('totalCount').textContent = stats.total;

    // Update threshold
    document.getElementById('threshold').textContent = settings.threshold;

    // Update status indicator
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');

    if (stats.total <= settings.threshold) {
      statusIndicator.className = 'status-indicator';
      statusText.textContent = 'Within limit';
    } else if (stats.total <= settings.threshold + 2) {
      statusIndicator.className = 'status-indicator warning';
      statusText.textContent = 'Over limit';
    } else {
      statusIndicator.className = 'status-indicator danger';
      statusText.textContent = 'Way over limit!';
    }

    // Update amount owed
    const amountCard = document.getElementById('amountCard');
    const amountOwed = document.getElementById('amountOwed');
    const amountDetail = document.getElementById('amountDetail');

    if (stats.amountOwed > 0) {
      amountCard.classList.add('has-debt');
      amountOwed.textContent = `${stats.amountOwed} ${settings.currency}`;
      const excessVisits = stats.total - settings.threshold;
      amountDetail.textContent = `${excessVisits} excess visit${excessVisits !== 1 ? 's' : ''} × ${settings.penaltyAmount} ${settings.currency}`;
    } else {
      amountCard.classList.remove('has-debt');
      amountOwed.textContent = `0 ${settings.currency}`;
      amountDetail.textContent = 'No excess visits';
    }

    // Update partner info
    if (settings.partnerName) {
      document.getElementById('partnerName').textContent = settings.partnerName;
    } else {
      document.getElementById('partnerName').textContent = 'Not set';
    }

    // Update tracking toggle
    document.getElementById('trackingToggle').checked = settings.trackingEnabled;

  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Format date for display
function formatDate(dateString) {
  if (!dateString) return 'Today';

  const date = new Date(dateString);
  const today = new Date();
  const polandToday = new Date(today.toLocaleString('en-US', { timeZone: 'Europe/Warsaw' }));

  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Europe/Warsaw'
  };

  return date.toLocaleDateString('en-US', options);
}

// Handle reset button
document.getElementById('resetBtn').addEventListener('click', async () => {
  if (confirm('Are you sure you want to reset today\'s stats? This cannot be undone.')) {
    await chrome.storage.local.set({
      todayStats: {
        gmail: 0,
        linkedin: 0,
        total: 0,
        amountOwed: 0
      }
    });
    await loadStats();
  }
});

// Handle settings button
document.getElementById('settingsBtn').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

// Handle tracking toggle
document.getElementById('trackingToggle').addEventListener('change', async (e) => {
  const data = await chrome.storage.local.get('settings');
  const settings = data.settings || {};
  settings.trackingEnabled = e.target.checked;
  await chrome.storage.local.set({ settings });

  // Show notification
  const status = settings.trackingEnabled ? 'enabled' : 'disabled';
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: 'Tracking ' + status.charAt(0).toUpperCase() + status.slice(1),
    message: `Visit tracking has been ${status}.`
  });
});

// Handle history button
document.getElementById('viewHistoryBtn').addEventListener('click', async () => {
  const data = await chrome.storage.local.get(['visitHistory', 'settings']);
  const history = data.visitHistory || {};
  const settings = data.settings || { currency: 'PLN' };

  if (Object.keys(history).length === 0) {
    alert('No history available yet. Visit tracking started today!');
    return;
  }

  // Create history display
  let historyHTML = '<div style="padding: 20px;">';
  historyHTML += '<h2 style="margin-bottom: 20px; color: #667eea;">Visit History</h2>';

  // Sort dates in descending order
  const sortedDates = Object.keys(history).sort().reverse();

  sortedDates.forEach(date => {
    const stats = history[date];
    historyHTML += `
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 10px;">
        <div style="font-weight: 600; margin-bottom: 8px;">${formatDate(date)}</div>
        <div style="font-size: 13px; color: #666;">
          📧 Gmail: ${stats.gmail} | 💼 LinkedIn: ${stats.linkedin} | Total: ${stats.total}
        </div>
        ${stats.amountOwed > 0 ?
          `<div style="color: #dc3545; font-weight: 500; margin-top: 5px;">
            Owed: ${stats.amountOwed} ${settings.currency}
          </div>` : ''}
      </div>
    `;
  });

  historyHTML += '</div>';

  // Open in new tab
  const newWindow = window.open('', '_blank', 'width=500,height=600');
  newWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Visit History</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          margin: 0;
          padding: 0;
          background: white;
        }
      </style>
    </head>
    <body>
      ${historyHTML}
    </body>
    </html>
  `);
});

// Load stats on popup open
loadStats();

// Refresh stats every second
setInterval(loadStats, 1000);
