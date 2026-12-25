/// <reference lib="esnext" />
// Theme modes of the toolbar button: light -> dark -> system -> light (pattern theme-toggle, copy of accounts src/shared/theme).
// system ("Auto") follows matchMedia('(prefers-color-scheme: dark)') live and carries an "A" on the icon.
// Old shape: this app used to store the JSON boolean true (dark) or false (light) under the same key; both are still read,
// as dark and light, and rewritten as a word on the next click. The inline script in src/index.html repeats
// isDarkTheme(readThemeMode(...)); theme-inline.test.ts keeps both in step
export const THEME_MODES = ['light', 'dark', 'system'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];
export const THEME_KEY = 'fidelity-portfolio-theme';
export const DEFAULT_THEME_MODE: ThemeMode = 'system';
export const DARK_QUERY = '(prefers-color-scheme: dark)';

export const isThemeMode = (v: unknown): v is ThemeMode => typeof v === 'string' && (THEME_MODES as readonly string[]).indexOf(v) >= 0;

/** a stored value as a mode: the three words, the old JSON booleans, anything else is system */
export const modeFromStored = (v: unknown): ThemeMode => (isThemeMode(v) ? v : v === 'true' ? 'dark' : v === 'false' ? 'light' : DEFAULT_THEME_MODE);

export const nextThemeMode = (m: ThemeMode): ThemeMode => (m === 'light' ? 'dark' : m === 'dark' ? 'system' : 'light');

export const isDarkTheme = (m: ThemeMode, systemDark: boolean): boolean => (m === 'system' ? systemDark : m === 'dark');

// The icon is the theme in use (owner 2026-11-25 in accounts): a sun for light, a moon for dark, and for system the one the
// system shows now with an "A" badge. The title says what a click does. The button draws the sun and the moon with lucide
export const themeIcon = (m: ThemeMode, systemDark: boolean): { icon: string; auto: boolean } =>
  m === 'system' ? { icon: systemDark ? '🌙' : '☀️', auto: true } : { icon: m === 'dark' ? '🌙' : '☀️', auto: false };

export const themeTitle = (m: ThemeMode, systemDark: boolean): string =>
  m === 'light'
    ? 'Light theme. Click: dark theme'
    : m === 'dark'
      ? 'Dark theme. Click: system theme'
      : `System theme, now ${systemDark ? 'dark' : 'light'}. Click: light theme`;

type KeyValue = Pick<Storage, 'getItem' | 'setItem'>;

export function readThemeMode(storage: KeyValue | undefined): ThemeMode {
  try {
    return modeFromStored(storage?.getItem(THEME_KEY));
  } catch {
    return DEFAULT_THEME_MODE;
  }
}

export function saveThemeMode(storage: KeyValue | undefined, m: ThemeMode): void {
  try {
    storage?.setItem(THEME_KEY, m);
  } catch {
    // private window or blocked storage: the choice lives until reload
  }
}

/** Another tab of this app saved a mode: the mode to show, or null for another key. Never written back */
export const modeFromStorageEvent = (e: { key: string | null; newValue: string | null }): ThemeMode | null =>
  e.key === THEME_KEY ? modeFromStored(e.newValue) : null;
