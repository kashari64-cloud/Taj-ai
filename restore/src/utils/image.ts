import type { MessageImage } from '../types/chat';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load image.'));
    img.src = src;
  });
}

function drawResized(
  img: HTMLImageElement,
  maxDimension: number,
  mimeType: string,
  quality: number
): string {
  const { naturalWidth: w, naturalHeight: h } = img;
  const scale = Math.min(1, maxDimension / Math.max(w, h));
  const targetW = Math.max(1, Math.round(w * scale));
  const targetH = Math.max(1, Math.round(h * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas unavailable.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL(mimeType, quality);
}

function splitDataUrl(dataUrl: string): { mimeType: string; data: string } {
  const commaIdx = dataUrl.indexOf(',');
  const header = dataUrl.slice(0, commaIdx);
  const data = dataUrl.slice(commaIdx + 1);
  const match = header.match(/data:([^;]+);base64/);
  return {
    mimeType: match ? match[1].toLowerCase() : 'image/jpeg',
    data,
  };
}

export function isSupportedImageFile(file: File): boolean {
  return ALLOWED_TYPES.has(file.type.toLowerCase());
}

/**
 * Resizes and compresses phone/desktop images so uploads stay crisp,
 * fast over mobile networks, and within browser storage limits.
 */
export async function processImageFile(file: File): Promise<MessageImage> {
  if (!isSupportedImageFile(file)) {
    throw new Error('UNSUPPORTED_TYPE');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const isPng = file.type.toLowerCase() === 'image/png';
  const outputMime = isPng && file.size < 450 * 1024 ? 'image/png' : 'image/jpeg';
  const resized = drawResized(img, 1024, outputMime, 0.82);
  const { mimeType, data } = splitDataUrl(resized);

  return {
    data,
    mimeType,
    fileName: file.name,
  };
}

export function toImageSrc(image: MessageImage): string {
  return `data:${image.mimeType};base64,${image.data}`;
}
