import { loadFromLocalStorage, saveToLocalStorage } from 'localstorage';

const TOKEN_KEY = 'token';

export function getSessionToken(): string | null {
  return loadFromLocalStorage(TOKEN_KEY);
}

export function setSessionToken(token: string): void {
  saveToLocalStorage(TOKEN_KEY, token);
}

export function clearSessionToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    // pass
  }
}
