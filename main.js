const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const Store = require('electron-store');

const store = new Store();

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 960,
    minHeight: 700,
    title: 'Payment Processor',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#ffffff',
    show: false
  });

  win.once('ready-to-show', () => win.show());
  win.loadFile('src/index.html');

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ── IPC: Save file dialog ──
ipcMain.handle('save-excel', async (event, buffer, defaultName) => {
  const { filePath } = await dialog.showSaveDialog({
    title: 'Save Payment Processing Excel',
    defaultPath: defaultName,
    filters: [{ name: 'Excel Files', extensions: ['xlsx'] }]
  });
  if (!filePath) return { success: false };
  try {
    fs.writeFileSync(filePath, Buffer.from(buffer));
    shell.showItemInFolder(filePath);
    return { success: true, filePath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── IPC: Get stored holidays ──
ipcMain.handle('get-holidays', async () => {
  return store.get('holidayList', null);
});

// ── IPC: Save holidays to disk ──
ipcMain.handle('save-holidays', async (event, holidays) => {
  store.set('holidayList', holidays);
  store.set('holidaysSavedAt', new Date().toISOString());
  return true;
});

// ── IPC: Get custom (user-edited) holidays ──
ipcMain.handle('get-custom-holidays', async () => {
  return store.get('customHolidays', {});
  // Format: { "YYYY-MM-DD": "Holiday Name", ... }
});

// ── IPC: Save a single custom holiday (add or rename) ──
ipcMain.handle('save-custom-holiday', async (event, date, name) => {
  const custom = store.get('customHolidays', {});
  custom[date] = name;
  store.set('customHolidays', custom);
  return true;
});

// ── IPC: Delete a single custom holiday ──
ipcMain.handle('delete-custom-holiday', async (event, date) => {
  const custom = store.get('customHolidays', {});
  delete custom[date];
  store.set('customHolidays', custom);
  return true;
});

// ── IPC: Get last holiday fetch time ──
ipcMain.handle('get-holiday-meta', async () => {
  return {
    savedAt: store.get('holidaysSavedAt', null),
    hasStored: store.has('holidayList'),
    customCount: Object.keys(store.get('customHolidays', {})).length
  };
});

// ── Hardcoded India bank holidays (fallback when no internet) ──
const INDIA_HOLIDAYS_FALLBACK = {
  '2025': [
    { date: '2025-01-14', name: 'Pongal / Makar Sankranti' },
    { date: '2025-01-26', name: 'Republic Day' },
    { date: '2025-03-14', name: 'Holi' },
    { date: '2025-03-31', name: 'Eid-ul-Fitr' },
    { date: '2025-04-10', name: 'Ugadi / Gudi Padwa' },
    { date: '2025-04-14', name: 'Dr. Ambedkar Jayanti' },
    { date: '2025-04-18', name: 'Good Friday' },
    { date: '2025-05-12', name: 'Buddha Purnima' },
    { date: '2025-06-07', name: 'Eid-ul-Adha' },
    { date: '2025-08-15', name: 'Independence Day' },
    { date: '2025-08-27', name: 'Janmashtami' },
    { date: '2025-09-05', name: 'Muharram' },
    { date: '2025-10-02', name: 'Gandhi Jayanti / Dussehra' },
    { date: '2025-10-21', name: 'Diwali' },
    { date: '2025-10-22', name: 'Diwali (Lakshmi Puja)' },
    { date: '2025-11-05', name: 'Guru Nanak Jayanti' },
    { date: '2025-11-15', name: 'Milad-un-Nabi' },
    { date: '2025-12-25', name: 'Christmas' },
  ],
  '2026': [
    { date: '2026-01-14', name: 'Pongal / Makar Sankranti' },
    { date: '2026-01-26', name: 'Republic Day' },
    { date: '2026-03-03', name: 'Holi' },
    { date: '2026-03-20', name: 'Eid-ul-Fitr' },
    { date: '2026-03-30', name: 'Ugadi / Gudi Padwa' },
    { date: '2026-04-03', name: 'Good Friday' },
    { date: '2026-04-14', name: 'Dr. Ambedkar Jayanti' },
    { date: '2026-05-31', name: 'Buddha Purnima' },
    { date: '2026-08-15', name: 'Independence Day' },
    { date: '2026-08-17', name: 'Janmashtami' },
    { date: '2026-10-02', name: 'Gandhi Jayanti' },
    { date: '2026-10-19', name: 'Dussehra' },
    { date: '2026-11-08', name: 'Diwali' },
    { date: '2026-11-25', name: 'Guru Nanak Jayanti' },
    { date: '2026-12-25', name: 'Christmas' },
  ],
  '2027': [
    { date: '2027-01-14', name: 'Pongal / Makar Sankranti' },
    { date: '2027-01-26', name: 'Republic Day' },
    { date: '2027-03-22', name: 'Holi' },
    { date: '2027-04-02', name: 'Good Friday' },
    { date: '2027-04-14', name: 'Dr. Ambedkar Jayanti' },
    { date: '2027-08-15', name: 'Independence Day' },
    { date: '2027-10-02', name: 'Gandhi Jayanti' },
    { date: '2027-10-27', name: 'Diwali' },
    { date: '2027-12-25', name: 'Christmas' },
  ]
};

// ── Helper: Fetch one year from Nager.Date API ──
function fetchHolidaysFromAPI(year) {
  return new Promise((resolve, reject) => {
    const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/IN`;
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try {
          const data = JSON.parse(raw);
          // Nager returns { date, localName, name, ... }
          // We normalise to { date, name } to match our format
          const normalised = data.map(h => ({
            date: h.date,
            name: h.localName || h.name
          }));
          resolve(normalised);
        } catch (e) {
          reject(new Error('JSON parse failed'));
        }
      });
    }).on('error', reject);
  });
}

// ── IPC: Fetch holidays — tries internet first, falls back to hardcoded ──
ipcMain.handle('fetch-holidays-api', async (event, years) => {
  const results = [];
  const fetchedYears = [];
  const fallbackYears = [];

  // Try internet fetch for each year
  await Promise.all(years.map(async (year) => {
    try {
      const holidays = await fetchHolidaysFromAPI(year);
      results.push(...holidays);
      fetchedYears.push(year);
    } catch (err) {
      // Internet failed — use hardcoded fallback for this year
      const fallback = INDIA_HOLIDAYS_FALLBACK[String(year)];
      if (fallback) results.push(...fallback);
      fallbackYears.push(year);
    }
  }));

  // Save fetch metadata so UI can show "Last updated" and source info
  store.set('holidaysFetchedAt', new Date().toISOString());
  store.set('holidaysFetchedYears', fetchedYears);
  store.set('holidaysFallbackYears', fallbackYears);

  return {
    holidays: results,
    fetchedFromInternet: fetchedYears,   // years that came from Nager.Date
    usedFallback: fallbackYears           // years that used hardcoded data
  };
});