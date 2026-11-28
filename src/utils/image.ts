const MAX_FILE_BYTES = 8 * 1024 * 1024;

/**
 * Lê uma imagem local, redimensiona e comprime para Data URL.
 * Necessário porque o LocalStorage tem limite aproximado de 5 MB por site.
 */
export async function fileToCompressedDataUrl(file: File, maxSize = 1200, quality = 0.8): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('O arquivo selecionado não é uma imagem.');
  if (file.size > MAX_FILE_BYTES) throw new Error('A imagem deve ter no máximo 8 MB.');

  // SVG é vetorial: não precisa ser rasterizado
  if (file.type === 'image/svg+xml') return readAsDataUrl(file);

  const src = await readAsDataUrl(file);
  const img = await loadImage(src);
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível processar a imagem.');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
  return canvas.toDataURL(keepAlpha ? 'image/webp' : 'image/jpeg', quality);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Imagem inválida ou corrompida.'));
    img.src = src;
  });
}

export function isValidImageUrl(value: string): boolean {
  const v = value.trim();
  if (v.startsWith('data:image/')) return true;
  if (v.startsWith('./') || v.startsWith('/')) return true;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Verifica se a URL realmente carrega uma imagem. */
export function probeImage(url: string, timeoutMs = 8000): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve(false), timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(false);
    };
    img.src = url;
  });
}
