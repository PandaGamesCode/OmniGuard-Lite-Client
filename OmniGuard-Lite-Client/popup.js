// OmniGuard Lite Client - Popup Script v4.2
// Countdowns ALWAYS count down — no pausing. Time is computed from endTimeMs timestamp.

const FOLDER_SITES = {
  '@social': ['facebook.com', 'twitter.com', 'x.com', 'instagram.com', 'tiktok.com', 'snapchat.com', 'reddit.com', 'linkedin.com', 'pinterest.com', 'tumblr.com'],
  '@gaming': ['twitch.tv', 'steam.com', 'epicgames.com', 'roblox.com', 'poki.com', 'crazygames.com', 'miniclip.com', 'kongregate.com'],
  '@streaming': ['netflix.com', 'hulu.com', 'disneyplus.com', 'hbomax.com', 'amazon.com', 'youtube.tv', 'appletv.com'],
  '@shopping': ['amazon.com', 'ebay.com', 'wish.com', 'aliexpress.com', 'target.com', 'walmart.com', 'etsy.com', 'shein.com'],
  '@gambling': ['poker.com', 'bet365.com', 'draftkings.com', 'fanduel.com', 'betmgm.com', '888.com'],
  '@news': ['cnn.com', 'foxnews.com', 'buzzfeed.com', 'huffpost.com', 'dailymail.co.uk'],
  '@messaging': ['web.whatsapp.com', 'web.telegram.org', 'discord.com', 'messenger.com', 'slack.com'],
  '@video': ['youtube.com', 'vimeo.com', 'dailymotion.com', 'twitch.tv'],
  '@music': ['spotify.com', 'soundcloud.com', 'music.apple.com', 'pandora.com'],
  '@education': ['khanacademy.org', 'coursera.org', 'edx.org', 'duolingo.com', 'quizlet.com']
};

function expandFolders(url) {
  const trimmed = url.trim().toLowerCase();
  // Merge defaults with any overrides (populated from storage)
  const effectiveFolders = { ...FOLDER_SITES, ...(window._folderOverrides || {}) };
  if (trimmed.startsWith('@') && effectiveFolders[trimmed]) {
    return effectiveFolders[trimmed].map(s => s.replace(/^https?:\/\//, '').replace(/^www\./, ''));
  }
  return [trimmed.replace(/^https?:\/\//, '').replace(/^www\./, '')];
}

// Format milliseconds into MM:SS display
function formatMsAsTimer(ms) {
  if (ms <= 0) return '00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// Compute remaining ms from a countdown object
function getCountdownRemainingMs(c) {
  if (c.expired) return 0;
  if (c.endTimeMs != null) {
    return Math.max(0, c.endTimeMs - Date.now());
  }
  // Legacy fallback
  if (c.remainingMinutes != null) {
    return c.remainingMinutes * 60000;
  }
  return 0;
}

document.addEventListener('DOMContentLoaded', () => {
  const statusBadge = document.getElementById('statusBadge');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const pinSetupSection = document.getElementById('pinSetupSection');
  const pinEntrySection = document.getElementById('pinEntrySection');
  const controlsSection = document.getElementById('controlsSection');
  const focusDurationSection = document.getElementById('focusDurationSection');
  const newPinInput = document.getElementById('newPinInput');
  const confirmPinInput = document.getElementById('confirmPinInput');
  const pinInput = document.getElementById('pinInput');
  const setPinBtn = document.getElementById('setPinBtn');
  const setupFeedback = document.getElementById('setupFeedback');
  const pinFeedback = document.getElementById('pinFeedback');
  const activeToggle = document.getElementById('activeToggle');
  const settingsBtn = document.getElementById('settingsBtn');
  const lockBtn = document.getElementById('lockBtn');
  const blockedCount = document.getElementById('blockedCount');
  const scheduledCount = document.getElementById('scheduledCount');
  const limitCount = document.getElementById('limitCount');

  // Focus mode elements
  const focusBanner = document.getElementById('focusBanner');
  const focusBannerTimer = document.getElementById('focusBannerTimer');
  const focusInfoCard = document.getElementById('focusInfoCard');
  const focusInfoTimer = document.getElementById('focusInfoTimer');
  const endFocusBtn = document.getElementById('endFocusBtn');
  const startFocusBtn = document.getElementById('startFocusBtn');
  const cancelFocusPickBtn = document.getElementById('cancelFocusPickBtn');
  const customDuration = document.getElementById('customDuration');
  const customMinutes = document.getElementById('customMinutes');
  const startCustomFocusBtn = document.getElementById('startCustomFocusBtn');

  // Countdown elements
  const countdownBanner = document.getElementById('countdownBanner');
  const countdownBannerInfo = document.getElementById('countdownBannerInfo');
  const countdownDisplay = document.getElementById('countdownDisplay');
  const countdownListEl = document.getElementById('countdownList');
  const showCountdownLauncher = document.getElementById('showCountdownLauncher');
  const countdownLauncher = document.getElementById('countdownLauncher');
  const quickCountdownUrl = document.getElementById('quickCountdownUrl');
  const quickCountdownCustomMin = document.getElementById('quickCountdownCustomMin');
  const startQuickCountdown = document.getElementById('startQuickCountdown');
  const cancelQuickCountdown = document.getElementById('cancelQuickCountdown');

  // Countdown entry elements (from PIN screen)
  const countdownEntrySection = document.getElementById('countdownEntrySection');
  const showCountdownEntryBtn = document.getElementById('showCountdownEntryBtn');
  const entryCountdownUrl = document.getElementById('entryCountdownUrl');
  const entryCountdownCustomMin = document.getElementById('entryCountdownCustomMin');
  const createEntryCountdown = document.getElementById('createEntryCountdown');
  const cancelEntryCountdown = document.getElementById('cancelEntryCountdown');
  const entryCountdownFeedback = document.getElementById('entryCountdownFeedback');

  // Timer intervals
  let focusTimerInterval = null;
  let countdownTimerInterval = null;
  let countdownCacheRefreshInterval = null;

  // Track whether controls are in child mode (limited UI)
  let isChildMode = false;

  // Cached countdown data for smooth 1-second updates
  let cachedCountdowns = [];

  // ===== 1-SECOND COUNTDOWN DISPLAY TIMER =====
  // This runs immediately and updates both the banner and the unlocked display
  function startGlobalCountdownTimer() {
    if (countdownTimerInterval) clearInterval(countdownTimerInterval);

    countdownTimerInterval = setInterval(() => {
      updateCountdownBannerFromCache();
      // Only update the detailed list if controls are visible
      if (controlsSection.style.display !== 'none') {
        updateCountdownListFromCache();
      }
    }, 1000);
  }

  // Periodic cache refresh from storage
  function startCacheRefresh() {
    if (countdownCacheRefreshInterval) clearInterval(countdownCacheRefreshInterval);
    countdownCacheRefreshInterval = setInterval(() => {
      chrome.storage.local.get(['countdowns'], (data) => {
        cachedCountdowns = data.countdowns || [];
      });
    }, 5000);
  }

  // Listen for storage changes (instant updates)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.countdowns) {
      cachedCountdowns = changes.countdowns.newValue || [];
    }
    if (area === 'local' && changes.folderOverrides) {
      window._folderOverrides = changes.folderOverrides.newValue || {};
    }
  });

  // ===== COUNTDOWN BANNER (visible without PIN) =====
  function updateCountdownBannerFromCache() {
    const activeCountdowns = cachedCountdowns.filter(c => {
      const remaining = getCountdownRemainingMs(c);
      return !c.expired && remaining > 0;
    });

    if (activeCountdowns.length > 0) {
      countdownBanner.style.display = 'flex';
      if (activeCountdowns.length === 1) {
        const c = activeCountdowns[0];
        const timeStr = formatMsAsTimer(getCountdownRemainingMs(c));
        countdownBannerInfo.textContent = `${c.url}: ${timeStr} remaining`;
      } else {
        countdownBannerInfo.textContent = `${activeCountdowns.length} active countdowns`;
      }
    } else {
      countdownBanner.style.display = 'none';
    }
  }

  // ===== COUNTDOWN LIST (inside unlocked controls) =====
  function updateCountdownListFromCache() {
    const active = cachedCountdowns.filter(c => {
      const remaining = getCountdownRemainingMs(c);
      return !c.expired || remaining > 0;
    });

    if (active.length > 0) {
      countdownDisplay.style.display = 'block';
      countdownListEl.innerHTML = active.map(c => {
        const remainingMs = getCountdownRemainingMs(c);
        const isExpired = c.expired || remainingMs <= 0;
        const timeStr = isExpired ? '⛔ Expired' : formatMsAsTimer(remainingMs);

        return `
          <div class="countdown-list-item">
            <span class="countdown-list-url">${c.url}${c.pinProtected ? ' 🔒' : ''}</span>
            <span class="countdown-list-time">${timeStr}</span>
          </div>
        `;
      }).join('');
    } else {
      countdownDisplay.style.display = 'none';
    }
  }

  // ===== LOAD STATE =====
  chrome.storage.local.get(['pin', 'isActive', 'setupComplete', 'blockedSites', 'scheduledBlocks', 'timeLimits', 'focusMode', 'countdowns', 'updateAvailable', 'latestVersion', 'folderOverrides'], (data) => {
    // Cache folder overrides for expandFolders
    window._folderOverrides = data.folderOverrides || {};
    updateStatusBadge(data.isActive);
    updateFocusBanner(data.focusMode);
    updateUpdateIndicator(data.updateAvailable, data.latestVersion);

    // Cache countdowns and immediately start displaying
    cachedCountdowns = data.countdowns || [];
    updateCountdownBannerFromCache();

    if (!data.pin || !data.setupComplete) {
      pinSetupSection.style.display = 'flex';
      pinEntrySection.style.display = 'none';
      controlsSection.style.display = 'none';
    } else {
      pinSetupSection.style.display = 'none';
      pinEntrySection.style.display = 'flex';
      controlsSection.style.display = 'none';
      pinInput.focus();
    }

    blockedCount.textContent = (data.blockedSites || []).filter(s => s.enabled).length;
    scheduledCount.textContent = (data.scheduledBlocks || []).filter(s => s.enabled).length;
    limitCount.textContent = (data.timeLimits || []).filter(s => s.enabled).length;
  });

  // Start the global countdown timer immediately (for banner)
  startGlobalCountdownTimer();
  startCacheRefresh();

  function updateStatusBadge(isActive) {
    statusDot.className = 'status-dot ' + (isActive ? 'active' : 'inactive');
    statusText.textContent = isActive ? 'Active' : 'Inactive';
  }

  // ===== UPDATE INDICATOR =====
  function updateUpdateIndicator(updateAvailable, latestVersion) {
    const indicator = document.getElementById('updateIndicator');
    if (updateAvailable && latestVersion) {
      indicator.style.display = 'inline-block';
      indicator.title = 'Update available: v' + latestVersion;
    } else {
      indicator.style.display = 'none';
    }
  }

  // ===== FOCUS MODE TIMER =====
  function updateFocusBanner(focusMode) {
    if (focusTimerInterval) {
      clearInterval(focusTimerInterval);
      focusTimerInterval = null;
    }

    if (focusMode && focusMode.enabled && focusMode.endTime) {
      focusBanner.style.display = 'flex';

      const updateTimer = () => {
        const remaining = focusMode.endTime - Date.now();
        if (remaining <= 0) {
          focusBannerTimer.textContent = 'Ending...';
          clearInterval(focusTimerInterval);
          focusTimerInterval = null;
          chrome.storage.local.get(['focusMode'], (data) => {
            updateFocusBanner(data.focusMode);
          });
          return;
        }
        const timerText = formatMsAsTimer(remaining) + ' remaining';
        focusBannerTimer.textContent = timerText;
        if (focusInfoTimer) focusInfoTimer.textContent = formatMsAsTimer(remaining);
      };

      updateTimer();
      focusTimerInterval = setInterval(updateTimer, 1000);
    } else {
      focusBanner.style.display = 'none';
    }
  }

  // ===== PIN SETUP FLOW =====
  newPinInput.addEventListener('input', () => {
    newPinInput.value = newPinInput.value.replace(/[^0-9]/g, '');
    checkPinSetup();
  });

  confirmPinInput.addEventListener('input', () => {
    confirmPinInput.value = confirmPinInput.value.replace(/[^0-9]/g, '');
    checkPinSetup();
  });

  function checkPinSetup() {
    const newPin = newPinInput.value;
    const confirmPin = confirmPinInput.value;

    if (newPin.length === 4 && confirmPin.length === 4) {
      if (newPin === confirmPin) {
        setupFeedback.textContent = 'PINs match!';
        setupFeedback.className = 'pin-feedback success';
        setPinBtn.disabled = false;
      } else {
        setupFeedback.textContent = 'PINs do not match';
        setupFeedback.className = 'pin-feedback error';
        setPinBtn.disabled = true;
      }
    } else {
      setupFeedback.textContent = '';
      setPinBtn.disabled = true;
    }
  }

  setPinBtn.addEventListener('click', () => {
    const newPin = newPinInput.value;
    chrome.storage.local.set({
      pin: newPin,
      setupComplete: true,
      isActive: true,
      blockedSites: [],
      scheduledBlocks: [],
      timeLimits: [],
      countdowns: [],
      focusMode: { enabled: false, allowedSites: ['wikipedia.org', 'khanacademy.org'], endTime: null, childActivated: false },
      safeSearch: true,
      categoryBlocks: {
        socialMedia: false, gaming: false, streaming: false, shopping: false, gambling: false,
        messaging: false, video: false, music: false, news: false
      },
      usageHistory: {},
      motivationalMessages: true,
      contentFilter: false,
      contentFilterLevel: 'moderate',
      contentFilterWhitelist: [],
      safetyUrl: 'https://www.google.com',
      blockedOriginalUrls: {},
      customCategories: [],
      notifiedCountdowns: {},
      categoryOverrides: {},
      folderOverrides: {}
    }, () => {
      showControls(true);
      updateStatusBadge(true);
    });
  });

  // ===== PIN ENTRY FLOW =====
  pinInput.addEventListener('input', () => {
    pinInput.value = pinInput.value.replace(/[^0-9]/g, '');
    if (pinInput.value.length === 4) {
      verifyPin();
    }
  });

  function verifyPin() {
    const enteredPin = pinInput.value;
    chrome.storage.local.get(['pin'], (data) => {
      if (enteredPin === data.pin) {
        pinInput.className = 'pin-input success';
        pinFeedback.textContent = 'Correct!';
        pinFeedback.className = 'pin-feedback success';
        setTimeout(() => showControls(false), 400);
      } else {
        pinInput.className = 'pin-input error';
        pinFeedback.textContent = 'Incorrect PIN';
        pinFeedback.className = 'pin-feedback error';
        setTimeout(() => {
          pinInput.className = 'pin-input';
          pinInput.value = '';
          pinFeedback.textContent = '';
          pinFeedback.className = 'pin-feedback';
        }, 1000);
      }
    });
  }

  function showControls(isNewSetup) {
    pinSetupSection.style.display = 'none';
    pinEntrySection.style.display = 'none';
    focusDurationSection.style.display = 'none';

    // Parent unlocked — ensure child-mode is off so all controls are visible
    controlsSection.classList.remove('child-mode');
    isChildMode = false;
    controlsSection.style.display = 'flex';

    if (isNewSetup) {
      activeToggle.checked = true;
    } else {
      chrome.storage.local.get(['isActive', 'focusMode', 'countdowns'], (data) => {
        activeToggle.checked = data.isActive || false;

        if (data.focusMode && data.focusMode.enabled) {
          focusInfoCard.style.display = 'flex';
          if (data.focusMode.endTime) {
            startFocusInfoTimer(data.focusMode.endTime);
          }
        } else {
          focusInfoCard.style.display = 'none';
        }

        // Update cache with latest data
        cachedCountdowns = data.countdowns || [];
        updateCountdownListFromCache();
      });
    }
  }

  function startFocusInfoTimer(endTime) {
    if (focusTimerInterval) clearInterval(focusTimerInterval);

    const updateTimer = () => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        focusInfoTimer.textContent = '00:00';
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
        return;
      }
      focusInfoTimer.textContent = formatMsAsTimer(remaining);
    };

    updateTimer();
    focusTimerInterval = setInterval(updateTimer, 1000);
  }

  // ===== TOGGLE =====
  activeToggle.addEventListener('change', () => {
    const isActive = activeToggle.checked;
    chrome.storage.local.set({ isActive }, () => {
      updateStatusBadge(isActive);
      chrome.runtime.sendMessage({ type: 'toggleActive', isActive });
    });
  });

  // ===== SETTINGS & LOCK =====
  settingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  lockBtn.addEventListener('click', () => {
    controlsSection.style.display = 'none';
    controlsSection.classList.remove('child-mode');
    isChildMode = false;
    pinEntrySection.style.display = 'flex';
    pinInput.value = '';
    pinFeedback.textContent = '';
    pinFeedback.className = 'pin-feedback';
    pinInput.className = 'pin-input';
    pinInput.focus();
    if (focusTimerInterval) {
      clearInterval(focusTimerInterval);
      focusTimerInterval = null;
    }
    countdownLauncher.style.display = 'none';
  });

  // ===== FOCUS MODE =====
  startFocusBtn.addEventListener('click', () => {
    pinEntrySection.style.display = 'none';
    focusDurationSection.style.display = 'flex';
  });

  cancelFocusPickBtn.addEventListener('click', () => {
    focusDurationSection.style.display = 'none';
    pinEntrySection.style.display = 'flex';
    customDuration.style.display = 'none';
  });

  document.querySelectorAll('.duration-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const minutes = parseInt(btn.dataset.minutes);
      if (minutes === 0) {
        customDuration.style.display = 'flex';
      } else {
        activateFocusMode(minutes);
      }
    });
  });

  startCustomFocusBtn.addEventListener('click', () => {
    const minutes = parseInt(customMinutes.value);
    if (minutes && minutes > 0) {
      activateFocusMode(minutes);
    }
  });

  function activateFocusMode(minutes) {
    chrome.storage.local.get(['focusMode'], (data) => {
      const focus = data.focusMode || { enabled: false, allowedSites: ['wikipedia.org', 'khanacademy.org'], endTime: null, childActivated: false };
      focus.enabled = true;
      focus.endTime = Date.now() + minutes * 60000;
      focus.childActivated = true;

      chrome.storage.local.set({ focusMode: focus }, () => {
        focusDurationSection.style.display = 'none';
        pinEntrySection.style.display = 'none';
        pinSetupSection.style.display = 'none';

        // Add child-mode class to hide restricted elements (Protection toggle, stats, settings, lock, countdown launcher)
        controlsSection.classList.add('child-mode');
        isChildMode = true;
        controlsSection.style.display = 'flex';

        focusInfoCard.style.display = 'flex';
        startFocusInfoTimer(focus.endTime);
        updateFocusBanner(focus);

        chrome.runtime.sendMessage({ type: 'toggleActive', isActive: true });
      });
    });
  }

  endFocusBtn.addEventListener('click', () => {
    chrome.storage.local.get(['focusMode'], (data) => {
      const focus = data.focusMode || {};
      focus.enabled = false;
      focus.endTime = null;
      focus.childActivated = false;

      chrome.storage.local.set({ focusMode: focus }, () => {
        focusInfoCard.style.display = 'none';
        updateFocusBanner(focus);
        if (focusTimerInterval) {
          clearInterval(focusTimerInterval);
          focusTimerInterval = null;
        }

        // If in child mode, return to PIN entry screen instead of staying on controls
        if (isChildMode) {
          controlsSection.style.display = 'none';
          controlsSection.classList.remove('child-mode');
          isChildMode = false;
          pinEntrySection.style.display = 'flex';
          pinInput.value = '';
          pinFeedback.textContent = '';
          pinFeedback.className = 'pin-feedback';
          pinInput.className = 'pin-input';
          pinInput.focus();
        }
      });
    });
  });

  // ===== COUNTDOWN ENTRY FROM PIN SCREEN =====
  showCountdownEntryBtn.addEventListener('click', () => {
    pinEntrySection.style.display = 'none';
    countdownEntrySection.style.display = 'flex';
    entryCountdownUrl.value = '';
    entryCountdownCustomMin.value = '';
    entryCountdownFeedback.textContent = '';
    document.querySelectorAll('.entry-time-btn').forEach(b => b.classList.remove('active'));
    selectedEntryMinutes = 0;
  });

  cancelEntryCountdown.addEventListener('click', () => {
    countdownEntrySection.style.display = 'none';
    pinEntrySection.style.display = 'flex';
    pinInput.focus();
  });

  let selectedEntryMinutes = 0;
  document.querySelectorAll('.entry-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.entry-time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedEntryMinutes = parseInt(btn.dataset.minutes);
      entryCountdownCustomMin.value = '';
    });
  });

  entryCountdownCustomMin.addEventListener('input', () => {
    const val = parseInt(entryCountdownCustomMin.value);
    if (val > 0) {
      document.querySelectorAll('.entry-time-btn').forEach(b => b.classList.remove('active'));
      selectedEntryMinutes = val;
    }
  });

  createEntryCountdown.addEventListener('click', () => {
    const url = entryCountdownUrl.value.trim();
    const minutes = selectedEntryMinutes || parseInt(entryCountdownCustomMin.value);

    if (!url) {
      entryCountdownFeedback.textContent = 'Please enter a URL or @folder';
      entryCountdownFeedback.className = 'pin-feedback error';
      return;
    }
    if (!minutes || minutes <= 0) {
      entryCountdownFeedback.textContent = 'Please select a time';
      entryCountdownFeedback.className = 'pin-feedback error';
      return;
    }

    // No PIN required to create — same as Focus Session
    chrome.storage.local.get(['countdowns'], (data) => {
      const expandedSites = expandFolders(url);
      const countdowns = data.countdowns || [];

      for (const siteUrl of expandedSites) {
        if (siteUrl) {
          countdowns.push({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
            url: siteUrl,
            remainingMinutes: minutes,
            initialMinutes: minutes,
            endTimeMs: Date.now() + minutes * 60000,
            enabled: true,
            expired: false,
            pinProtected: true
          });
        }
      }

      chrome.storage.local.set({ countdowns }, () => {
        try {
          chrome.runtime.sendMessage({ type: 'checkAllTabs' });
        } catch(e) {}

        // Show success and go back to PIN entry
        entryCountdownFeedback.textContent = 'Countdown created!';
        entryCountdownFeedback.className = 'pin-feedback success';
        cachedCountdowns = countdowns;
        updateCountdownBannerFromCache();

        setTimeout(() => {
          countdownEntrySection.style.display = 'none';
          pinEntrySection.style.display = 'flex';
          pinInput.value = '';
          pinFeedback.textContent = '';
          entryCountdownFeedback.textContent = '';
          selectedEntryMinutes = 0;
        }, 1200);
      });
    });
  });

  // ===== QUICK COUNTDOWN LAUNCHER =====
  showCountdownLauncher.addEventListener('click', () => {
    countdownLauncher.style.display = countdownLauncher.style.display === 'none' ? 'flex' : 'none';
  });

  cancelQuickCountdown.addEventListener('click', () => {
    countdownLauncher.style.display = 'none';
    quickCountdownUrl.value = '';
    quickCountdownCustomMin.value = '';
    document.querySelectorAll('.quick-time-btn').forEach(b => b.classList.remove('active'));
  });

  let selectedQuickMinutes = 0;
  document.querySelectorAll('.quick-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.quick-time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedQuickMinutes = parseInt(btn.dataset.minutes);
      quickCountdownCustomMin.value = '';
    });
  });

  quickCountdownCustomMin.addEventListener('input', () => {
    const val = parseInt(quickCountdownCustomMin.value);
    if (val > 0) {
      document.querySelectorAll('.quick-time-btn').forEach(b => b.classList.remove('active'));
      selectedQuickMinutes = val;
    }
  });

  startQuickCountdown.addEventListener('click', () => {
    const url = quickCountdownUrl.value.trim();
    const minutes = selectedQuickMinutes || parseInt(quickCountdownCustomMin.value);
    if (!url || !minutes) return;

    const expandedSites = expandFolders(url);

    chrome.storage.local.get(['countdowns'], (data) => {
      const countdowns = data.countdowns || [];
      for (const siteUrl of expandedSites) {
        if (siteUrl) {
          countdowns.push({
            id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
            url: siteUrl,
            remainingMinutes: minutes,
            initialMinutes: minutes,
            endTimeMs: Date.now() + minutes * 60000,
            enabled: true,
            expired: false,
            pinProtected: true
          });
        }
      }

      chrome.storage.local.set({ countdowns }, () => {
        try {
          chrome.runtime.sendMessage({ type: 'checkAllTabs' });
        } catch(e) {}

        countdownLauncher.style.display = 'none';
        quickCountdownUrl.value = '';
        quickCountdownCustomMin.value = '';
        selectedQuickMinutes = 0;
        document.querySelectorAll('.quick-time-btn').forEach(b => b.classList.remove('active'));

        // Update cache immediately
        cachedCountdowns = countdowns;
        updateCountdownBannerFromCache();
        updateCountdownListFromCache();
      });
    });
  });
});
