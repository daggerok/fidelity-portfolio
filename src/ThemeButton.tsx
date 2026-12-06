/// <reference lib="esnext" />
// The theme button: light -> dark -> system (Auto); the icon is the theme in use, Auto carries an "A"; the title says what a click does
import { Moon, Sun } from 'lucide-react';
import { themeIcon, themeTitle, type ThemeMode } from './theme';

export function ThemeButton({ theme }: { theme: { mode: ThemeMode; systemDark: boolean; dark: boolean; cycle: () => void } }) {
  const icon = themeIcon(theme.mode, theme.systemDark);
  const text = themeTitle(theme.mode, theme.systemDark);
  return (
    <button type="button" className="btn" onClick={theme.cycle} title={text} aria-label={text} data-theme-button={theme.mode}>
      <span aria-hidden="true" className="relative inline-flex">
        {theme.dark ? <Moon size={14} /> : <Sun size={14} />}
        {icon.auto && <span data-auto className="absolute -right-1.5 -top-1 text-[8px] font-bold leading-none">A</span>}
      </span>
    </button>
  );
}
