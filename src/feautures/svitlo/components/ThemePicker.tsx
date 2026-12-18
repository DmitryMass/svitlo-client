import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ThemePicker() {
  const root = document.documentElement;
  const [choice, setChoice] = useState(root.dataset.themeChoice ?? 'system');

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = choice === 'system' ? media.matches : choice === 'dark';
      root.dataset.theme = dark ? 'dark' : 'light';
      root.dataset.themeChoice = choice;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', dark ? '#10131e' : '#f4f6fa');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [choice, root]);

  return (
    <label className="icon-button theme-picker" title="Тема оформлення">
      <Sun className="theme-light" size={20} aria-hidden />
      <Moon className="theme-dark" size={19} aria-hidden />
      <select
        aria-label="Тема оформлення"
        value={choice}
        onChange={(event) => {
          const value = event.target.value;
          setChoice(value);
          try {
            localStorage.setItem('svitlo_theme', value);
          } catch {
            // The current session can still switch themes when storage is disabled.
          }
        }}
      >
        <option value="system">Системна</option>
        <option value="light">Світла</option>
        <option value="dark">Темна</option>
      </select>
    </label>
  );
}
