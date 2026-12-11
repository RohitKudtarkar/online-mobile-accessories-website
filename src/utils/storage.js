export function readStorage(key, fallbackValue) {
  if (typeof window === "undefined" || !key) return fallbackValue;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  if (typeof window === "undefined" || !key) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageKey(key) {
  if (typeof window === "undefined" || !key) return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}