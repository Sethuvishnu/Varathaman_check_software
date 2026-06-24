# Payment Processor — Desktop App

A one-time install desktop application for processing GST invoices into cheque groups,
with automatic Indian holiday updates from the internet.

---

## Features
- Upload Excel GST report → get cheque groups with proper working-day dates
- Sundays and 2nd/4th Saturdays auto-detected every year, forever
- Festival/Govt holidays **auto-fetched from the internet** (Nager.Date public API — free, no key needed)
- Holidays saved locally — works offline after first sync
- Click any calendar date to add/remove holidays manually
- Download processed Excel with detail table + cheque summary
- All data stored on your laptop — nothing sent to any server

---

## How to Build the Installer

### Prerequisites
- Node.js 18 or higher: https://nodejs.org
- Windows 10/11 (for Windows installer)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Build Windows installer (.exe setup + portable .exe)
npm run build:win

# Output will be in the `dist/` folder:
#   Payment Processor Setup 1.0.0.exe   ← installer (recommended)
#   Payment Processor 1.0.0.exe         ← portable (no install needed)
```

### Other platforms
```bash
npm run build:mac    # macOS .dmg
npm run build:linux  # Linux .AppImage
```

---

## Holiday Auto-Update Logic

On each app launch:
1. Loads saved holidays from disk instantly (works offline)
2. If holidays are older than 30 days → fetches fresh list from `date.nager.at` API
3. API covers Indian public holidays for current year + next year
4. Merges with any manually added holidays
5. Saves updated list to disk

You can also click **"🔄 Update from Internet"** button anytime to force a refresh.

The status badge in the top bar shows:
- ✅ Green = synced (with date)
- ⚠️ Yellow = offline, using saved data
- ❌ Red = sync failed, click to retry

---

## Running Without Building (for testing)

```bash
npm start
```

---

## Project Structure

```
payment-processor/
├── main.js          ← Electron main process (window, IPC, API calls)
├── preload.js       ← Secure bridge between app and OS
├── src/
│   └── index.html  ← Full application UI + logic
├── assets/
│   └── icon.png    ← App icon
└── package.json    ← Build config
```

---

## Holiday API Used

**Nager.Date** — https://date.nager.at  
- Free public API, no registration or API key required
- URL: `https://date.nager.at/api/v3/PublicHolidays/{year}/IN`
- Returns official Indian public holidays
- If the API ever goes down, the app falls back to saved holidays silently
