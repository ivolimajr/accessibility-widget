// Persistência adaptada de src/storage.js do Accessify.
const STORAGE_KEY = 'accessibility-widget:preferences';
export const MIN = 80;
export const MAX = 200;
export const STEP = 10;
export const defaults = Object.freeze({ textSize: 100, contrast: false, links: false, motion: false });

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      textSize: Number.isInteger(saved?.textSize) && saved.textSize >= MIN &&
        saved.textSize <= MAX && saved.textSize % STEP === 0 ? saved.textSize : defaults.textSize,
      contrast: saved?.contrast === true,
      links: saved?.links === true,
      motion: saved?.motion === true,
    };
  } catch {
    return { ...defaults };
  }
}

export function saveSettings(settings) {
  try {
    if (Object.keys(defaults).every(key => settings[key] === defaults[key])) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // O widget continua funcionando em memória quando o armazenamento é bloqueado.
  }
}
