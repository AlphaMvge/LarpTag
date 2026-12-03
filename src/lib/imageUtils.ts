import type { PortraitFilter } from '../types/card';

export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 640,
  maxChars = 220000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a PNG, JPEG, or WebP image file.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('That image could not be decoded.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let quality = 0.86;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxChars && quality > 0.4) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > maxChars) {
          reject(new Error('Image is still too large after compression. Try a smaller image.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const PORTRAIT_FILTERS: {
  id: PortraitFilter;
  label: string;
  isPlus: boolean;
  cssFilter: string;
}[] = [
  {
    id: 'none',
    label: 'Natural',
    isPlus: false,
    cssFilter: 'contrast(1.04) saturate(1.02)',
  },
  {
    id: 'nocturne',
    label: 'Nocturne Mist',
    isPlus: true,
    cssFilter: 'contrast(1.18) brightness(0.9) saturate(0.85) hue-rotate(-8deg)',
  },
  {
    id: 'noir',
    label: 'Graphic Noir',
    isPlus: true,
    cssFilter: 'grayscale(1) contrast(1.32) brightness(0.95)',
  },
  {
    id: 'duotone',
    label: 'Obsidian Ink',
    isPlus: true,
    cssFilter: 'sepia(0.35) contrast(1.24) saturate(1.35) brightness(0.92)',
  },
  {
    id: 'gold-foil',
    label: 'Tarot Amber',
    isPlus: true,
    cssFilter: 'sepia(0.58) contrast(1.16) saturate(1.42) brightness(0.96)',
  },
];

export function getFilterCss(filter: PortraitFilter): string {
  return PORTRAIT_FILTERS.find((f) => f.id === filter)?.cssFilter ?? 'none';
}
