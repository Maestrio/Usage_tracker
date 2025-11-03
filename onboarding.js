// Onboarding flow script

let currentStep = 1;

// Navigate to next step
function nextStep(step) {
  // Validate current step before proceeding
  if (currentStep === 2 && !validateStep2()) {
    return;
  }

  if (currentStep === 3) {
    validateStep3(); // Soft validation, don't block
  }

  // Hide current step
  document.getElementById(`step${currentStep}`).classList.remove('active');
  document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('completed');
  document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');

  // Show next step
  currentStep = step;
  document.getElementById(`step${currentStep}`).classList.add('active');
  document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('active');

  // Update summary on last step
  if (currentStep === 4) {
    updateSummary();
  }
}

// Navigate to previous step
function prevStep(step) {
  // Hide current step
  document.getElementById(`step${currentStep}`).classList.remove('active');
  document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');

  // Show previous step
  currentStep = step;
  document.getElementById(`step${currentStep}`).classList.add('active');
  document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.add('active');
  document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('completed');
}

// Validate step 2
function validateStep2() {
  const threshold = parseInt(document.getElementById('ob-threshold').value);
  const penalty = parseInt(document.getElementById('ob-penalty').value);

  if (threshold < 0 || threshold > 50) {
    alert('Please enter a valid threshold between 0 and 50');
    return false;
  }

  if (penalty < 1 || penalty > 1000) {
    alert('Please enter a valid penalty amount between 1 and 1000');
    return false;
  }

  return true;
}

// Validate step 3 (soft validation)
function validateStep3() {
  const webhookUrl = document.getElementById('ob-webhook-url').value;
  const method = document.getElementById('ob-notification-method').value;

  if (method === 'webhook' && webhookUrl && !isValidUrl(webhookUrl)) {
    alert('The webhook URL appears to be invalid. You can fix it later in settings.');
  }
}

// Update summary on final step
function updateSummary() {
  const threshold = document.getElementById('ob-threshold').value;
  const penalty = document.getElementById('ob-penalty').value;
  const currency = document.getElementById('ob-currency').value;
  const partnerName = document.getElementById('ob-partner-name').value;
  const webhookUrl = document.getElementById('ob-webhook-url').value;

  document.getElementById('summary-threshold').textContent = `${threshold} visits`;
  document.getElementById('summary-penalty').textContent = `${penalty} ${currency}`;
  document.getElementById('summary-partner').textContent = partnerName || 'Not set';
  document.getElementById('summary-notifications').textContent = webhookUrl ? 'Configured ✅' : 'Not configured';
}

// Complete onboarding and save settings
async function completeOnboarding() {
  const settings = {
    threshold: parseInt(document.getElementById('ob-threshold').value),
    penaltyAmount: parseInt(document.getElementById('ob-penalty').value),
    currency: document.getElementById('ob-currency').value,
    notificationMethod: document.getElementById('ob-notification-method').value,
    webhookUrl: document.getElementById('ob-webhook-url').value,
    partnerEmail: '',
    partnerName: document.getElementById('ob-partner-name').value,
    trackingEnabled: true
  };

  try {
    await chrome.storage.local.set({
      settings: settings,
      isOnboarded: true,
      currentDate: getCurrentDateString(),
      todayStats: {
        gmail: 0,
        linkedin: 0,
        total: 0,
        amountOwed: 0
      }
    });

    // Show success notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Setup Complete! 🎉',
      message: 'Your accountability tracker is now active. Good luck!'
    });

    // Close onboarding tab
    window.close();

  } catch (error) {
    console.error('Error saving settings:', error);
    alert('Failed to save settings. Please try again.');
  }
}

// Get current date string in Poland timezone
function getCurrentDateString() {
  const now = new Date();
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);
}

// Validate URL
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Handle notification method change
document.getElementById('ob-notification-method').addEventListener('change', (e) => {
  const webhookGroup = document.getElementById('ob-webhook-group');
  if (e.target.value === 'webhook') {
    webhookGroup.style.display = 'block';
  } else {
    webhookGroup.style.display = 'none';
  }
});

// Webhook help modal
const webhookModal = document.getElementById('webhookModal');
const webhookHelpLink = document.getElementById('ob-webhook-help');
const closeModal = document.getElementsByClassName('close')[0];

if (webhookHelpLink) {
  webhookHelpLink.addEventListener('click', (e) => {
    e.preventDefault();
    webhookModal.style.display = 'block';
  });
}

if (closeModal) {
  closeModal.addEventListener('click', () => {
    webhookModal.style.display = 'none';
  });
}

window.addEventListener('click', (e) => {
  if (e.target === webhookModal) {
    webhookModal.style.display = 'none';
  }
});

// Check if already onboarded
chrome.storage.local.get(['isOnboarded'], (data) => {
  if (data.isOnboarded) {
    // Already onboarded, redirect to popup or close
    window.close();
  }
});
