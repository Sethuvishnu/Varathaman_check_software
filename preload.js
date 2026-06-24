const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveExcel: (buffer, defaultName) => ipcRenderer.invoke('save-excel', buffer, defaultName),
  getHolidays: () => ipcRenderer.invoke('get-holidays'),
  saveHolidays: (holidays) => ipcRenderer.invoke('save-holidays', holidays),
  fetchHolidaysAPI: (years) => ipcRenderer.invoke('fetch-holidays-api', years),
  getHolidayMeta: () => ipcRenderer.invoke('get-holiday-meta'), 
  getCustomHolidays: () => ipcRenderer.invoke('get-custom-holidays'),
  saveCustomHoliday: (date, name) => ipcRenderer.invoke('save-custom-holiday', date, name),
  deleteCustomHoliday: (date) => ipcRenderer.invoke('delete-custom-holiday', date),
});
