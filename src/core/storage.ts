import type { StorageAdapter } from './types';

const isChromeStorageAvailable = (): boolean =>
  typeof chrome !== 'undefined' &&
  chrome.storage !== undefined &&
  chrome.storage.sync !== undefined;

export class ExtensionStorage implements StorageAdapter {
  async get<T>(key: string, fallback: T): Promise<T> {
    if (!isChromeStorageAvailable()) {
      return this.getFallback(key, fallback);
    }

    const value = await chrome.storage.sync.get(key);
    return (value[key] as T | undefined) ?? fallback;
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (!isChromeStorageAvailable()) {
      this.setFallback(key, value);
      return;
    }

    await chrome.storage.sync.set({ [key]: value });
  }

  async update<T>(key: string, fallback: T, updater: (current: T) => T): Promise<T> {
    const current = await this.get<T>(key, fallback);
    const next = updater(current);
    await this.set(key, next);
    return next;
  }

  private getFallback<T>(key: string, fallback: T): T {
    if (typeof localStorage === 'undefined') {
      return fallback;
    }

    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  private setFallback<T>(key: string, value: T): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(key, JSON.stringify(value));
  }
}
