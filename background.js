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

  // Only initialize if nothing exists (first time install)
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
        trackingEnabled: true,
        // EmailJS configuration
        emailJsServiceId: '',
        emailJsTemplateId: '',
        emailJsPublicKey: '',
        fromEmail: ''
      },
      isOnboarded: false // Will be set to true when onboarding completes
    });
  }

  // Show onboarding ONLY if explicitly not onboarded (not undefined)
  // This prevents opening onboarding on every service worker reload
  if (data.isOnboarded === false) {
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
  console.log('Recording visit to:', site);

  const settings = (await chrome.storage.local.get('settings')).settings;

  if (!settings) {
    console.error('Settings not found, cannot record visit');
    return;
  }

  if (!settings.trackingEnabled) {
    console.log('Tracking is disabled');
    return;
  }

  const stats = await getTodayData();
  const today = getPolandDateString();

  // Increment counters
  stats[site]++;
  stats.total++;

  console.log('Updated stats:', stats);

  // Calculate amount owed
  if (stats.total > settings.threshold) {
    const excessVisits = stats.total - settings.threshold;
    stats.amountOwed = excessVisits * settings.penaltyAmount;

    console.log('Over threshold! Sending notification...');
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

// Send email notification using EmailJS
async function sendEmailNotification(message, settings) {
  if (!settings.emailJsServiceId || !settings.emailJsTemplateId || !settings.emailJsPublicKey) {
    console.error('EmailJS not configured');
    return false;
  }

  if (!settings.partnerEmail) {
    console.error('Partner email not configured');
    return false;
  }

  const emailParams = {
    to_email: settings.partnerEmail,
    to_name: settings.partnerName || 'Accountability Partner',
    from_email: settings.fromEmail || 'noreply@accountability.tracker',
    date: message.date,
    time: message.time,
    site: message.site,
    visit_number: message.visitNumber,
    excess_visits: message.excessVisits,
    amount_owed: message.amountOwed,
    currency: message.currency,
    message: `🚨 Accountability Alert!\n\n` +
             `Date: ${message.date}\n` +
             `Time: ${message.time}\n` +
             `Site: ${message.site}\n` +
             `Visit #${message.visitNumber} (${message.excessVisits} over limit)\n` +
             `Amount owed: ${message.amountOwed} ${message.currency}\n\n` +
             `Keep up the accountability! 💪`
  };

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: settings.emailJsServiceId,
        template_id: settings.emailJsTemplateId,
        user_id: settings.emailJsPublicKey,
        template_params: emailParams
      })
    });

    if (response.ok) {
      console.log('Email notification sent successfully');
      return true;
    } else {
      console.error('Failed to send email:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.error('Failed to send email notification:', error);
    return false;
  }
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

  // Send notification based on method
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
  } else if (settings.notificationMethod === 'email') {
    await sendEmailNotification(message, settings);
  }

  // Store notification in history
  const notificationHistory = (await chrome.storage.local.get('notificationHistory')).notificationHistory || [];
  notificationHistory.push({
    ...message,
    timestamp: Date.now(),
    method: settings.notificationMethod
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
  // Only track when page is fully loaded
  if (changeInfo.status === 'complete' && tab.url) {
    console.log('Tab updated:', tab.url);
    const site = isTrackedSite(tab.url);
    if (site) {
      console.log('Tracked site detected:', site);
      await recordVisit(site);
    }
  }
});

// Track new tabs created with tracked URLs
chrome.tabs.onCreated.addListener(async (tab) => {
  if (tab.url) {
    console.log('New tab created:', tab.url);
    const site = isTrackedSite(tab.url);
    if (site) {
      console.log('Tracked site detected in new tab:', site);
      await recordVisit(site);
    }
  }
});

// Initialize on install
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Extension installed/updated:', details.reason);
  if (details.reason === 'install') {
    await initializeStorage();
    await setupMidnightAlarm();
  } else if (details.reason === 'update') {
    await setupMidnightAlarm();
    // Ensure isOnboarded is set for existing users
    const data = await chrome.storage.local.get('isOnboarded');
    if (data.isOnboarded === undefined) {
      await chrome.storage.local.set({ isOnboarded: true });
    }
  }
});

// Initialize on startup
chrome.runtime.onStartup.addListener(async () => {
  console.log('Extension starting up');
  await getTodayData(); // Check if date changed
  await setupMidnightAlarm();
});

// Initialize on service worker startup (but don't show onboarding)
// Only set up alarms, don't call initializeStorage to avoid repeated onboarding
setupMidnightAlarm();
console.log('Background service worker loaded');
