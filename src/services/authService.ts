/**
 * AUTENTICAÇÃO DEMONSTRATIVA.
 *
 * Atenção: isto NÃO é segurança real. Como não existe backend, todo o código e os dados
 * ficam no navegador do usuário; qualquer pessoa com conhecimento técnico pode ler ou
 * alterar o LocalStorage e acessar o painel. A finalidade é apenas separar visualmente a
 * área administrativa da vitrine durante demonstrações.
 */
import { readJSON, STORAGE_KEYS, writeJSON } from './storage';

export const DEFAULT_USERNAME = 'admin';
export const DEFAULT_PASSWORD = 'admin123';

const SESSION_KEY = 'catalogo:session';
const SESSION_HOURS = 8;

interface StoredCredentials {
  username: string;
  passwordHash: string;
}

async function sha256(text: string): Promise<string> {
  if (crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback para contextos sem SubtleCrypto (HTTP fora de localhost)
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return `weak-${h}`;
}

async function getCredentials(): Promise<StoredCredentials> {
  const stored = readJSON<StoredCredentials>(STORAGE_KEYS.auth);
  if (stored?.username && stored.passwordHash) return stored;
  return { username: DEFAULT_USERNAME, passwordHash: await sha256(DEFAULT_PASSWORD) };
}

export async function verifyLogin(username: string, password: string): Promise<boolean> {
  const creds = await getCredentials();
  return username.trim().toLowerCase() === creds.username.toLowerCase() && (await sha256(password)) === creds.passwordHash;
}

export async function changeCredentials(username: string, password: string): Promise<void> {
  writeJSON(STORAGE_KEYS.auth, { username: username.trim(), passwordHash: await sha256(password) });
}

export function usingDefaultCredentials(): boolean {
  return readJSON<StoredCredentials>(STORAGE_KEYS.auth) === null;
}

export async function getUsername(): Promise<string> {
  return (await getCredentials()).username;
}

export function startSession(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, String(Date.now() + SESSION_HOURS * 3600_000));
  } catch {
    /* ignora */
  }
}

export function hasValidSession(): boolean {
  try {
    const exp = Number(sessionStorage.getItem(SESSION_KEY));
    return Number.isFinite(exp) && exp > Date.now();
  } catch {
    return false;
  }
}

export function endSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignora */
  }
}
