import type { LetterPhotoAttachment } from '../types';

export const MAX_LETTER_PHOTOS = 3;
const COMPRESS_THRESHOLD_BYTES = 350 * 1024;
const MAX_DIMENSION_PX = 1280;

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
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return dataUrl.length;
  const base64Length = dataUrl.length - commaIdx - 1;
  return Math.floor((base64Length * 3) / 4);
}

function tryCompressImageDataUrl(
  rawDataUrl: string,
  originalType: string,
): Promise<{ dataUrl: string; type: string; size: number } | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;
      if (!width || !height) {
        resolve(null);
        return;
      }

      const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(width, height));
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const outType = originalType === 'image/png' ? 'image/jpeg' : originalType || 'image/jpeg';
      const compressed = canvas.toDataURL(outType, 0.8);
      if (!compressed || compressed === 'data:,') {
        resolve(null);
        return;
      }
      resolve({
        dataUrl: compressed,
        type: outType,
        size: estimateDataUrlBytes(compressed),
      });
    };
    img.onerror = () => resolve(null);
    img.src = rawDataUrl;
  });
}

export async function preparePhotoAttachment(
  file: File,
): Promise<LetterPhotoAttachment> {
  const rawDataUrl = await readFileAsDataUrl(file);
  let finalDataUrl = rawDataUrl;
  let finalType = file.type || 'image/jpeg';
  let finalSize = file.size || estimateDataUrlBytes(rawDataUrl);

  if (finalSize > COMPRESS_THRESHOLD_BYTES) {
    const compressed = await tryCompressImageDataUrl(rawDataUrl, finalType);
    if (compressed && compressed.size < finalSize) {
      finalDataUrl = compressed.dataUrl;
      finalType = compressed.type;
      finalSize = compressed.size;
    }
  }

  return {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name || 'photo.jpg',
    type: finalType,
    size: finalSize,
    dataUrl: finalDataUrl,
  };
}

export function dataUrlToFile(photo: LetterPhotoAttachment): File {
  const commaIdx = photo.dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? photo.dataUrl.slice(commaIdx + 1) : photo.dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], photo.name, { type: photo.type || 'image/jpeg' });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
