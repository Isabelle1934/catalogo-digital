/** Aceita "@loja", "loja" ou a URL completa. */
export function instagramUrl(value: string): string {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  return `https://instagram.com/${v.replace(/^@/, '')}`;
}

export function instagramHandle(value: string): string {
  const v = value.trim();
  const match = v.match(/instagram\.com\/([^/?#]+)/i);
  return `@${(match ? match[1] : v).replace(/^@/, '')}`;
}

export function facebookUrl(value: string): string {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  return `https://facebook.com/${v.replace(/^@/, '')}`;
}
