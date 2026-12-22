# OmniGuard Lite Client

**A Chrome Extension for parents** — advanced parental controls built on Manifest V3.

Current version: **v5.4.0** · Requires Chrome 88+

## Overview

OmniGuard Lite Client runs as a background service worker that filters navigation in real time, backed by a PIN-protected parent dashboard with granular control over what a child can browse, when, and for how long.

## Features

### Site & Sub-Path Blocking
- Block entire domains (`youtube.com`) or specific paths (`youtube.com/shorts/`).
- Folder shortcuts: type `@social`, `@gaming`, `@streaming`, `@shopping`, `@gambling`, `@news`, `@messaging`, `@video`, `@music`, or `@education` to block a whole group at once. Folders are editable (v5.4).
- Blocked pages show a custom interstitial (`blocked.html`) with back-navigation prevention and a "Return to Safety" button.

### Scheduled Blocks
- Restrict sites to specific days of the week and start/end time windows.
- Schedules are re-checked continuously, so open tabs get blocked the moment a window starts.

### Time Limits
- Per-site daily usage limits (default minutes/day, or different limits per day).
- Usage only counts while the tab is actually open (timestamp-based tracking).

### Countdown Timers
- Set-and-forget timers: allow exactly N minutes of access from creation, then block until reset by the parent.

### Focus Mode
- Parent-forced focus sessions with quick profiles (30 / 60 / 90 minutes) and a live countdown timer.
- Whitelist ("Allowed Sites") support during focus mode; also supports folder shortcuts like `@education`.
- Child-side protections prevent disabling a parent-forced session (fixed in v5.4).

### Content Filter (3 Tiers)
- **Adult Websites**, **Moderate**, and **Super** tiers (renamed in v5.4).
- 600+ adult domains bundled in the filter list.
- 250+ NSFW keywords with euphemism and context detection applied to search queries.
- Configurable strictness and a content-filter whitelist for false positives.

### Safe Search
- Enforces safe search on supported search engines via URL rewriting.

### Category Blocking
- One-toggle blocking for predefined categories: social media, gaming, streaming, shopping, gambling, messaging, video, music, news.

### PIN Protection
- First-run PIN setup (4 digits); the options dashboard is gated behind a lock screen with manual lock/unlock.
- Change PIN from the dashboard.

### Motivational Messages
- Encouraging quotes shown on blocked pages and notifications; can be toggled off.

### Update Checking
- Automatic update check every 24 hours against the release site, with an indicator in the popup when a newer version is available.
- Export/import settings with backward compatibility (v5.4).

## Architecture

| File | Role |
|---|---|
| `manifest.json` | Manifest V3 definition, permissions, and content script registration |
| `background.js` | Service worker: URL checking, schedules, time limits, countdowns, safe search, update checks, notifications, tab tracking |
| `content.js` | Content script injected at `document_start` on all pages *(implementation details intentionally not documented here)* |
| `options.html/js/css` | Parent dashboard: blocked sites, schedules, time limits, focus mode, countdowns, categories, general settings, PIN, data management |
| `popup.html/js/css` | Quick-view popup with status, active countdowns, and update indicator |
| `blocked.html/js/css` | Self-contained block interstitial page (separate JS file required by MV3 CSP) |
| `version.json` | Release metadata: version, minimum supported version, update URL, changelog |
| `runtime-config.json` | Tunables: scan intervals, cache expiry, feature flags, compatibility (min Chrome 88) |

### Key design notes
- The service worker is kept alive with periodic alarms (schedule checks ~1 min, countdown/usage ticks ~27-30 s).
- Timestamp-based time tracking avoids drift from service-worker sleep cycles.
- Certain domains are never blocked (e.g., the OmniGuard release site) so updates and documentation remain reachable.
- Countdowns always count down from creation; time limits only accrue while matching tabs are open.

## Installation

1. Download / clone this repository.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `OmniGuard-Lite-Client` folder.
5. Pin the extension, open the options page, and create your parent PIN when prompted.

## Permissions

- `storage`, `tabs`, `webRequest`, `declarativeNetRequest`, `alarms`, `sidePanel`, `notifications`, `offscreen`
- Host permission: `<all_urls>` (required to filter and block navigation site-wide)

## Version History (recent)

- **v5.4.0** — Editable folders, update checking, filter tier renaming (Adult Websites / Moderate / Super), export backward compatibility, focus-mode child-protection fix.
- Minimum supported version for updates: **v5.1.0**.

## License

See [LICENSE](LICENSE).
