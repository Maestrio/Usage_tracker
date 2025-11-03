# Quick Installation Guide

## 🚀 Install in 3 Steps

### Step 1: Open Chrome Extensions
1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)

### Step 2: Load the Extension
1. Click **Load unpacked**
2. Navigate to the `Usage_tracker` folder
3. Click **Select Folder**

### Step 3: Pin & Configure
1. Click the puzzle icon (🧩) in Chrome toolbar
2. Find "Gmail & LinkedIn Accountability Tracker"
3. Click the pin icon to keep it visible
4. Click the extension icon to start onboarding

## ✅ You're Done!

The onboarding wizard will guide you through:
- Setting your daily threshold
- Configuring penalty amounts
- Setting up your accountability partner
- Testing webhook notifications

## 🔧 Need Help?

### Extension Not Loading?
- Make sure Developer mode is enabled
- Try reloading the extension
- Check the Chrome console for errors

### Icons Not Showing?
Icons are pre-generated and included. If they're missing:
```bash
cd icons
python3 generate_icons.py
```

### Webhooks Not Working?
1. Get a webhook URL from Slack or Discord (see README.md)
2. Test it using the "Send Test Notification" button in settings
3. Make sure the URL is correct and the channel exists

## 📖 Full Documentation

See [README.md](README.md) for complete documentation.

---

**Ready to build better habits? Let's go! 💪**
