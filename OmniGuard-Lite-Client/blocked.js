// OmniGuard Lite Client - Blocked Page Script v3.0
// MUST be a separate file because Manifest V3 CSP blocks inline scripts!

// Prevent back navigation - critical for blocking bypass prevention
history.pushState(null, '', location.href);
window.addEventListener('popstate', function() {
  history.pushState(null, '', location.href);
});

// Built-in motivational quotes (self-contained, no chrome.runtime dependency)
const MOTIVATIONAL_QUOTES = [
  "Stay focused! Your future self will thank you.",
  "This is your time to shine. Keep going!",
  "Distractions are the enemy of progress.",
  "One step at a time, you've got this!",
  "Homework first, fun later. You know the drill.",
  "Great things come from staying focused.",
  "You're stronger than your distractions.",
  "Every minute counts. Make them all matter.",
  "Believe in yourself and stay on track!",
  "Success is the sum of small efforts repeated daily.",
  "The best way to predict the future is to create it.",
  "Focus on the journey, not just the destination.",
  "Small steps every day lead to big results.",
  "Your potential is endless — stay focused!",
  "Don't watch the clock; do what it does. Keep going.",
  "You are building something great. Stay the course.",
  "Discipline today, freedom tomorrow.",
  "The struggle you're in today is developing the strength you need tomorrow.",
  "It's not about being the best. It's about being better than you were yesterday.",
  "Your goals are worth the effort. Keep pushing forward."
];

// Parse URL params directly - self-contained approach
const params = new URLSearchParams(window.location.search);
const rawUrl = params.get('url') || '';
const reason = params.get('reason') || 'blocked';
const category = params.get('category') || '';

// ===== SET BLOCKED URL =====
const blockedUrlEl = document.getElementById('blockedUrl');
let displayUrl = 'Unknown Site';

if (rawUrl) {
  try {
    const urlObj = new URL(rawUrl);
    displayUrl = urlObj.hostname.replace(/^www\./, '');
  } catch(e) {
    // If URL parsing fails, extract domain manually
    displayUrl = rawUrl.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
}

// Always show the URL
blockedUrlEl.textContent = displayUrl;
blockedUrlEl.style.display = 'block';

// ===== SET REASON TEXT =====
const reasonEl = document.getElementById('blockedReason');
const reasonMap = {
  'blocked': 'This website is on the blocked list',
  'scheduled': 'This website is blocked during this time period',
  'timeLimit': 'Your daily time limit for this site has been reached',
  'focusMode': 'Focus Mode is active — only approved sites are allowed right now',
  'category': 'This website is in a blocked category',
  'countdown': 'Your time for this site has run out',
  'contentFilter': 'This website may contain inappropriate content'
};
const reasonText = reasonMap[reason] || 'This website is blocked';
reasonEl.textContent = reasonText;
reasonEl.style.display = 'block';

// ===== SHOW MOTIVATIONAL QUOTE =====
const quoteEl = document.getElementById('motivationalQuote');
const quoteTextEl = document.getElementById('quoteText');

function showQuote() {
  const quote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
  quoteTextEl.textContent = quote;
  quoteEl.style.display = 'flex';
}

// Check if motivational messages are enabled, show by default
try {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['motivationalMessages'], (data) => {
      if (data.motivationalMessages !== false) {
        showQuote();
      } else {
        quoteEl.style.display = 'none';
      }
    });
  } else {
    showQuote();
  }
} catch(e) {
  showQuote();
}

// ===== RETURN TO SAFETY BUTTON =====
document.getElementById('returnBtn').addEventListener('click', () => {
  // Try to get safety URL from storage, fall back to google.com
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['safetyUrl'], (data) => {
        const safetyUrl = data.safetyUrl || 'https://www.google.com';
        window.location.replace(safetyUrl);
      });
    } else {
      window.location.replace('https://www.google.com');
    }
  } catch(e) {
    window.location.replace('https://www.google.com');
  }
});
