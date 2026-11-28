/**
 * Camada única de acesso ao LocalStorage.
 * Nenhum outro módulo deve chamar window.localStorage diretamente.
 */

const PREFIX = 'catalogo:';

export const STORAGE_KEYS = {
  catalog: `${PREFIX}catalog`,
  meta: `${PREFIX}meta`,
  cart: `${PREFIX}cart`,
  customer: `${PREFIX}customer`,
  auth: `${PREFIX}auth`,
} as const;

export class StorageError extends Error {
  constructor(
    message: string,
    public readonly quotaExceeded = false,
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

export function readJSON<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    const quota =
      err instanceof DOMException && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    throw new StorageError(
      quota
        ? 'Espaço de armazenamento do navegador esgotado. Use imagens por URL ou remova imagens enviadas.'
        : 'Não foi possível salvar os dados no navegador.',
      quota,
    );
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignora */
  }
}

/** Tamanho aproximado usado pelo app, em bytes (UTF-16 = 2 bytes por caractere). */
export function storageUsageBytes(): number {
  let total = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(PREFIX)) total += (key.length + (window.localStorage.getItem(key)?.length ?? 0)) * 2;
    }
  } catch {
    /* ignora */
  }
  return total;
}

export const STORAGE_LIMIT_BYTES = 5 * 1024 * 1024;
