import { useEffect, useState } from 'react';
import { useStore } from '../contexts/StoreContext';

export function useDebounce<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Define o título da aba: "Página · Nome da loja" (sem título: "Loja · Slogan"). */
export function usePageTitle(title?: string) {
  const { settings } = useStore();
  useEffect(() => {
    document.title = title
      ? `${title} · ${settings.name}`
      : [settings.name, settings.tagline].filter(Boolean).join(' · ');
  }, [title, settings.name, settings.tagline]);
}

/** Avisa antes de sair da página com alterações não salvas. */
export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
}
