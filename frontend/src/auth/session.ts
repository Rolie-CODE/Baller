// The access token lives in memory for speed and in localStorage so a reload
// keeps you signed in. See README "Token storage" for the trade-off.

const KEY = "baller.token";
let memoryToken: string | null = null;
let loaded = false;

export function getToken(): string | null {
  if (!loaded) {
    loaded = true;
    try {
      memoryToken = localStorage.getItem(KEY);
    } catch {
      memoryToken = null;
    }
  }
  return memoryToken;
}

export function setToken(token: string | null) {
  memoryToken = token;
  loaded = true;
  try {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage may be unavailable (private mode); memory still works for this tab.
  }
}
