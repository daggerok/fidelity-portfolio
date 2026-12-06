/// <reference types="bun" />
/// <reference types="node" />
/// <reference lib="esnext" />
// The inline <head> script of index.html must agree with theme.ts for every stored value and OS setting
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { THEME_KEY, isDarkTheme, readThemeMode } from './theme';

const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const code = html.match(/<script id="theme-boot">([\s\S]*?)<\/script>/)![1]!;

test('inline theme boot = theme.ts (stored null, light, dark, system, junk, true, false, auto x OS dark and light)', () => {
  let n = 0;
  for (const stored of [null, 'light', 'dark', 'system', 'junk', 'true', 'false', 'auto']) {
    for (const sys of [false, true]) {
      const classes = new Set<string>();
      const dataset: Record<string, string> = {};
      const style: Record<string, string> = {};
      const store = { getItem: (k: string) => (k === THEME_KEY ? stored : null), setItem() {} };
      const doc = { documentElement: { classList: { toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)) }, style, dataset } };
      new Function('localStorage', 'window', 'document', code)(store, { matchMedia: () => ({ matches: sys }) }, doc);
      const mode = readThemeMode(store);
      const dark = isDarkTheme(mode, sys);
      expect(classes.has('dark')).toBe(dark);
      expect(dataset.themeMode).toBe(mode);
      expect(style.backgroundColor).toBe(dark ? '#0f172a' : '#f8fafc');
      expect(style.colorScheme).toBe(dark ? 'dark' : 'light');
      n++;
    }
  }
  expect(n).toBe(16);
});

test('a storage or matchMedia that throws leaves the system default, no error', () => {
  const dataset: Record<string, string> = {};
  const doc = { documentElement: { classList: { toggle() {} }, style: {}, dataset } };
  const boom = { getItem: () => { throw new Error('blocked'); } };
  new Function('localStorage', 'window', 'document', code)(boom, { matchMedia: () => { throw new Error('none'); } }, doc);
  expect(dataset.themeMode).toBe('system');
});
