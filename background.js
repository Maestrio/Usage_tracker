// Background service worker for tracking Gmail and LinkedIn visits

const SITES = {
  GMAIL: 'mail.google.com',
  LINKEDIN: 'linkedin.com'
};

// Check if URL matches tracked sites
function isTrackedSite(url) {
  if (!url) return null;
  if (url.includes(SITES.GMAIL)) return 'gmail';
  if (url.includes(SITES.LINKEDIN)) return 'linkedin';
  return null;
}

// Get Poland timezone date string
function getPolandDateString() {
  const now = new Date();
  const polandTime = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
  return polandTime; // Returns YYYY-MM-DD
}

// Get Poland timezone time string
function getPolandTimeString() {
  const now = new Date();
  return new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Europe/Warsaw',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(now);
}

// Initialize storage with default values
async function initializeStorage() {
  const data = await chrome.storage.local.get(['settings', 'isOnboarded']);

  if (!data.settings) {
    await chrome.storage.local.set({
      settings: {
        threshold: 2,
        penaltyAmount: 50,
        currency: 'PLN',
        notificationMethod: 'webhook', // 'email' or 'webhook'
        webhookUrl: '',
        partnerEmail: '',
        partnerName: '',
        trackingEnabled: true
      }
    });
  }

  // Show onboarding if not completed
  if (!data.isOnboarded) {
    chrome.tabs.create({ url: 'onboarding.html' });
  }
}

// Get or create today's data
async function getTodayData() {
  const today = getPolandDateString();
  const result = await chrome.storage.local.get(['currentDate', 'todayStats', 'visitHistory']);

  // If date changed, reset daily stats
  if (result.currentDate !== today) {
    const newStats = {
      gmail: 0,
      linkedin: 0,
      total: 0,
      amountOwed: 0
    };

    // Save previous day's data to history
    if (result.currentDate && result.todayStats) {
      const history = result.visitHistory || {};
      history[result.currentDate] = result.todayStats;
      await chrome.storage.local.set({
        visitHistory: history,
        currentDate: today,
        todayStats: newStats
      });
    } else {
      await chrome.storage.local.set({
        currentDate: today,
        todayStats: newStats
      });
    }

    return newStats;
  }

  return result.todayStats || {
    gmail: 0,
    linkedin: 0,
    total: 0,
    amountOwed: 0
  };
}

// Update stats when a tracked site is visited
async function recordVisit(site) {
  const settings = (await chrome.storage.local.get('settings')).settings;

  if (!settings.trackingEnabled) {
    return;
  }

  const stats = await getTodayData();
  const today = getPolandDateString();

  // Increment counters
  stats[site]++;
  stats.total++;

  // Calculate amount owed
  if (stats.total > settings.threshold) {
    const excessVisits = stats.total - settings.threshold;
    stats.amountOwed = excessVisits * settings.penaltyAmount;

    // Send notification to accountability partner
    await sendAccountabilityNotification(site, stats, settings);
  }

  // Save updated stats
  await chrome.storage.local.set({
    todayStats: stats,
    currentDate: today
  });

  // Show browser notification
  const siteName = site === 'gmail' ? 'Gmail' : 'LinkedIn';
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: 'Visit Recorded',
    message: `${siteName} visit #${stats[site]} recorded. Total today: ${stats.total}${stats.amountOwed > 0 ? `. You owe: ${stats.amountOwed} ${settings.currency}` : ''}`
  });
}

// Send notification to accountability partner
async function sendAccountabilityNotification(site, stats, settings) {
  const siteName = site === 'gmail' ? 'Gmail' : 'LinkedIn';
  const time = getPolandTimeString();
  const date = getPolandDateString();

  const message = {
    date: date,
    time: time,
    site: siteName,
    visitNumber: stats.total,
    excessVisits: stats.total - settings.threshold,
    amountOwed: stats.amountOwed,
    currency: settings.currency
  };

  if (settings.notificationMethod === 'webhook' && settings.webhookUrl) {
    try {
      await fetch(settings.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: `🚨 Accountability Alert!\n\n` +
                `Date: ${message.date}\n` +
                `Time: ${message.time}\n` +
                `Site: ${message.site}\n` +
                `Visit #${message.visitNumber} (${message.excessVisits} over limit)\n` +
                `Amount owed: ${message.amountOwed} ${message.currency}\n\n` +
                `Keep up the accountability! 💪`,
          ...message
        })
      });
    } catch (error) {
      console.error('Failed to send webhook notification:', error);
    }
  }

  // Store notification in history
  const notificationHistory = (await chrome.storage.local.get('notificationHistory')).notificationHistory || [];
  notificationHistory.push({
    ...message,
    timestamp: Date.now()
  });

  // Keep only last 30 notifications
  if (notificationHistory.length > 30) {
    notificationHistory.shift();
  }

  await chrome.storage.local.set({ notificationHistory });
}

// Set up alarm for midnight reset (Poland timezone)
async function setupMidnightAlarm() {
  // Clear existing alarms
  await chrome.alarms.clearAll();

  // Calculate next midnight in Poland timezone
  const now = new Date();
  const polandNow = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Warsaw' }));
  const nextMidnight = new Date(polandNow);
  nextMidnight.setHours(24, 0, 0, 0);

  const minutesUntilMidnight = (nextMidnight - polandNow) / 1000 / 60;

  // Set alarm for midnight, then repeat every 24 hours
  chrome.alarms.create('midnightReset', {
    delayInMinutes: minutesUntilMidnight,
    periodInMinutes: 24 * 60
  });
}

// Handle alarm events
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'midnightReset') {
    // Force date check and reset
    await getTodayData();
  }
});

// Track tab updates and navigation
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const site = isTrackedSite(tab.url);
    if (site) {
      await recordVisit(site);
    }
  }
});

// Track new tabs created with tracked URLs
chrome.tabs.onCreated.addListener(async (tab) => {
  if (tab.url) {
    const site = isTrackedSite(tab.url);
    if (site) {
      await recordVisit(site);
    }
  }
});

// Initialize on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await initializeStorage();
    await setupMidnightAlarm();
  } else if (details.reason === 'update') {
    await setupMidnightAlarm();
  }
});

// Initialize on startup
chrome.runtime.onStartup.addListener(async () => {
  await getTodayData(); // Check if date changed
  await setupMidnightAlarm();
});

// Initialize immediately
initializeStorage();
setupMidnightAlarm();
