export const DEFAULT_PRIMARY = '#1c1917';
export const DEFAULT_ACCENT = '#a16207';

export function isHexColor(value: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());
}

function expand(hex: string): string {
  const h = hex.replace('#', '');
  return h.length === 3
    ? h
        .split('')
        .map((c) => c + c)
        .join('')
    : h;
}

function luminance(hex: string): number {
  const h = expand(hex);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Retorna uma cor de texto legível (preto ou branco) sobre o fundo informado. */
export function readableForeground(hex: string): string {
  if (!isHexColor(hex)) return '#ffffff';
  return luminance(hex) > 0.45 ? '#111111' : '#ffffff';
}

/** Aplica as cores da loja como CSS variables, consumidas pelo Tailwind. */
export function applyTheme(primary: string, accent: string): void {
  const root = document.documentElement;
  const p = isHexColor(primary) ? primary : DEFAULT_PRIMARY;
  const a = isHexColor(accent) ? accent : DEFAULT_ACCENT;
  root.style.setProperty('--brand', p);
  root.style.setProperty('--brand-fg', readableForeground(p));
  root.style.setProperty('--accent', a);
  root.style.setProperty('--accent-fg', readableForeground(a));
}
