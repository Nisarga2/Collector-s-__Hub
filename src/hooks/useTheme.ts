import { useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

export default function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (window.localStorage.getItem('collector-theme') as ThemeMode | null) || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    window.localStorage.setItem('collector-theme', mode);
  }, [mode]);

  return useMemo(() => ({ mode, setMode }), [mode]);
}
