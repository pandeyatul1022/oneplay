import { useEffect } from 'react';
import { useApp } from '../store/AppContext.jsx';

export function useTheme() {
  const { theme, toggleTheme } = useApp();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return { theme, toggleTheme };
}
