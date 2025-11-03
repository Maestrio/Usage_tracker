# 🔧 Troubleshooting Guide

Common issues and how to fix them.

## Issue 1: Onboarding Page Opens Every Time I Open a New Tab

### Problem
The onboarding/welcome page opens every time you:
- Open a new tab
- Navigate to any website
- Restart Chrome

### Solution

**Option A: Quick Fix (Reset Extension)**
1. Open Chrome and go to `chrome://extensions/`
2. Find "Gmail & LinkedIn Accountability Tracker"
3. Click **"Remove"**
4. Reload the extension by clicking "Load unpacked"
5. Select the `Usage_tracker` folder
6. Complete the onboarding once
7. The issue should be resolved

**Option B: Fix Storage Data (Advanced)**
1. Right-click the extension icon → Click "Inspect popup"
2. In the DevTools Console tab, paste this code:
```javascript
chrome.storage.local.set({ isOnboarded: true }, () => {
  console.log('Onboarding flag set to true');
  alert('Fixed! Reload the extension.');
});
```
3. Press Enter
4. Go to `chrome://extensions/`
5. Click the reload icon ↻ on the extension
6. The onboarding should stop appearing

**Option C: Manual Storage Fix**
1. Go to `chrome://extensions/`
2. Enable "Developer mode" (top-right)
3. Find the extension and click "Inspect views: background page" or "service worker"
4. In the Console, type:
```javascript
chrome.storage.local.get(null, (data) => console.log(data));
```
5. Check if `isOnboarded` is `false` or missing
6. If so, run:
```javascript
chrome.storage.local.set({ isOnboarded: true });
```
7. Reload the extension

---

## Issue 2: Tracking Not Working (No Visits Recorded)

### Problem
When you visit Gmail or LinkedIn:
- No notification appears
- Popup shows 0 visits
- Stats don't update

### Debugging Steps

**Step 1: Check Extension Logs**
1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Find the extension
4. Click "service worker" or "Inspect views: background page"
5. Open the **Console** tab
6. Visit Gmail or LinkedIn
7. Look for these messages:
   - `Tab updated: https://mail.google.com/...` ✅
   - `Tracked site detected: gmail` ✅
   - `Recording visit to: gmail` ✅
   - `Updated stats: {gmail: 1, linkedin: 0, total: 1, amountOwed: 0}` ✅

**Step 2: Check If Tracking Is Enabled**
1. Click the extension icon
2. Check the tracking toggle at the bottom
3. Make sure it's **ON** (blue/purple color)
4. If it's off, toggle it on

**Step 3: Check Permissions**
1. Go to `chrome://extensions/`
2. Find the extension
3. Click "Details"
4. Scroll to "Permissions"
5. Verify it has:
   - Read your browsing history
   - Display notifications
   - Store data

**Step 4: Verify URLs**
The extension tracks these exact URLs:
- Gmail: `mail.google.com` (not `gmail.com`)
- LinkedIn: `linkedin.com`

Make sure you're visiting:
- ✅ `https://mail.google.com/mail/`
- ✅ `https://www.linkedin.com/feed/`
- ❌ `https://gmail.com` (redirects, might not trigger immediately)

**Step 5: Check Settings**
1. Right-click extension icon → Options (or click Settings in popup)
2. Verify "Enable tracking" checkbox is checked
3. Click "Save Settings"

**Step 6: Reload Extension**
1. Go to `chrome://extensions/`
2. Find the extension
3. Click the reload icon ↻
4. Try visiting Gmail or LinkedIn again

---

## Issue 3: Notifications Not Sending to Accountability Partner

### Problem
You exceed the threshold, but your accountability partner doesn't receive notifications.

### For Webhook Users (Slack/Discord)

**Check Webhook Configuration:**
1. Open extension settings
2. Verify webhook URL is correct
3. Click "Send Test Notification"
4. Check if partner receives the test message
5. If test fails, regenerate webhook URL from Slack/Discord

**Common Webhook Issues:**
- ❌ Webhook URL expired or deleted
- ❌ Channel was deleted
- ❌ Wrong URL copied
- ❌ Slack app not properly installed

**Test Webhook Manually:**
Open DevTools Console and run:
```javascript
fetch('YOUR_WEBHOOK_URL', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Test from console' })
}).then(r => console.log('Success:', r.ok));
```

### For Email Users (EmailJS)

**Check EmailJS Configuration:**
1. Verify all 3 fields are filled:
   - Service ID
   - Template ID
   - Public Key
2. Verify partner email is correct
3. Click "Send Test Notification"
4. Check inbox (and spam folder!)

**Common Email Issues:**
- ❌ Wrong Service/Template/Public Key
- ❌ EmailJS monthly limit reached (200/month free)
- ❌ Email service not connected in EmailJS dashboard
- ❌ Template has errors or missing variables
- ❌ Email in spam folder

**Check EmailJS Dashboard:**
1. Go to [emailjs.com](https://www.emailjs.com)
2. Login
3. Click "History" to see sent emails
4. Check delivery status
5. Look for error messages

---

## Issue 4: Stats Not Resetting at Midnight

### Problem
Visit counters don't reset at midnight (Poland time).

### Solution
1. Check timezone setting in `background.js` (should be `Europe/Warsaw`)
2. Reload the extension
3. Wait until midnight and check
4. If still not working, manually reset:
   - Click extension icon
   - Click "Reset Today" button

**Manual Storage Reset (Advanced):**
```javascript
chrome.storage.local.set({
  todayStats: { gmail: 0, linkedin: 0, total: 0, amountOwed: 0 },
  currentDate: new Date().toISOString().split('T')[0]
});
```

---

## Issue 5: Extension Icon Not Showing

### Problem
Extension is installed but icon doesn't appear in toolbar.

### Solution
1. Go to `chrome://extensions/`
2. Verify extension is enabled
3. Look for errors (red text)
4. Check if icons exist in `icons/` folder:
   - icon16.png
   - icon32.png
   - icon48.png
   - icon128.png
5. If missing, regenerate icons:
```bash
cd icons
python3 generate_icons.py
```
6. Reload extension

---

## Issue 6: "Service Worker (Inactive)" Message

### Problem
Extension shows "Service Worker (Inactive)" in chrome://extensions/.

### This is Normal!
In Manifest V3, service workers go inactive when not in use to save resources. They automatically wake up when:
- You visit a tracked site
- A scheduled alarm fires
- You open the popup

**If it's causing issues:**
1. Click "service worker" link to activate it
2. Check console for errors
3. If errors appear, reload the extension

---

## Issue 7: History Not Saving

### Problem
Past days' stats are not showing in history.

### Solution
1. Open extension popup
2. Click "📜 History"
3. If empty, check storage:
```javascript
chrome.storage.local.get('visitHistory', (data) => {
  console.log('History:', data.visitHistory);
});
```
4. History is saved at midnight when stats reset
5. If current day has visits but no history, wait until next day

---

## Issue 8: Can't Install Extension (Load Error)

### Problem
Chrome shows error when trying to load extension.

### Common Errors and Fixes:

**"Manifest file is missing or unreadable"**
- Make sure you selected the correct folder
- `manifest.json` should be in the root of the folder
- Check file isn't corrupted

**"Invalid manifest"**
- Open `manifest.json` and check for syntax errors
- Use a JSON validator: https://jsonlint.com/

**"Icons not found"**
- Run icon generator:
```bash
cd icons
python3 generate_icons.py
```

**"Required permissions missing"**
- Check `manifest.json` has all permissions
- Reload the extension after fixing

---

## Diagnostic Commands

Run these in the background service worker console (`chrome://extensions/` → inspect service worker):

**Check Storage:**
```javascript
chrome.storage.local.get(null, (data) => {
  console.log('All storage:', data);
});
```

**Check Today's Stats:**
```javascript
chrome.storage.local.get(['todayStats', 'currentDate'], (data) => {
  console.log('Today:', data.currentDate);
  console.log('Stats:', data.todayStats);
});
```

**Check Settings:**
```javascript
chrome.storage.local.get('settings', (data) => {
  console.log('Settings:', data.settings);
});
```

**Manually Record Test Visit:**
```javascript
// Manually trigger a Gmail visit
recordVisit('gmail');
```

**Check If Onboarded:**
```javascript
chrome.storage.local.get('isOnboarded', (data) => {
  console.log('Onboarded:', data.isOnboarded);
});
```

**Clear All Data (CAUTION!):**
```javascript
chrome.storage.local.clear(() => {
  console.log('All data cleared');
  alert('Data cleared! Reload extension.');
});
```

---

## Getting More Help

### Enable Detailed Logging
The latest version includes console logging. Check service worker console for:
- Tab events
- Visit recordings
- Notification sending
- Errors

### Report Issues
If problems persist:
1. Check service worker console for errors
2. Export your data (Settings → Export Data)
3. Note the exact error messages
4. Check if issue happens in Incognito mode
5. Try with a fresh Chrome profile
6. Open an issue on GitHub with details

### Emergency Reset
If all else fails, completely reset the extension:
1. Export your data (if you want to keep history)
2. Go to `chrome://extensions/`
3. Remove the extension
4. Close all Chrome windows
5. Reopen Chrome
6. Reinstall the extension
7. Go through onboarding again

---

## Prevention Tips

### Best Practices
1. ✅ Pin extension to toolbar for easy access
2. ✅ Test notifications after setup
3. ✅ Check console logs if issues arise
4. ✅ Keep Chrome updated
5. ✅ Export data regularly as backup
6. ✅ Don't modify extension files while running

### What NOT to Do
1. ❌ Don't clear browser data without exporting first
2. ❌ Don't modify storage directly unless troubleshooting
3. ❌ Don't run multiple instances of the extension
4. ❌ Don't edit extension files without reloading
5. ❌ Don't disable service worker manually

---

**Still having issues? Check the console logs and README.md for more info!**
