# 📊 Gmail & LinkedIn Accountability Tracker

A Chrome extension that helps you stay accountable for your Gmail and LinkedIn usage by tracking visits and implementing financial penalties when you exceed your daily limit.

## 🎯 Features

### Core Functionality
- **Automatic Visit Tracking**: Counts each time you open Gmail (mail.google.com) or LinkedIn (linkedin.com)
- **Daily Limits**: Set a threshold for free visits per day (default: 2 visits)
- **Financial Accountability**: Owe a set amount (default: 50 PLN) for every visit beyond your limit
- **Poland Timezone**: All tracking resets at midnight in Poland time (Europe/Warsaw)

### Accountability Features
- **Partner Notifications**: Automatically notify your accountability partner when you exceed limits
- **Multiple Notification Methods**:
  - **Webhooks**: Slack, Discord, or any webhook-compatible service
  - **Email**: Direct email notifications via EmailJS (free, 200 emails/month)
- **Detailed Alerts**: Include date, time, site visited, and amount owed in notifications

### User Interface
- **Clean Popup**: View today's stats at a glance
  - Separate counts for Gmail and LinkedIn
  - Total visits and amount owed
  - Status indicators (within limit, over limit, way over)
- **Settings Page**: Configure all aspects of tracking
  - Set threshold and penalty amounts
  - Configure accountability partner details
  - Manage notification methods
  - Export/import data
- **Visit History**: Track your progress over time
- **Manual Controls**: Temporarily disable tracking or reset daily stats

### Data Management
- **Local Storage**: All data stored locally in Chrome storage
- **History Tracking**: Keeps records of past days
- **Data Export**: Export your tracking data as JSON
- **Privacy First**: No external servers, all data stays on your device

## 🚀 Installation

### Install as Unpacked Extension (Developer Mode)

1. **Download the Extension**
   ```bash
   git clone <repository-url>
   cd Usage_tracker
   ```

2. **Icons are Already Generated**
   - The extension comes with pre-generated icons
   - If you need to regenerate: `cd icons && python3 generate_icons.py`

3. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `Usage_tracker` directory
   - The extension icon should appear in your toolbar

4. **Pin the Extension** (recommended)
   - Click the puzzle icon in Chrome toolbar
   - Find "Gmail & LinkedIn Accountability Tracker"
   - Click the pin icon to keep it visible

## ⚙️ Setup & Configuration

### First-Time Setup

1. **Launch Onboarding**
   - The onboarding page opens automatically on first install
   - Follow the 4-step setup process

2. **Configure Your Limits**
   - Set your daily visit threshold (default: 2)
   - Set penalty amount per excess visit (default: 50 PLN)
   - Choose your currency

3. **Set Up Accountability Partner**
   - Enter your partner's name
   - Configure notification method (webhook recommended)
   - Set up webhook URL (see below)

4. **Start Tracking!**
   - Complete onboarding and start building better habits

### Setting Up Notifications

You can choose between webhooks (instant messaging) or email notifications.

#### Option 1: Webhooks (Instant - Recommended for Teams)

**Slack:**
1. Go to https://api.slack.com/messaging/webhooks
2. Click "Create your Slack app"
3. Enable "Incoming Webhooks"
4. Add webhook to workspace and select channel
5. Copy the webhook URL and paste in extension settings

**Discord:**
1. Open your Discord server
2. Go to Server Settings → Integrations
3. Click "Webhooks" → "New Webhook"
4. Choose a channel and customize name/avatar
5. Click "Copy Webhook URL" and paste in extension settings

**Other Services:**
Most messaging platforms support incoming webhooks. Check your platform's documentation.

**Webhook Payload Format:**
```json
{
  "text": "🚨 Accountability Alert!...",
  "date": "2025-11-03",
  "time": "14:30:00",
  "site": "Gmail",
  "visitNumber": 3,
  "excessVisits": 1,
  "amountOwed": 50,
  "currency": "PLN"
}
```

#### Option 2: Email Notifications (via EmailJS)

EmailJS is a free service that sends emails directly from your browser. **Perfect for individual accountability partners!**

**Quick Setup (5-10 minutes):**
1. Create free account at [emailjs.com](https://www.emailjs.com)
2. Connect your email service (Gmail, Outlook, etc.)
3. Create an email template with alert details
4. Copy Service ID, Template ID, and Public Key
5. Paste IDs into extension settings
6. Test and start receiving email alerts!

**Benefits:**
- ✅ Free tier: 200 emails/month
- ✅ No backend server needed
- ✅ Direct to inbox
- ✅ Customizable HTML templates
- ✅ Mobile notifications via email app

**📖 Full Email Setup Guide:** See [EMAILJS_SETUP.md](EMAILJS_SETUP.md) for complete step-by-step instructions with screenshots and templates.

## 📖 Usage

### Daily Use

1. **Track Visits Automatically**
   - Extension automatically counts when you open Gmail or LinkedIn
   - Browser notification shows visit count
   - Popup displays real-time stats

2. **Check Your Stats**
   - Click extension icon to open popup
   - View today's visit counts
   - See current amount owed
   - Check if you're within limits

3. **Receive Accountability Alerts**
   - When you exceed your threshold, partner receives notification
   - You receive browser notification
   - Amount owed updates automatically

4. **Review History**
   - Click "History" button in popup
   - View past days' statistics
   - Track your progress over time

### Settings & Controls

**Access Settings**: Click ⚙️ Settings button in popup or right-click extension → Options

**Available Settings:**
- **Tracking Settings**
  - Daily visit threshold
  - Penalty amount and currency
  - Enable/disable tracking toggle

- **Accountability Partner**
  - Partner name and contact
  - Notification method (webhook/email)
  - Test notifications

- **Data Management**
  - View statistics summary
  - Export data
  - Clear all data

**Quick Actions:**
- **Pause Tracking**: Toggle switch in popup footer
- **Reset Today**: Click "Reset Today" link (requires confirmation)
- **Test Notifications**: Use "Send Test Notification" in settings

## 🔧 Technical Details

### Manifest V3
This extension uses Chrome's latest Manifest V3 architecture for improved security and performance.

### Permissions Required
- `storage`: Store tracking data locally
- `alarms`: Schedule midnight reset
- `notifications`: Show browser notifications
- `tabs`: Track navigation to Gmail and LinkedIn

### File Structure
```
Usage_tracker/
├── manifest.json           # Extension configuration
├── background.js          # Service worker for tracking
├── popup.html            # Popup UI
├── popup.css            # Popup styles
├── popup.js            # Popup logic
├── settings.html      # Settings page
├── settings.css      # Settings styles
├── settings.js      # Settings logic
├── onboarding.html # First-time setup
├── onboarding.css # Onboarding styles
├── onboarding.js # Onboarding logic
├── icons/          # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   ├── icon128.png
│   └── generate_icons.py
└── README.md
```

### Data Storage Schema
```javascript
{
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
  currentDate: '2025-11-03',
  todayStats: {
    gmail: 0,
    linkedin: 0,
    total: 0,
    amountOwed: 0
  },
  visitHistory: {
    '2025-11-02': { gmail: 3, linkedin: 2, total: 5, amountOwed: 150 },
    // ... previous days
  },
  notificationHistory: [
    // Last 30 notifications
  ],
  isOnboarded: true
}
```

## 🌍 Timezone Handling

All tracking uses **Poland timezone (Europe/Warsaw)** for consistency:
- Daily reset at midnight Poland time
- Timestamps in notifications use Poland time
- Date calculations account for timezone

To change timezone, modify `Europe/Warsaw` in `background.js`.

## 🐛 Troubleshooting

### Extension Not Tracking Visits
1. Check that tracking is enabled (toggle in popup)
2. Verify extension has required permissions
3. Make sure URLs match exactly (`mail.google.com` and `linkedin.com`)
4. Try reloading the extension

### Notifications Not Sending
1. Verify webhook URL is correct
2. Test webhook with "Send Test Notification" button
3. Check webhook service status (Slack/Discord)
4. Ensure Chrome notifications are enabled

### Icons Not Showing
1. Icons are pre-generated in the `icons/` folder
2. If missing, run: `cd icons && python3 generate_icons.py`
3. Or open `icons/generate-icons.html` in browser
4. Reload extension in Chrome

### Data Not Persisting
1. Check Chrome storage quota
2. Verify no extensions are blocking storage
3. Try exporting and reimporting data

## 🔐 Privacy & Security

- **No External Servers**: All data stored locally
- **No Analytics**: No tracking or telemetry
- **No Data Collection**: Your data never leaves your device
- **Webhook Security**: Only sends data to URL you configure
- **Open Source**: All code is visible and auditable

## 🛠️ Development

### Building from Source
```bash
git clone <repository-url>
cd Usage_tracker
# Icons are already included, but can be regenerated:
cd icons && python3 generate_icons.py && cd ..
```

### Testing
1. Load as unpacked extension
2. Visit Gmail and LinkedIn to trigger tracking
3. Check popup for updated stats
4. Test notifications via settings page

### Customization
- **Change Tracked Sites**: Edit `SITES` object in `background.js`
- **Modify Colors**: Update CSS files
- **Add Features**: Extend background.js and popup.js

## 💡 Tips for Success

1. **Start Conservative**: Begin with a higher threshold and lower penalty
2. **Partner Choice**: Choose someone who will hold you accountable
3. **Test Webhooks**: Always test notifications before relying on them
4. **Check Daily**: Review your stats each morning
5. **Adjust as Needed**: Don't be afraid to modify settings
6. **Export Data**: Regularly backup your tracking history

## 🎯 Accountability System

The extension uses a simple financial accountability model:
- **Free Visits**: Stay within threshold (default: 2/day)
- **Penalty per Visit**: Fixed amount for each excess visit (default: 50 PLN)
- **Cumulative**: Amount owed increases with each visit
- **Daily Reset**: Starts fresh at midnight

**Example** (Threshold: 2, Penalty: 50 PLN):
- Visit 1: ✅ Free
- Visit 2: ✅ Free
- Visit 3: 💸 Owe 50 PLN (notification sent)
- Visit 4: 💸 Owe 100 PLN (notification sent)
- Visit 5: 💸 Owe 150 PLN (notification sent)

## 📞 Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Review troubleshooting section above

## 🙏 Acknowledgments

Built with accountability and productivity in mind. Stay focused! 💪

---

**Version**: 1.0.0
**Last Updated**: November 2025
**Compatibility**: Chrome 88+, Manifest V3
