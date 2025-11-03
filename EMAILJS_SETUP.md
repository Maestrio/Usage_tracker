# 📧 EmailJS Setup Guide

Complete guide to setting up email notifications for the Gmail & LinkedIn Accountability Tracker using EmailJS.

## What is EmailJS?

EmailJS is a free service that allows you to send emails directly from client-side JavaScript without needing a backend server. Perfect for Chrome extensions!

### Free Plan Benefits
- **200 emails/month** - More than enough for accountability notifications
- No credit card required
- Easy setup (5-10 minutes)
- Supports Gmail, Outlook, Yahoo, and more

---

## Step-by-Step Setup

### Step 1: Create EmailJS Account

1. Go to [https://www.emailjs.com/](https://www.emailjs.com/)
2. Click **"Sign Up"** in the top-right corner
3. Create your account with email/password or use Google sign-in
4. Verify your email address

### Step 2: Add Email Service

1. After logging in, go to **"Email Services"** in the left sidebar
2. Click **"Add New Service"**
3. Choose your email provider:
   - **Gmail** (recommended for personal use)
   - **Outlook/Hotmail**
   - **Yahoo**
   - **Custom SMTP** (for other providers)

#### For Gmail:
1. Select "Gmail"
2. Click **"Connect Account"**
3. Sign in with your Google account
4. Allow EmailJS to send emails on your behalf
5. Give your service a name (e.g., "Accountability Alerts")
6. **Copy the Service ID** (looks like `service_abc123xyz`)
   - Save this! You'll need it later
7. Click **"Create Service"**

#### For Other Providers:
1. Select your provider
2. Follow the provider-specific authentication steps
3. Copy the Service ID
4. Save and test the connection

### Step 3: Create Email Template

1. Go to **"Email Templates"** in the left sidebar
2. Click **"Create New Template"**
3. Give your template a name: `"Accountability Alert"`

#### Template Configuration:

**Subject Line:**
```
🚨 Accountability Alert - {{site}} Visit on {{date}}
```

**Email Body (HTML or Plain Text):**

##### Option A: Simple Plain Text Template
```
Hi {{to_name}},

{{message}}

---
Details:
• Date: {{date}}
• Time: {{time}}
• Site Visited: {{site}}
• Visit Number: {{visit_number}}
• Over Limit By: {{excess_visits}}
• Amount Owed: {{amount_owed}} {{currency}}

This is an automated message from the Gmail & LinkedIn Accountability Tracker.
Stay accountable! 💪
```

##### Option B: Formatted HTML Template
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f8f9fa; padding: 20px; }
    .alert-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
    .details { background: white; padding: 15px; border-radius: 8px; margin: 20px 0; }
    .detail-item { padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
    .amount { font-size: 24px; font-weight: bold; color: #dc3545; text-align: center; margin: 20px 0; }
    .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚨 Accountability Alert!</h1>
    </div>

    <div class="content">
      <p>Hi {{to_name}},</p>

      <div class="alert-box">
        <strong>Your accountability partner has exceeded their daily limit!</strong>
      </div>

      <div class="details">
        <div class="detail-item"><strong>Date:</strong> {{date}}</div>
        <div class="detail-item"><strong>Time:</strong> {{time}}</div>
        <div class="detail-item"><strong>Site Visited:</strong> {{site}}</div>
        <div class="detail-item"><strong>Visit Number:</strong> {{visit_number}}</div>
        <div class="detail-item"><strong>Over Limit By:</strong> {{excess_visits}} visit(s)</div>
      </div>

      <div class="amount">
        Amount Owed: {{amount_owed}} {{currency}}
      </div>

      <p style="text-align: center;">Keep them accountable! 💪</p>
    </div>

    <div class="footer">
      <p>This is an automated message from the Gmail & LinkedIn Accountability Tracker.</p>
    </div>
  </div>
</body>
</html>
```

#### Template Variables Reference:

The extension sends these variables to your template:
- `{{to_email}}` - Recipient email address
- `{{to_name}}` - Recipient name
- `{{from_email}}` - Your email (optional)
- `{{date}}` - Date of visit (YYYY-MM-DD)
- `{{time}}` - Time of visit (HH:MM:SS)
- `{{site}}` - Gmail or LinkedIn
- `{{visit_number}}` - Total visits today
- `{{excess_visits}}` - Number of visits over limit
- `{{amount_owed}}` - Total amount owed
- `{{currency}}` - Currency (PLN, USD, EUR, etc.)
- `{{message}}` - Full formatted alert message

4. **Save the template**
5. **Copy the Template ID** (looks like `template_xyz789abc`)
   - Save this! You'll need it later

### Step 4: Get Your Public Key

1. Click on your account name in the top-right
2. Go to **"Account"** → **"General"**
3. Find **"Public Key"** section
4. **Copy your Public Key** (a long alphanumeric string)
   - Save this! You'll need it later

### Step 5: Configure the Extension

1. Open the extension settings page
2. Select **"Email (via EmailJS)"** as notification method
3. Enter your accountability partner's email
4. Paste your **Service ID**
5. Paste your **Template ID**
6. Paste your **Public Key**
7. (Optional) Enter your email in "From Email"
8. Click **"Send Test Notification"** to verify it works
9. Click **"Save Settings"**

---

## Testing Your Setup

### Test Notification
1. Go to extension settings
2. Click **"Send Test Notification"** button
3. Check your accountability partner's inbox
4. Email should arrive within 30 seconds

### Troubleshooting Test Emails

#### Email Not Arriving?
- Check spam/junk folder
- Verify all three IDs (Service, Template, Public Key) are correct
- Make sure partner email is correct
- Check EmailJS dashboard → "History" for delivery status

#### Error Messages?
- **"Invalid service ID"**: Double-check Service ID from Email Services page
- **"Invalid template ID"**: Double-check Template ID from Email Templates page
- **"Invalid public key"**: Check Account → General for correct public key
- **"Template variables missing"**: Make sure template uses correct variable names

### Monitor Email Usage

1. Go to EmailJS dashboard
2. Click **"History"** to see all sent emails
3. Check delivery status and errors
4. Monitor your monthly usage (free plan: 200 emails/month)

---

## Email Template Tips

### Best Practices

1. **Keep it Clear**: Make subject line descriptive
2. **Make it Urgent**: Use emojis (🚨) to grab attention
3. **Include Key Info**: Date, time, site, amount owed
4. **Add Encouragement**: Keep tone supportive
5. **Mobile-Friendly**: Use responsive HTML if possible

### Example Subject Lines
- `🚨 Accountability Alert - {{site}} Visit on {{date}}`
- `⚠️ Over Limit! {{site}} Visit #{{visit_number}}`
- `💸 {{amount_owed}} {{currency}} Owed - {{site}} Visit`
- `📊 Daily Limit Exceeded - {{excess_visits}} extra visits`

### Example Call-to-Actions
- "Time to check in with your accountability partner!"
- "Stay strong! You've got this 💪"
- "Remember your goals!"
- "Let's get back on track together"

---

## Advanced Configuration

### Multiple Email Addresses

To send to multiple people:
1. In template settings, add CC/BCC field
2. Or create multiple email services
3. Or use a mailing list address

### Custom Email Provider (SMTP)

1. Select "Other" when adding service
2. Enter SMTP server details:
   - SMTP server address
   - Port (usually 587 or 465)
   - Username and password
3. Test connection
4. Use as normal

### Rate Limiting

Free plan: 200 emails/month
- ~6-7 emails per day
- If you exceed 2 visits often, monitor usage
- Upgrade to paid plan if needed ($7/month for 1000 emails)

---

## Security & Privacy

### What EmailJS Can Access
- ✅ Your email address (for sending)
- ✅ Partner's email address (recipient)
- ✅ Template content and variables
- ❌ No access to Gmail/LinkedIn accounts
- ❌ No tracking of your browsing

### Best Practices
- **Use app-specific passwords** if available (Gmail)
- **Don't share** your Public Key publicly
- **Keep Service/Template IDs** private
- **Review EmailJS permissions** periodically
- **Monitor email history** for unusual activity

### Data Storage
- EmailJS keeps email history for 30 days
- All data stored on EmailJS servers (not extension)
- Extension only stores your configuration IDs
- No sensitive data stored locally

---

## Comparison: Email vs Webhook

| Feature | Email (EmailJS) | Webhook (Slack/Discord) |
|---------|----------------|------------------------|
| Setup Time | 5-10 min | 2-3 min |
| Free Tier | 200/month | Unlimited |
| Delivery | Email inbox | Instant messaging |
| Mobile Notifications | ✅ Yes | ✅ Yes |
| Customization | ✅ High (HTML) | ⚠️ Limited |
| Backend Required | ❌ No | ❌ No |
| Best For | Formal accountability | Quick alerts |

---

## Frequently Asked Questions

### Q: Is EmailJS really free?
**A:** Yes! Free tier includes 200 emails/month, no credit card required. Perfect for most users.

### Q: Will my accountability partner see my EmailJS account?
**A:** They'll see the email comes from your connected email address (e.g., your Gmail). EmailJS is transparent.

### Q: Can I use my company/work email?
**A:** Yes, but check with IT first. Some corporate emails block third-party services. Personal Gmail/Outlook works best.

### Q: What happens if I exceed 200 emails/month?
**A:** EmailJS will stop sending until next month, or you can upgrade to paid plan ($7/month for 1000 emails).

### Q: Can I change the template later?
**A:** Yes! Edit template in EmailJS dashboard anytime. Changes apply immediately, no need to reconfigure extension.

### Q: Do I need to keep my EmailJS account logged in?
**A:** No! Once configured, emails send automatically via API. You don't need to be logged in.

### Q: Can I test without sending to my partner?
**A:** Yes! During setup, use your own email address for testing, then switch to partner's email when ready.

---

## Support & Resources

### EmailJS Resources
- **Documentation**: https://www.emailjs.com/docs/
- **Support**: https://www.emailjs.com/docs/support/
- **Status Page**: https://status.emailjs.com/
- **Email Templates**: https://www.emailjs.com/docs/templates/

### Extension Support
- Check extension README for troubleshooting
- Test notification feature in settings
- Review Chrome console for error messages

---

## Quick Reference Card

**📋 Copy this and keep it handy:**

```
EmailJS Configuration Checklist:
□ Created EmailJS account (emailjs.com)
□ Connected email service (Gmail/Outlook/etc.)
□ Copied Service ID: service_________
□ Created email template
□ Copied Template ID: template_________
□ Copied Public Key: ___________________
□ Entered partner's email: _____________
□ Tested notification: ✅
□ Saved extension settings: ✅

Template Variables to Use:
{{to_email}}, {{to_name}}, {{date}}, {{time}},
{{site}}, {{visit_number}}, {{excess_visits}},
{{amount_owed}}, {{currency}}, {{message}}
```

---

**Ready to set up? Head to [https://www.emailjs.com/](https://www.emailjs.com/) and follow the steps above!**

💪 Stay accountable!
