/// <reference types="bun" />
/// <reference types="node" />
/// <reference lib="esnext" />
import { describe, expect, test } from 'bun:test';
import { DEFAULT_THEME_MODE, modeFromStored, THEME_KEY, isDarkTheme, isThemeMode, modeFromStorageEvent, nextThemeMode, readThemeMode, saveThemeMode, themeIcon, themeTitle } from './theme';

const memory = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};

describe('theme', () => {
  test('cycles light -> dark -> system -> light', () => {
    expect(nextThemeMode('light')).toBe('dark');
    expect(nextThemeMode('dark')).toBe('system');
    expect(nextThemeMode('system')).toBe('light');
  });

  test('dark only for dark, or system when the OS is dark', () => {
    expect(isDarkTheme('light', true)).toBe(false);
    expect(isDarkTheme('dark', false)).toBe(true);
    expect(isDarkTheme('system', true)).toBe(true);
    expect(isDarkTheme('system', false)).toBe(false);
  });

  test('icon shows the theme in use, system shows the current one with A', () => {
    expect(themeIcon('light', true)).toEqual({ icon: '☀️', auto: false });
    expect(themeIcon('dark', false)).toEqual({ icon: '🌙', auto: false });
    expect(themeIcon('system', true)).toEqual({ icon: '🌙', auto: true });
    expect(themeIcon('system', false)).toEqual({ icon: '☀️', auto: true });
  });

  test('title names the mode in use and what a click does', () => {
    expect(themeTitle('light', false)).toBe('Light theme. Click: dark theme');
    expect(themeTitle('dark', false)).toBe('Dark theme. Click: system theme');
    expect(themeTitle('system', true)).toBe('System theme, now dark. Click: light theme');
    expect(themeTitle('system', false)).toBe('System theme, now light. Click: light theme');
  });

  test('storage: default system, junk and the junk ignored, the old JSON booleans read, throwing storage is safe', () => {
    expect(readThemeMode(undefined)).toBe(DEFAULT_THEME_MODE);
    expect(readThemeMode(memory({ [THEME_KEY]: 'auto' }))).toBe('system');
    expect(readThemeMode(memory({ [THEME_KEY]: 'true' }))).toBe('dark');
    expect(readThemeMode(memory({ [THEME_KEY]: 'false' }))).toBe('light');
    expect(readThemeMode(memory({ [THEME_KEY]: 'junk' }))).toBe('system');
    expect(readThemeMode(memory({ [THEME_KEY]: 'dark' }))).toBe('dark');
    expect(readThemeMode(memory({ [THEME_KEY]: 'light' }))).toBe('light');
    const boom = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(readThemeMode(boom)).toBe('system');
    expect(() => saveThemeMode(boom, 'dark')).not.toThrow();
    const s = memory();
    saveThemeMode(s, 'light');
    expect(s.m.get(THEME_KEY)).toBe('light');
    expect(isThemeMode('nope')).toBe(false);
  });

  test('another tab: its key is followed, other keys ignored, a removed key means system', () => {
    expect(modeFromStorageEvent({ key: THEME_KEY, newValue: 'dark' })).toBe('dark');
    expect(modeFromStorageEvent({ key: 'other-theme', newValue: 'dark' })).toBeNull();
    expect(modeFromStorageEvent({ key: THEME_KEY, newValue: null })).toBe('system');
    expect(modeFromStorageEvent({ key: THEME_KEY, newValue: 'junk' })).toBe('system');
    expect(modeFromStorageEvent({ key: THEME_KEY, newValue: 'true' })).toBe('dark');
    expect(modeFromStored('false')).toBe('light');
  });
});
