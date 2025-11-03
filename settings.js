// Settings page script

// Load current settings
async function loadSettings() {
  try {
    const data = await chrome.storage.local.get(['settings', 'visitHistory', 'todayStats']);
    const settings = data.settings || {
      threshold: 2,
      penaltyAmount: 50,
      currency: 'PLN',
      notificationMethod: 'webhook',
      webhookUrl: '',
      partnerEmail: '',
      partnerName: '',
      trackingEnabled: true
    };

    // Populate form fields
    document.getElementById('threshold').value = settings.threshold;
    document.getElementById('penaltyAmount').value = settings.penaltyAmount;
    document.getElementById('currency').value = settings.currency;
    document.getElementById('trackingEnabled').checked = settings.trackingEnabled;
    document.getElementById('partnerName').value = settings.partnerName || '';
    document.getElementById('notificationMethod').value = settings.notificationMethod;
    document.getElementById('webhookUrl').value = settings.webhookUrl || '';
    document.getElementById('partnerEmail').value = settings.partnerEmail || '';

    // Show/hide notification method fields
    toggleNotificationFields(settings.notificationMethod);

    // Load stats summary
    loadStatsSummary(data.visitHistory, data.todayStats, settings);

  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

// Load statistics summary
function loadStatsSummary(history, todayStats, settings) {
  const historyData = history || {};
  const today = todayStats || { total: 0, amountOwed: 0 };

  // Calculate total days
  const totalDays = Object.keys(historyData).length + (today.total > 0 ? 1 : 0);
  document.getElementById('totalDays').textContent = totalDays;

  // Calculate total visits
  let totalVisits = today.total;
  Object.values(historyData).forEach(day => {
    totalVisits += day.total || 0;
  });
  document.getElementById('totalVisits').textContent = totalVisits;

  // Calculate total amount owed
  let totalOwed = today.amountOwed || 0;
  Object.values(historyData).forEach(day => {
    totalOwed += day.amountOwed || 0;
  });
  document.getElementById('totalOwed').textContent = `${totalOwed} ${settings.currency}`;
}

// Toggle notification method fields
function toggleNotificationFields(method) {
  const webhookGroup = document.getElementById('webhookGroup');
  const emailGroup = document.getElementById('emailGroup');

  if (method === 'webhook') {
    webhookGroup.style.display = 'block';
    emailGroup.style.display = 'none';
  } else {
    webhookGroup.style.display = 'none';
    emailGroup.style.display = 'block';
  }
}

// Handle notification method change
document.getElementById('notificationMethod').addEventListener('change', (e) => {
  toggleNotificationFields(e.target.value);
});

// Handle form submission
document.getElementById('settingsForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const settings = {
    threshold: parseInt(document.getElementById('threshold').value),
    penaltyAmount: parseInt(document.getElementById('penaltyAmount').value),
    currency: document.getElementById('currency').value,
    trackingEnabled: document.getElementById('trackingEnabled').checked,
    partnerName: document.getElementById('partnerName').value,
    notificationMethod: document.getElementById('notificationMethod').value,
    webhookUrl: document.getElementById('webhookUrl').value,
    partnerEmail: document.getElementById('partnerEmail').value
  };

  // Validate
  if (settings.notificationMethod === 'webhook' && settings.webhookUrl && !isValidUrl(settings.webhookUrl)) {
    alert('Please enter a valid webhook URL');
    return;
  }

  if (settings.notificationMethod === 'email' && settings.partnerEmail && !isValidEmail(settings.partnerEmail)) {
    alert('Please enter a valid email address');
    return;
  }

  try {
    await chrome.storage.local.set({ settings });

    // Show success message
    showSuccessMessage('Settings saved successfully!');

  } catch (error) {
    console.error('Error saving settings:', error);
    alert('Failed to save settings. Please try again.');
  }
});

// Test notification
document.getElementById('testNotification').addEventListener('click', async () => {
  const settings = {
    notificationMethod: document.getElementById('notificationMethod').value,
    webhookUrl: document.getElementById('webhookUrl').value,
    partnerEmail: document.getElementById('partnerEmail').value,
    partnerName: document.getElementById('partnerName').value,
    currency: document.getElementById('currency').value
  };

  if (settings.notificationMethod === 'webhook' && !settings.webhookUrl) {
    alert('Please enter a webhook URL first');
    return;
  }

  if (settings.notificationMethod === 'webhook' && !isValidUrl(settings.webhookUrl)) {
    alert('Please enter a valid webhook URL');
    return;
  }

  if (settings.notificationMethod === 'email') {
    alert('Email notifications are not yet implemented. Please use webhooks instead.');
    return;
  }

  try {
    const testMessage = {
      text: `🧪 Test Notification\n\n` +
            `This is a test notification from Gmail & LinkedIn Accountability Tracker.\n` +
            `If you receive this, your webhook is configured correctly!\n\n` +
            `Accountability Partner: ${settings.partnerName || 'Not set'}\n` +
            `Currency: ${settings.currency}`,
      date: new Date().toLocaleDateString('en-CA'),
      time: new Date().toLocaleTimeString('pl-PL'),
      site: 'Test',
      visitNumber: 3,
      excessVisits: 1,
      amountOwed: 50,
      currency: settings.currency
    };

    const response = await fetch(settings.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testMessage)
    });

    if (response.ok) {
      showSuccessMessage('Test notification sent successfully! Check your webhook destination.');
    } else {
      alert(`Failed to send test notification. Status: ${response.status}`);
    }
  } catch (error) {
    console.error('Error sending test notification:', error);
    alert('Failed to send test notification. Please check your webhook URL.');
  }
});

// Export data
document.getElementById('exportData').addEventListener('click', async () => {
  const data = await chrome.storage.local.get(['visitHistory', 'todayStats', 'settings', 'currentDate']);

  const exportData = {
    exportDate: new Date().toISOString(),
    settings: data.settings,
    currentDate: data.currentDate,
    todayStats: data.todayStats,
    history: data.visitHistory
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `accountability-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showSuccessMessage('Data exported successfully!');
});

// Clear all data
document.getElementById('clearData').addEventListener('click', async () => {
  if (!confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
    return;
  }

  if (!confirm('Really? This will delete all visit history, stats, and settings!')) {
    return;
  }

  try {
    await chrome.storage.local.clear();
    await chrome.storage.local.set({
      settings: {
        threshold: 2,
        penaltyAmount: 50,
        currency: 'PLN',
        notificationMethod: 'webhook',
        webhookUrl: '',
        partnerEmail: '',
        partnerName: '',
        trackingEnabled: true
      },
      isOnboarded: true
    });

    showSuccessMessage('All data cleared successfully!');
    setTimeout(() => location.reload(), 1500);

  } catch (error) {
    console.error('Error clearing data:', error);
    alert('Failed to clear data. Please try again.');
  }
});

// Webhook help modal
const webhookModal = document.getElementById('webhookModal');
const webhookHelpLink = document.getElementById('webhookHelp');
const closeModal = document.getElementsByClassName('close')[0];

webhookHelpLink.addEventListener('click', (e) => {
  e.preventDefault();
  webhookModal.style.display = 'block';
});

closeModal.addEventListener('click', () => {
  webhookModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
  if (e.target === webhookModal) {
    webhookModal.style.display = 'none';
  }
});

// Utility functions
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function showSuccessMessage(message) {
  // Create success message element if it doesn't exist
  let successDiv = document.querySelector('.success-message');
  if (!successDiv) {
    successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    document.querySelector('.content').insertBefore(successDiv, document.querySelector('.content').firstChild);
  }

  successDiv.textContent = message;
  successDiv.classList.add('show');

  setTimeout(() => {
    successDiv.classList.remove('show');
  }, 3000);
}

// Load settings on page load
loadSettings();
