// OmniGuard Lite Client - Options Page Script v3.0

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

const CATEGORY_LISTS = {
  socialMedia: ['facebook.com', 'twitter.com', 'x.com', 'instagram.com', 'tiktok.com', 'snapchat.com', 'reddit.com', 'linkedin.com', 'pinterest.com', 'tumblr.com'],
  gaming: ['twitch.tv', 'steam.com', 'epicgames.com', 'roblox.com', 'poki.com', 'crazygames.com', 'miniclip.com', 'kongregate.com'],
  streaming: ['netflix.com', 'hulu.com', 'disneyplus.com', 'hbomax.com', 'amazon.com', 'youtube.tv', 'appletv.com'],
  shopping: ['amazon.com', 'ebay.com', 'wish.com', 'aliexpress.com', 'target.com', 'walmart.com', 'etsy.com', 'shein.com'],
  gambling: ['poker.com', 'bet365.com', 'draftkings.com', 'fanduel.com', 'betmgm.com', '888.com'],
  messaging: ['web.whatsapp.com', 'web.telegram.org', 'discord.com', 'messenger.com', 'slack.com'],
  video: ['youtube.com', 'vimeo.com', 'dailymotion.com', 'twitch.tv'],
  music: ['spotify.com', 'soundcloud.com', 'music.apple.com', 'pandora.com'],
  news: ['cnn.com', 'foxnews.com', 'buzzfeed.com', 'huffpost.com', 'dailymail.co.uk']
};

const CATEGORY_NAMES = {
  socialMedia: 'Social Media',
  gaming: 'Gaming',
  streaming: 'Streaming',
  shopping: 'Shopping',
  gambling: 'Gambling',
  messaging: 'Messaging',
  video: 'Video',
  music: 'Music',
  news: 'News'
};

const CATEGORY_ICONS = {
  socialMedia: '📱',
  gaming: '🎮',
  streaming: '📺',
  shopping: '🛍️',
  gambling: '🎰',
  messaging: '💬',
  video: '🎬',
  music: '🎵',
  news: '📰'
};

let currentData = {};
let focusTimerInterval = null;

document.addEventListener('DOMContentLoaded', () => {
  // Check if PIN is set
  chrome.storage.local.get(['pin', 'setupComplete'], (data) => {
    if (!data.pin || !data.setupComplete) {
      document.getElementById('setupScreen').style.display = 'flex';
      document.getElementById('pinScreen').style.display = 'none';
      document.getElementById('dashboard').style.display = 'none';
    } else {
      document.getElementById('pinScreen').style.display = 'flex';
      document.getElementById('setupScreen').style.display = 'none';
      document.getElementById('dashboard').style.display = 'none';
      document.getElementById('optionsPinInput').focus();
    }
  });

  // ===== PIN Entry =====
  const optionsPinInput = document.getElementById('optionsPinInput');
  const optionsUnlockBtn = document.getElementById('optionsUnlockBtn');

  optionsPinInput.addEventListener('input', () => {
    optionsPinInput.value = optionsPinInput.value.replace(/[^0-9]/g, '');
  });

  optionsUnlockBtn.addEventListener('click', verifyOptionsPin);
  optionsPinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') verifyOptionsPin();
  });

  function verifyOptionsPin() {
    const enteredPin = optionsPinInput.value;
    chrome.storage.local.get(['pin'], (data) => {
      if (enteredPin === data.pin) {
        optionsPinInput.className = 'pin-field success';
        showDashboard();
      } else {
        optionsPinInput.className = 'pin-field error';
        document.getElementById('optionsPinMsg').textContent = 'Incorrect PIN';
        document.getElementById('optionsPinMsg').className = 'pin-msg error';
        setTimeout(() => {
          optionsPinInput.className = 'pin-field';
          optionsPinInput.value = '';
          document.getElementById('optionsPinMsg').textContent = '';
        }, 1000);
      }
    });
  }

  // ===== PIN Setup =====
  const setupNewPin = document.getElementById('setupNewPin');
  const setupConfirmPin = document.getElementById('setupConfirmPin');
  const setupBtn = document.getElementById('setupBtn');

  setupNewPin.addEventListener('input', () => {
    setupNewPin.value = setupNewPin.value.replace(/[^0-9]/g, '');
    checkSetup();
  });

  setupConfirmPin.addEventListener('input', () => {
    setupConfirmPin.value = setupConfirmPin.value.replace(/[^0-9]/g, '');
    checkSetup();
  });

  function checkSetup() {
    const newPin = setupNewPin.value;
    const confirm = setupConfirmPin.value;
    if (newPin.length === 4 && confirm.length === 4) {
      if (newPin === confirm) {
        document.getElementById('setupMsg').textContent = 'PINs match! ✓';
        document.getElementById('setupMsg').className = 'pin-msg success';
        setupBtn.disabled = false;
      } else {
        document.getElementById('setupMsg').textContent = 'PINs do not match';
        document.getElementById('setupMsg').className = 'pin-msg error';
        setupBtn.disabled = true;
      }
    } else {
      document.getElementById('setupMsg').textContent = '';
      setupBtn.disabled = true;
    }
  }

  setupBtn.addEventListener('click', () => {
    const newPin = setupNewPin.value;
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
      categoryBlocks: { socialMedia: false, gaming: false, streaming: false, shopping: false, gambling: false, messaging: false, video: false, music: false, news: false },
      usageHistory: {},
      motivationalMessages: true,
      contentFilter: false,
      contentFilterLevel: 'moderate',
      contentFilterWhitelist: [],
      safetyUrl: 'https://www.google.com',
      blockedOriginalUrls: {},
      notifiedToday: {},
      notifiedCountdowns: {},
      customCategories: [],
      categoryOverrides: {},
      folderOverrides: {}
    }, () => {
      showDashboard();
    });
  });

  // ===== Show Dashboard =====
  function showDashboard() {
    document.getElementById('pinScreen').style.display = 'none';
    document.getElementById('setupScreen').style.display = 'none';
    document.getElementById('dashboard').style.display = 'flex';
    loadAllData();
  }

  function loadAllData() {
    chrome.storage.local.get(null, (data) => {
      currentData = data;
      renderBlockedSites();
      renderScheduledBlocks();
      renderTimeLimits();
      renderFocusMode();
      renderCountdowns();
      renderCustomCategories();
      renderCategories();
      renderFolders();
      renderGeneral();
    });
  }

  // ===== Tab Navigation =====
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      item.classList.add('active');
      document.getElementById('tab-' + item.dataset.tab).classList.add('active');
    });
  });

  // ===== Lock Dashboard =====
  document.getElementById('lockDashBtn').addEventListener('click', () => {
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('pinScreen').style.display = 'flex';
    document.getElementById('optionsPinInput').value = '';
    document.getElementById('optionsPinInput').className = 'pin-field';
    document.getElementById('optionsPinMsg').textContent = '';
    document.getElementById('optionsPinInput').focus();
    if (focusTimerInterval) {
      clearInterval(focusTimerInterval);
      focusTimerInterval = null;
    }
  });

  // ===== Helper: Generate unique ID =====
  function genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  // ===== Helper: Save and notify background to check all tabs =====
  function saveData(key, value, callback) {
    currentData[key] = value;
    chrome.storage.local.set({ [key]: value }, () => {
      // Notify background to re-check all tabs (BUG 5 fix)
      try {
        chrome.runtime.sendMessage({ type: 'checkAllTabs' });
      } catch(e) {
        // Extension context may be invalidated
      }
      if (callback) callback();
    });
  }

  // ===== Helper: Get effective folders (hardcoded defaults merged with overrides) =====
  function getEffectiveFolders() {
    const overrides = currentData.folderOverrides || {};
    const merged = {};
    for (const [key, sites] of Object.entries(FOLDER_SITES)) {
      merged[key] = sites;
    }
    for (const [key, sites] of Object.entries(overrides)) {
      merged[key] = sites;
    }
    return merged;
  }

  // ===== Helper: Expand folder references (also includes custom categories) =====
  function expandFolders(url) {
    const trimmed = url.trim().toLowerCase();
    const effectiveFolders = getEffectiveFolders();
    if (trimmed.startsWith('@') && effectiveFolders[trimmed]) {
      return effectiveFolders[trimmed].map(s => s.replace(/^https?:\/\//, '').replace(/^www\./, ''));
    }
    // Also check custom categories
    if (trimmed.startsWith('@')) {
      const customCats = currentData.customCategories || [];
      const match = customCats.find(c => '@' + c.name.toLowerCase().replace(/\s+/g, '') === trimmed);
      if (match) {
        return match.sites.map(s => s.replace(/^https?:\/\//, '').replace(/^www\./, ''));
      }
    }
    return [trimmed.replace(/^https?:\/\//, '').replace(/^www\./, '')];
  }

  // ===== FOLDER AUTOCOMPLETE =====
  function setupFolderAutocomplete(inputId, dropdownId) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    if (!input || !dropdown) return;

    input.addEventListener('input', () => {
      const val = input.value.trim().toLowerCase();
      if (val.startsWith('@') || val === '@') {
        // Include both built-in folders (with overrides) and custom categories
        const allFolders = getEffectiveFolders();
        const customCats = currentData.customCategories || [];
        for (const cat of customCats) {
          const key = '@' + cat.name.toLowerCase().replace(/\s+/g, '');
          allFolders[key] = cat.sites;
        }
        const matches = Object.keys(allFolders).filter(f => f.startsWith(val));
        if (matches.length > 0) {
          dropdown.innerHTML = matches.map(f => 
            `<div class="folder-option" data-folder="${f}">${f} <span class="folder-count">(${allFolders[f].length} sites)</span></div>`
          ).join('');
          dropdown.style.display = 'block';
        } else {
          dropdown.style.display = 'none';
        }
      } else {
        dropdown.style.display = 'none';
      }
    });

    dropdown.addEventListener('click', (e) => {
      const option = e.target.closest('.folder-option');
      if (option) {
        input.value = option.dataset.folder;
        dropdown.style.display = 'none';
      }
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    });
  }

  setupFolderAutocomplete('newBlockedUrl', 'blockedFolderDropdown');
  setupFolderAutocomplete('newScheduleUrl', 'scheduledFolderDropdown');
  setupFolderAutocomplete('newTimeLimitUrl', 'timelimitFolderDropdown');

  // ===== BLOCKED SITES =====
  function renderBlockedSites() {
    const list = document.getElementById('blockedList');
    const sites = currentData.blockedSites || [];
    
    if (sites.length === 0) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">🛡️</div>
        <div class="empty-state-text">No blocked sites yet. Add one above.</div>
      </div>`;
      return;
    }

    list.innerHTML = sites.map(site => {
      const isPathBlock = site.url.includes('/');
      const blockType = isPathBlock ? 'Path only' : 'Entire domain';
      return `
      <div class="list-item" data-id="${site.id}">
        <div class="item-info">
          <span class="item-url">${site.url}${isPathBlock ? ' <span class="path-badge">Path</span>' : ''}</span>
          <span class="item-detail">${site.enabled ? 'Active' : 'Disabled'} — ${blockType}</span>
        </div>
        <div class="item-actions">
          <label class="toggle-switch">
            <input type="checkbox" ${site.enabled ? 'checked' : ''} data-action="toggle-blocked" data-id="${site.id}">
            <span class="toggle-slider"></span>
          </label>
          <button class="btn-delete" data-action="delete-blocked" data-id="${site.id}">Delete</button>
        </div>
      </div>
    `}).join('');
  }

  // Add blocked site form
  document.getElementById('addBlockedBtn').addEventListener('click', () => {
    document.getElementById('addBlockedForm').style.display = 'flex';
    document.getElementById('newBlockedUrl').focus();
  });

  document.getElementById('cancelBlockedBtn').addEventListener('click', () => {
    document.getElementById('addBlockedForm').style.display = 'none';
    document.getElementById('newBlockedUrl').value = '';
  });

  document.getElementById('saveBlockedBtn').addEventListener('click', () => {
    const url = document.getElementById('newBlockedUrl').value.trim();
    if (!url) return;
    
    const sites = currentData.blockedSites || [];
    const expandedSites = expandFolders(url);
    
    for (const siteUrl of expandedSites) {
      if (siteUrl && !sites.some(s => s.url === siteUrl)) {
        sites.push({ id: genId(), url: siteUrl, enabled: true });
      }
    }
    
    saveData('blockedSites', sites, () => {
      renderBlockedSites();
      document.getElementById('addBlockedForm').style.display = 'none';
      document.getElementById('newBlockedUrl').value = '';
    });
  });

  // Blocked sites event delegation
  document.getElementById('blockedList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="delete-blocked"]');
    if (!btn) return;
    const sites = currentData.blockedSites.filter(s => s.id !== btn.dataset.id);
    saveData('blockedSites', sites, renderBlockedSites);
  });

  document.getElementById('blockedList').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-action="toggle-blocked"]');
    if (!cb) return;
    const id = cb.dataset.id;
    const sites = currentData.blockedSites.map(s => 
      s.id === id ? { ...s, enabled: cb.checked } : s
    );
    saveData('blockedSites', sites, renderBlockedSites);
  });

  // ===== SCHEDULED BLOCKS =====
  function renderScheduledBlocks() {
    const list = document.getElementById('scheduledList');
    const schedules = currentData.scheduledBlocks || [];
    
    if (schedules.length === 0) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">⏰</div>
        <div class="empty-state-text">No scheduled blocks yet.</div>
      </div>`;
      return;
    }

    list.innerHTML = schedules.map(s => `
      <div class="list-item" data-id="${s.id}">
        <div class="item-info">
          <span class="item-url">${s.url}</span>
          <span class="item-detail">${(s.days || []).join(', ')} ${s.startTime} - ${s.endTime}</span>
        </div>
        <div class="item-actions">
          <label class="toggle-switch">
            <input type="checkbox" ${s.enabled ? 'checked' : ''} data-action="toggle-scheduled" data-id="${s.id}">
            <span class="toggle-slider"></span>
          </label>
          <button class="btn-delete" data-action="delete-scheduled" data-id="${s.id}">Delete</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('addScheduledBtn').addEventListener('click', () => {
    document.getElementById('addScheduledForm').style.display = 'flex';
  });

  document.getElementById('cancelScheduledBtn').addEventListener('click', () => {
    document.getElementById('addScheduledForm').style.display = 'none';
  });

  document.getElementById('saveScheduledBtn').addEventListener('click', () => {
    const url = document.getElementById('newScheduleUrl').value.trim();
    if (!url) return;
    
    const days = Array.from(document.querySelectorAll('.day-cb:checked')).map(cb => cb.value);
    const startTime = document.getElementById('newScheduleStart').value;
    const endTime = document.getElementById('newScheduleEnd').value;
    
    const schedules = currentData.scheduledBlocks || [];
    const expandedSites = expandFolders(url);

    for (const siteUrl of expandedSites) {
      if (siteUrl) {
        schedules.push({ id: genId(), url: siteUrl, days, startTime, endTime, enabled: true });
      }
    }

    saveData('scheduledBlocks', schedules, () => {
      renderScheduledBlocks();
      document.getElementById('addScheduledForm').style.display = 'none';
      document.getElementById('newScheduleUrl').value = '';
    });
  });

  document.getElementById('scheduledList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="delete-scheduled"]');
    if (!btn) return;
    const schedules = currentData.scheduledBlocks.filter(s => s.id !== btn.dataset.id);
    saveData('scheduledBlocks', schedules, renderScheduledBlocks);
  });

  document.getElementById('scheduledList').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-action="toggle-scheduled"]');
    if (!cb) return;
    const schedules = currentData.scheduledBlocks.map(s =>
      s.id === cb.dataset.id ? { ...s, enabled: cb.checked } : s
    );
    saveData('scheduledBlocks', schedules, renderScheduledBlocks);
  });

  // ===== TIME LIMITS =====
  function renderTimeLimits() {
    const list = document.getElementById('timeLimitList');
    const limits = currentData.timeLimits || [];
    const history = currentData.usageHistory || {};
    const today = new Date().toISOString().split('T')[0];
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const currentDay = dayNames[new Date().getDay()];
    
    if (limits.length === 0) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">⏱️</div>
        <div class="empty-state-text">No time limits set.</div>
      </div>`;
      return;
    }

    list.innerHTML = limits.map(l => {
      const siteHistory = history[l.url];
      const usedSeconds = (siteHistory && siteHistory.date === today) ? siteHistory.seconds : 0;
      const usedMinutes = Math.floor(usedSeconds / 60);

      // Get today's limit
      let dailyLimit = l.defaultMinutes || l.minutesPerDay || 60;
      if (l.schedule && l.schedule[currentDay] !== undefined) {
        dailyLimit = l.schedule[currentDay];
      }

      const percent = Math.min(100, (usedMinutes / dailyLimit) * 100);
      const fillClass = percent > 90 ? 'danger' : percent > 70 ? 'warning' : '';
      
      // Build schedule info
      let scheduleInfo = '';
      if (l.schedule) {
        const dayAbbr = { MON: 'M', TUE: 'T', WED: 'W', THU: 'T', FRI: 'F', SAT: 'S', SUN: 'S' };
        const days = Object.entries(l.schedule).map(([day, min]) => `${dayAbbr[day]}:${min}m`).join(' ');
        scheduleInfo = `<span class="item-detail schedule-detail">📅 ${days}</span>`;
      }

      return `
        <div class="list-item" data-id="${l.id}">
          <div class="item-info" style="flex:1;">
            <span class="item-url">${l.url}</span>
            <span class="item-detail">${usedMinutes} / ${dailyLimit} min used today</span>
            ${scheduleInfo}
            <div class="progress-bar">
              <div class="progress-fill ${fillClass}" style="width: ${percent}%"></div>
            </div>
          </div>
          <div class="item-actions">
            <label class="toggle-switch">
              <input type="checkbox" ${l.enabled ? 'checked' : ''} data-action="toggle-timelimit" data-id="${l.id}">
              <span class="toggle-slider"></span>
            </label>
            <button class="btn-delete" data-action="delete-timelimit" data-id="${l.id}">Delete</button>
          </div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('addTimeLimitBtn').addEventListener('click', () => {
    document.getElementById('addTimeLimitForm').style.display = 'flex';
  });

  document.getElementById('cancelTimeLimitBtn').addEventListener('click', () => {
    document.getElementById('addTimeLimitForm').style.display = 'none';
    document.getElementById('dayLimits').style.display = 'none';
    document.getElementById('perDayToggle').checked = false;
  });

  // Per-day toggle
  document.getElementById('perDayToggle').addEventListener('change', (e) => {
    document.getElementById('dayLimits').style.display = e.target.checked ? 'grid' : 'none';
  });

  document.getElementById('saveTimeLimitBtn').addEventListener('click', () => {
    const url = document.getElementById('newTimeLimitUrl').value.trim();
    const defaultMinutes = parseInt(document.getElementById('newTimeLimitMinutes').value);
    if (!url || !defaultMinutes) return;

    const usePerDay = document.getElementById('perDayToggle').checked;
    let schedule = null;

    if (usePerDay) {
      schedule = {};
      document.querySelectorAll('.day-input').forEach(input => {
        const day = input.dataset.day;
        const val = parseInt(input.value);
        // BUG 7 fix: allow 0 as valid (means blocked all day), and accept any non-NaN value
        if (!isNaN(val) && input.value.trim() !== '') {
          schedule[day] = val;
        }
      });
      // If no day-specific values entered, don't use schedule
      if (Object.keys(schedule).length === 0) {
        schedule = null;
      }
    }

    const limits = currentData.timeLimits || [];
    const expandedSites = expandFolders(url);

    for (const siteUrl of expandedSites) {
      if (siteUrl) {
        limits.push({
          id: genId(),
          url: siteUrl,
          defaultMinutes: defaultMinutes,
          minutesPerDay: defaultMinutes,
          schedule: schedule,
          enabled: true
        });
      }
    }

    saveData('timeLimits', limits, () => {
      renderTimeLimits();
      document.getElementById('addTimeLimitForm').style.display = 'none';
      document.getElementById('newTimeLimitUrl').value = '';
      document.getElementById('newTimeLimitMinutes').value = '';
      document.getElementById('dayLimits').style.display = 'none';
      document.getElementById('perDayToggle').checked = false;
      document.querySelectorAll('.day-input').forEach(input => input.value = '');
    });
  });

  document.getElementById('timeLimitList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="delete-timelimit"]');
    if (!btn) return;
    const limits = currentData.timeLimits.filter(l => l.id !== btn.dataset.id);
    saveData('timeLimits', limits, renderTimeLimits);
  });

  document.getElementById('timeLimitList').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-action="toggle-timelimit"]');
    if (!cb) return;
    const limits = currentData.timeLimits.map(l =>
      l.id === cb.dataset.id ? { ...l, enabled: cb.checked } : l
    );
    saveData('timeLimits', limits, renderTimeLimits);
  });

  // ===== FOCUS MODE =====
  function renderFocusMode() {
    const focus = currentData.focusMode || { enabled: false, allowedSites: [], endTime: null, childActivated: false };
    document.getElementById('focusToggle').checked = focus.enabled;

    // Show focus mode info
    const focusModeInfo = document.getElementById('focusModeInfo');
    const focusModeInfoText = document.getElementById('focusModeInfoText');
    if (focus.enabled) {
      focusModeInfo.style.display = 'block';
      if (focus.childActivated) {
        focusModeInfoText.textContent = '🎯 Focus Mode was started by child — it will end when the timer runs out';
      } else {
        focusModeInfoText.textContent = '🔒 Focus Mode is parent-forced — it stays on until you disable it';
      }
    } else {
      focusModeInfo.style.display = 'none';
    }
    
    // Render whitelist
    const list = document.getElementById('whitelistList');
    const sites = focus.allowedSites || [];
    if (sites.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-text">No whitelisted sites.</div></div>`;
    } else {
      list.innerHTML = sites.map(site => `
        <div class="list-item">
          <div class="item-info">
            <span class="item-url">${site}</span>
          </div>
          <div class="item-actions">
            <button class="btn-delete" data-action="remove-whitelist" data-site="${site}">Remove</button>
          </div>
        </div>
      `).join('');
    }

    // Timer
    if (focus.enabled && focus.endTime) {
      document.getElementById('focusTimer').style.display = 'block';
      startFocusTimer(focus.endTime);
    } else {
      document.getElementById('focusTimer').style.display = 'none';
      if (focusTimerInterval) {
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
      }
    }
  }

  function startFocusTimer(endTime) {
    if (focusTimerInterval) clearInterval(focusTimerInterval);
    
    const updateTimer = () => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        document.getElementById('focusTimerDisplay').textContent = '00:00';
        clearInterval(focusTimerInterval);
        return;
      }
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      document.getElementById('focusTimerDisplay').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };
    
    updateTimer();
    focusTimerInterval = setInterval(updateTimer, 1000);
  }

  document.getElementById('focusToggle').addEventListener('change', (e) => {
    const focus = currentData.focusMode || { enabled: false, allowedSites: [], endTime: null, childActivated: false };
    focus.enabled = e.target.checked;
    focus.childActivated = false; // Parent toggle overrides
    if (!focus.enabled) {
      focus.endTime = null;
      if (focusTimerInterval) {
        clearInterval(focusTimerInterval);
        focusTimerInterval = null;
      }
    }
    saveData('focusMode', focus, renderFocusMode);
  });

  // Profile cards
  document.querySelectorAll('.profile-card').forEach(card => {
    card.addEventListener('click', () => {
      const minutes = parseInt(card.dataset.minutes);
      const focus = currentData.focusMode || { enabled: false, allowedSites: [], endTime: null, childActivated: false };
      focus.enabled = true;
      focus.endTime = Date.now() + minutes * 60000;
      focus.childActivated = false; // Parent-initiated
      saveData('focusMode', focus, renderFocusMode);
    });
  });

  document.getElementById('cancelFocusBtn').addEventListener('click', () => {
    const focus = currentData.focusMode || {};
    focus.enabled = false;
    focus.endTime = null;
    focus.childActivated = false;
    if (focusTimerInterval) {
      clearInterval(focusTimerInterval);
      focusTimerInterval = null;
    }
    saveData('focusMode', focus, renderFocusMode);
  });

  // Whitelist
  document.getElementById('addWhitelistBtn').addEventListener('click', () => {
    const site = document.getElementById('newWhitelistSite').value.trim();
    if (!site) return;
    const focus = currentData.focusMode || { enabled: false, allowedSites: [], endTime: null, childActivated: false };
    focus.allowedSites = focus.allowedSites || [];

    // Support @education folder for whitelist
    const expandedSites = expandFolders(site);
    for (const siteUrl of expandedSites) {
      if (!focus.allowedSites.includes(siteUrl)) {
        focus.allowedSites.push(siteUrl);
      }
    }

    saveData('focusMode', focus, () => {
      renderFocusMode();
      document.getElementById('newWhitelistSite').value = '';
    });
  });

  document.getElementById('whitelistList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="remove-whitelist"]');
    if (!btn) return;
    const site = btn.dataset.site;
    const focus = currentData.focusMode || {};
    focus.allowedSites = (focus.allowedSites || []).filter(s => s !== site);
    saveData('focusMode', focus, renderFocusMode);
  });

  // ===== COUNTDOWNS (Timestamp-based v4.1) =====
  // Countdowns ALWAYS run once created — no pausing.

  function getCountdownRemainingMs(c) {
    if (c.expired) return 0;
    if (c.endTimeMs != null) return Math.max(0, c.endTimeMs - Date.now());
    if (c.remainingMinutes != null) return c.remainingMinutes * 60000;
    return 0;
  }

  let optionsCountdownInterval = null;

  function renderCountdowns() {
    const list = document.getElementById('countdownList');
    const countdowns = currentData.countdowns || [];
    
    if (countdowns.length === 0) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">⏳</div>
        <div class="empty-state-text">No countdown timers set.</div>
      </div>`;
      if (optionsCountdownInterval) { clearInterval(optionsCountdownInterval); optionsCountdownInterval = null; }
      return;
    }

    if (!optionsCountdownInterval) {
      optionsCountdownInterval = setInterval(() => {
        renderCountdownsInner();
      }, 1000);
    }
    renderCountdownsInner();
  }

  function renderCountdownsInner() {
    const list = document.getElementById('countdownList');
    const countdowns = currentData.countdowns || [];

    list.innerHTML = countdowns.map(c => {
      const initialMs = (c.initialMinutes || 1) * 60000;
      const remainingMs = getCountdownRemainingMs(c);
      const isExpired = c.expired || remainingMs <= 0;
      const percent = !isExpired ? Math.min(100, (remainingMs / initialMs) * 100) : 0;
      const fillClass = percent < 20 ? 'danger' : percent < 50 ? 'warning' : '';
      
      const totalMin = Math.floor(remainingMs / 60000);
      const totalSec = Math.floor((remainingMs % 60000) / 1000);
      const timeStr = `${totalMin}m ${String(totalSec).padStart(2,'0')}s`;
      
      return `
        <div class="list-item" data-id="${c.id}">
          <div class="item-info" style="flex:1;">
            <span class="item-url">${c.url}${c.pinProtected ? ' 🔒' : ''}</span>
            <span class="item-detail ${isExpired ? 'expired' : ''}">${isExpired ? '⛔ Time expired — site blocked' : timeStr + ' remaining'}</span>
            <div class="progress-bar">
              <div class="progress-fill ${fillClass}" style="width: ${percent}%"></div>
            </div>
          </div>
          <div class="item-actions">
            <button class="btn-delete" data-action="delete-countdown" data-id="${c.id}">Delete</button>
          </div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('addCountdownBtn').addEventListener('click', () => {
    document.getElementById('addCountdownForm').style.display = 'flex';
  });

  document.getElementById('cancelCountdownBtn').addEventListener('click', () => {
    document.getElementById('addCountdownForm').style.display = 'none';
  });

  document.getElementById('saveCountdownBtn').addEventListener('click', () => {
    const url = document.getElementById('newCountdownUrl').value.trim();
    const minutes = parseInt(document.getElementById('newCountdownMinutes').value);
    if (!url || !minutes) return;
    
    const countdowns = currentData.countdowns || [];
    countdowns.push({ 
      id: genId(), 
      url: url.replace(/^https?:\/\//, '').replace(/^www\./, ''), 
      remainingMinutes: minutes,
      initialMinutes: minutes,
      endTimeMs: Date.now() + minutes * 60000,
      enabled: true,
      expired: false
    });
    saveData('countdowns', countdowns, () => {
      renderCountdowns();
      document.getElementById('addCountdownForm').style.display = 'none';
      document.getElementById('newCountdownUrl').value = '';
      document.getElementById('newCountdownMinutes').value = '';
    });
  });

  document.getElementById('countdownList').addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('[data-action="delete-countdown"]');
    if (deleteBtn) {
      const countdowns = currentData.countdowns.filter(c => c.id !== deleteBtn.dataset.id);
      saveData('countdowns', countdowns, renderCountdowns);
      return;
    }
  });

  // ===== CUSTOM CATEGORIES (BUG 9) =====
  function renderCustomCategories() {
    const list = document.getElementById('customCategoriesList');
    const customCategories = currentData.customCategories || [];
    
    if (customCategories.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-text">No custom categories yet.</div></div>`;
      return;
    }

    list.innerHTML = customCategories.map(cat => `
      <div class="custom-category-card" data-id="${cat.id}">
        <div class="custom-category-header">
          <span class="custom-category-name">📁 ${cat.name}</span>
          <div class="custom-category-actions">
            <label class="toggle-switch">
              <input type="checkbox" ${cat.enabled ? 'checked' : ''} data-action="toggle-custom-category" data-id="${cat.id}">
              <span class="toggle-slider"></span>
            </label>
            <button class="btn-edit" data-action="edit-custom-category" data-id="${cat.id}" title="Edit category">✏️</button>
            <button class="btn-delete" data-action="delete-custom-category" data-id="${cat.id}">Delete</button>
          </div>
        </div>
        <div class="custom-category-sites">${cat.sites.join(', ')}</div>
      </div>
    `).join('');
  }

  // Save custom category
  document.getElementById('saveCategoryBtn').addEventListener('click', () => {
    const name = document.getElementById('newCategoryName').value.trim();
    const sitesInput = document.getElementById('newCategorySites').value.trim();
    if (!name || !sitesInput) return;

    // Parse sites - support comma-separated and @folder expansion
    const rawSites = sitesInput.split(',').map(s => s.trim()).filter(s => s);
    const allSites = [];
    for (const site of rawSites) {
      const expanded = expandFolders(site);
      allSites.push(...expanded);
    }

    const customCategories = currentData.customCategories || [];
    customCategories.push({
      id: genId(),
      name: name,
      sites: allSites,
      enabled: true
    });

    saveData('customCategories', customCategories, () => {
      renderCustomCategories();
      document.getElementById('newCategoryName').value = '';
      document.getElementById('newCategorySites').value = '';
    });
  });

  // Custom category event delegation
  document.getElementById('customCategoriesList').addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('[data-action="delete-custom-category"]');
    if (deleteBtn) {
      const customCategories = (currentData.customCategories || []).filter(c => c.id !== deleteBtn.dataset.id);
      saveData('customCategories', customCategories, renderCustomCategories);
      return;
    }

    const editBtn = e.target.closest('[data-action="edit-custom-category"]');
    if (editBtn) {
      const catId = editBtn.dataset.id;
      const cat = (currentData.customCategories || []).find(c => c.id === catId);
      if (!cat) return;
      // Populate the form with existing values for editing
      document.getElementById('newCategoryName').value = cat.name;
      document.getElementById('newCategorySites').value = cat.sites.join(', ');
      // Remove the old category so saving replaces it
      const customCategories = (currentData.customCategories || []).filter(c => c.id !== catId);
      saveData('customCategories', customCategories, () => {
        renderCustomCategories();
        document.getElementById('newCategoryName').focus();
      });
      return;
    }
  });

  document.getElementById('customCategoriesList').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-action="toggle-custom-category"]');
    if (!cb) return;
    const customCategories = (currentData.customCategories || []).map(c =>
      c.id === cb.dataset.id ? { ...c, enabled: cb.checked } : c
    );
    saveData('customCategories', customCategories, renderCustomCategories);
  });

  // ===== CATEGORIES (Built-in) =====
  function renderCategories() {
    const list = document.getElementById('categoryList');
    const blocks = currentData.categoryBlocks || {};
    const overrides = currentData.categoryOverrides || {};
    
    list.innerHTML = Object.entries(CATEGORY_LISTS).map(([key, defaultSites]) => {
      const sites = overrides[key] || defaultSites;
      const hasOverrides = !!overrides[key];
      return `
      <div class="category-card" data-category-key="${key}">
        <div class="category-header">
          <span class="category-name">${CATEGORY_ICONS[key]} ${CATEGORY_NAMES[key]}${hasOverrides ? ' <span class="path-badge">Custom</span>' : ''}</span>
          <div class="category-actions" style="display:flex;align-items:center;gap:8px;">
            <button class="btn-edit" data-action="edit-builtin-category" data-category="${key}" title="Edit sites">✏️</button>
            <label class="toggle-switch">
              <input type="checkbox" ${blocks[key] ? 'checked' : ''} data-category="${key}">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
        <div class="category-sites">${sites.join(', ')}</div>
      </div>
    `}).join('');
  }

  // Built-in category edit handler
  document.getElementById('categoryList').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-action="edit-builtin-category"]');
    if (!editBtn) return;
    const categoryKey = editBtn.dataset.category;
    const overrides = currentData.categoryOverrides || {};
    const currentSites = overrides[categoryKey] || CATEGORY_LISTS[categoryKey] || [];
    const newName = prompt(`Edit sites for ${CATEGORY_NAMES[categoryKey]} (comma-separated):`, currentSites.join(', '));
    if (newName === null) return; // cancelled
    const parsedSites = newName.split(',').map(s => s.trim().replace(/^https?:\/\//, '').replace(/^www\./, '')).filter(s => s);
    if (parsedSites.length === 0) {
      // If empty, remove the override to go back to defaults
      delete overrides[categoryKey];
    } else {
      overrides[categoryKey] = parsedSites;
    }
    saveData('categoryOverrides', overrides, renderCategories);
  });

  document.getElementById('categoryList').addEventListener('change', (e) => {
    const cb = e.target.closest('[data-category]');
    if (!cb) return;
    const blocks = currentData.categoryBlocks || {};
    blocks[cb.dataset.category] = cb.checked;
    saveData('categoryBlocks', blocks);
  });

  // ===== QUICK-ADD FOLDERS =====
  function renderFolders() {
    const list = document.getElementById('folderList');
    if (!list) return;
    const effectiveFolders = getEffectiveFolders();
    const overrides = currentData.folderOverrides || {};

    list.innerHTML = Object.entries(FOLDER_SITES).map(([folderKey, defaultSites]) => {
      const sites = effectiveFolders[folderKey] || defaultSites;
      const hasOverride = !!overrides[folderKey];
      return `
      <div class="category-card" data-folder-key="${folderKey}">
        <div class="category-header">
          <span class="category-name">📁 ${folderKey}${hasOverride ? ' <span class="path-badge">Custom</span>' : ''}</span>
          <div class="category-actions" style="display:flex;align-items:center;gap:8px;">
            <button class="btn-edit" data-action="edit-folder" data-folder="${folderKey}" title="Edit folder">✏️</button>
          </div>
        </div>
        <div class="category-sites">${sites.join(', ')}</div>
      </div>
    `}).join('');
  }

  // Folder edit handler
  document.getElementById('folderList').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-action="edit-folder"]');
    if (!editBtn) return;
    const folderKey = editBtn.dataset.folder;
    const effectiveFolders = getEffectiveFolders();
    const currentSites = effectiveFolders[folderKey] || [];
    const newName = prompt(`Edit sites for ${folderKey} folder (comma-separated):`, currentSites.join(', '));
    if (newName === null) return; // cancelled
    const parsedSites = newName.split(',').map(s => s.trim().replace(/^https?:\/\//, '').replace(/^www\./, '')).filter(s => s);
    const overrides = currentData.folderOverrides || {};
    if (parsedSites.length === 0) {
      // If empty, remove the override to go back to defaults
      delete overrides[folderKey];
    } else {
      overrides[folderKey] = parsedSites;
    }
    saveData('folderOverrides', overrides, renderFolders);
  });

  // Reset all folders to defaults
  document.getElementById('resetFoldersBtn').addEventListener('click', () => {
    if (confirm('Reset all folders to their default sites? Your custom edits will be lost.')) {
      saveData('folderOverrides', {}, renderFolders);
    }
  });

  // ===== GENERAL =====
  function renderGeneral() {
    document.getElementById('safeSearchToggle').checked = currentData.safeSearch !== false;
    document.getElementById('motivationalToggle').checked = currentData.motivationalMessages !== false;
    document.getElementById('contentFilterToggle').checked = currentData.contentFilter === true;
    document.getElementById('safetyUrlInput').value = currentData.safetyUrl || 'https://www.google.com';
    
    // Content filter strictness level
    const level = currentData.contentFilterLevel || 'moderate';
    const strictnessRow = document.getElementById('strictnessRow');
    if (strictnessRow) {
      strictnessRow.style.display = currentData.contentFilter ? 'flex' : 'none';
    }
    document.getElementById('filterLight').checked = (level === 'light');
    document.getElementById('filterModerate').checked = (level === 'moderate');
    document.getElementById('filterExtreme').checked = (level === 'extreme');

    // Content filter whitelist
    const whitelistSection = document.getElementById('filterWhitelistSection');
    if (whitelistSection) {
      whitelistSection.style.display = currentData.contentFilter ? 'block' : 'none';
    }
    renderFilterWhitelist();
  }

  function renderFilterWhitelist() {
    const list = document.getElementById('filterWhitelistList');
    const whitelist = currentData.contentFilterWhitelist || [];

    if (whitelist.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-text">No whitelisted sites. Sites you add here won't be blocked by the content filter.</div></div>`;
      return;
    }

    list.innerHTML = whitelist.map(site => `
      <div class="list-item">
        <div class="item-info">
          <span class="item-url">${site}</span>
          <span class="item-detail">Excluded from content filter</span>
        </div>
        <div class="item-actions">
          <button class="btn-delete" data-action="remove-filter-whitelist" data-site="${site}">Remove</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('safeSearchToggle').addEventListener('change', (e) => {
    // If turning safe search OFF, must also turn OFF content filter
    if (!e.target.checked && currentData.contentFilter) {
      saveData('safeSearch', false, () => {
        saveData('contentFilter', false, () => {
          renderGeneral();
        });
      });
    } else {
      saveData('safeSearch', e.target.checked);
    }
  });

  document.getElementById('motivationalToggle').addEventListener('change', (e) => {
    saveData('motivationalMessages', e.target.checked);
  });

  document.getElementById('contentFilterToggle').addEventListener('change', (e) => {
    // If turning content filter ON, must also turn ON safe search
    if (e.target.checked && !currentData.safeSearch) {
      saveData('contentFilter', true, () => {
        saveData('safeSearch', true, () => {
          renderGeneral();
        });
      });
    } else {
      saveData('contentFilter', e.target.checked, () => {
        // Show/hide strictness row
        const strictnessRow = document.getElementById('strictnessRow');
        if (strictnessRow) {
          strictnessRow.style.display = e.target.checked ? 'flex' : 'none';
        }
        // Show/hide whitelist section
        const whitelistSection = document.getElementById('filterWhitelistSection');
        if (whitelistSection) {
          whitelistSection.style.display = e.target.checked ? 'block' : 'none';
        }
      });
    }
  });

  // Content filter strictness level
  document.querySelectorAll('input[name="filterLevel"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        saveData('contentFilterLevel', e.target.value);
      }
    });
  });

  // Content filter whitelist — add
  document.getElementById('addFilterWhitelistBtn').addEventListener('click', () => {
    const site = document.getElementById('newFilterWhitelistSite').value.trim();
    if (!site) return;
    const cleanSite = site.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');
    if (!cleanSite) return;

    const whitelist = currentData.contentFilterWhitelist || [];
    if (!whitelist.includes(cleanSite)) {
      whitelist.push(cleanSite);
      saveData('contentFilterWhitelist', whitelist, () => {
        renderFilterWhitelist();
        document.getElementById('newFilterWhitelistSite').value = '';
      });
    } else {
      document.getElementById('newFilterWhitelistSite').value = '';
    }
  });

  // Content filter whitelist — remove
  document.getElementById('filterWhitelistList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="remove-filter-whitelist"]');
    if (!btn) return;
    const site = btn.dataset.site;
    const whitelist = (currentData.contentFilterWhitelist || []).filter(s => s !== site);
    saveData('contentFilterWhitelist', whitelist, renderFilterWhitelist);
  });

  // Safety URL save button
  document.getElementById('saveSafetyUrlBtn').addEventListener('click', () => {
    const url = document.getElementById('safetyUrlInput').value.trim();
    if (url) {
      chrome.storage.local.set({ safetyUrl: url }, () => {
        currentData.safetyUrl = url;
        const btn = document.getElementById('saveSafetyUrlBtn');
        const originalText = btn.textContent;
        btn.textContent = 'Saved!';
        btn.style.background = '#059669';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
        }, 2000);
      });
    }
  });

  // Change PIN
  document.getElementById('changePinBtn').addEventListener('click', () => {
    const oldPin = document.getElementById('oldPin').value;
    const newPin = document.getElementById('newPin').value;
    const confirmPin = document.getElementById('confirmNewPin').value;
    const msg = document.getElementById('changePinMsg');

    if (oldPin !== currentData.pin) {
      msg.textContent = 'Current PIN is incorrect';
      msg.className = 'pin-msg error';
      return;
    }

    if (newPin.length !== 4) {
      msg.textContent = 'New PIN must be 4 digits';
      msg.className = 'pin-msg error';
      return;
    }

    if (newPin !== confirmPin) {
      msg.textContent = 'New PINs do not match';
      msg.className = 'pin-msg error';
      return;
    }

    saveData('pin', newPin, () => {
      msg.textContent = 'PIN updated successfully! ✓';
      msg.className = 'pin-msg success';
      document.getElementById('oldPin').value = '';
      document.getElementById('newPin').value = '';
      document.getElementById('confirmNewPin').value = '';
      setTimeout(() => { msg.textContent = ''; }, 3000);
    });
  });

  // Export
  document.getElementById('exportBtn').addEventListener('click', () => {
    const exportData = { ...currentData };
    delete exportData.usageHistory;
    delete exportData.notifiedToday;
    // Add export version for backward compatibility
    exportData._exportVersion = 4;
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'omniguard-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import with backward compatibility migration
  function migrateImportedData(imported) {
    const version = imported._exportVersion || 0;

    // v1 → v2: add customCategories, contentFilterLevel, contentFilterWhitelist
    if (version < 2) {
      if (!imported.customCategories) imported.customCategories = [];
      if (!imported.contentFilterLevel) imported.contentFilterLevel = 'moderate';
      if (!imported.contentFilterWhitelist) imported.contentFilterWhitelist = [];
    }

    // v2 → v3: add categoryOverrides, notifiedCountdowns
    if (version < 3) {
      if (!imported.categoryOverrides) imported.categoryOverrides = {};
      if (!imported.notifiedCountdowns) imported.notifiedCountdowns = {};
    }

    // v3 → v4: add folderOverrides
    if (version < 4) {
      if (!imported.folderOverrides) imported.folderOverrides = {};
    }

    // Ensure all required fields exist with sensible defaults
    const requiredFields = {
      pin: '',
      isActive: true,
      setupComplete: false,
      blockedSites: [],
      scheduledBlocks: [],
      timeLimits: [],
      countdowns: [],
      focusMode: { enabled: false, allowedSites: ['wikipedia.org', 'khanacademy.org'], endTime: null, childActivated: false },
      safeSearch: true,
      categoryBlocks: { socialMedia: false, gaming: false, streaming: false, shopping: false, gambling: false, messaging: false, video: false, music: false, news: false },
      usageHistory: {},
      motivationalMessages: true,
      contentFilter: false,
      contentFilterLevel: 'moderate',
      contentFilterWhitelist: [],
      safetyUrl: 'https://www.google.com',
      blockedOriginalUrls: {},
      notifiedToday: {},
      notifiedCountdowns: {},
      customCategories: [],
      categoryOverrides: {},
      folderOverrides: {}
    };

    for (const [key, defaultValue] of Object.entries(requiredFields)) {
      if (imported[key] === undefined || imported[key] === null) {
        imported[key] = typeof defaultValue === 'object' ? JSON.parse(JSON.stringify(defaultValue)) : defaultValue;
      }
    }

    // Set current export version
    imported._exportVersion = 4;
    return imported;
  }

  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = migrateImportedData(JSON.parse(event.target.result));
        chrome.storage.local.set(imported, () => {
          loadAllData();
          alert('Settings imported successfully! (v' + (imported._exportVersion || '?') + ')');
        });
      } catch (err) {
        alert('Invalid settings file: ' + err.message);
      }
    };
    reader.readAsText(file);
  });

  // Reset
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all settings? This cannot be undone.')) {
      chrome.storage.local.clear(() => {
        chrome.storage.local.set({
          pin: '',
          isActive: false,
          setupComplete: false,
          blockedSites: [],
          scheduledBlocks: [],
          timeLimits: [],
          countdowns: [],
          focusMode: { enabled: false, allowedSites: ['wikipedia.org', 'khanacademy.org'], endTime: null, childActivated: false },
          safeSearch: true,
          categoryBlocks: { socialMedia: false, gaming: false, streaming: false, shopping: false, gambling: false, messaging: false, video: false, music: false, news: false },
          usageHistory: {},
          motivationalMessages: true,
          contentFilter: false,
          contentFilterLevel: 'moderate',
          safetyUrl: 'https://www.google.com',
          blockedOriginalUrls: {},
          notifiedToday: {},
          notifiedCountdowns: {},
          customCategories: [],
          categoryOverrides: {},
          folderOverrides: {}
        }, () => {
          document.getElementById('dashboard').style.display = 'none';
          document.getElementById('setupScreen').style.display = 'flex';
        });
      });
    }
  });
});
