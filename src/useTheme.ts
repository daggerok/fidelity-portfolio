/// <reference lib="esnext" />
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { DARK_QUERY, isDarkTheme, modeFromStorageEvent, nextThemeMode, readThemeMode, saveThemeMode, type ThemeMode } from './theme';

const storage = (): Storage | undefined => {
  try { return globalThis.localStorage; } catch { return undefined; }
};
const systemDarkNow = (): boolean => {
  try { return globalThis.matchMedia?.(DARK_QUERY).matches ?? false; } catch { return false; }
};

// Theme state of the toolbar button (copy of accounts useTheme); system mode listens to the OS 'change' event
export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() => readThemeMode(storage()));
  const [systemDark, setSystemDark] = useState(systemDarkNow);

  useEffect(() => {
    const mq = globalThis.matchMedia?.(DARK_QUERY);
    if (!mq) return undefined;
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // another tab of this app saved a mode: follow it, write nothing
  useEffect(() => {
    const on = (e: StorageEvent) => {
      const next = modeFromStorageEvent(e);
      if (next) setMode(next);
    };
    globalThis.addEventListener?.('storage', on);
    return () => globalThis.removeEventListener?.('storage', on);
  }, []);

  const dark = isDarkTheme(mode, systemDark);
  // a layout effect: the class moves before any child's useEffect([dark]) reads the CSS variables
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.dataset.themeMode = mode;
    root.style.backgroundColor = dark ? '#0f172a' : '#f8fafc';
    root.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark, mode]);

  // paper is always light
  useEffect(() => {
    const before = () => document.documentElement.classList.remove('dark');
    const after = () => document.documentElement.classList.toggle('dark', dark);
    globalThis.addEventListener?.('beforeprint', before);
    globalThis.addEventListener?.('afterprint', after);
    return () => { globalThis.removeEventListener?.('beforeprint', before); globalThis.removeEventListener?.('afterprint', after); };
  }, [dark]);

  const cycle = useCallback(() => {
    setMode((m) => {
      const next = nextThemeMode(m);
      saveThemeMode(storage(), next);
      return next;
    });
  }, []);

  return { mode, systemDark, dark, cycle };
}
