/**
 * Theme management: light / dark / system
 * Persists to localStorage. Applies 'dark' class to <html>.
 */
import { storage } from './helpers.js';

const THEME_KEY = 'hms_theme';

export const Theme = {
  /** Returns 'light' | 'dark' | 'system' */
  get() { return storage.get(THEME_KEY) || 'system'; },

  /** Set and apply theme */
  set(mode) {
    storage.set(THEME_KEY, mode);
    Theme.apply(mode);
    document.dispatchEvent(new CustomEvent('themechange', { detail: { mode } }));
  },

  /** Apply theme to <html> element */
  apply(mode) {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else if (mode === 'light') {
      root.classList.remove('dark');
    } else {
      // system
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  },

  /** Initialize on page load */
  init() {
    Theme.apply(Theme.get());
    // Listen for OS preference changes when in system mode
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (Theme.get() === 'system') Theme.apply('system');
    });
  },

  isDark() { return document.documentElement.classList.contains('dark'); },
};
