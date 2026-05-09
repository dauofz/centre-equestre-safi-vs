/**
 * Utilities for client-side image processing
 */

/**
 * Resizes and compresses an image (File or Base64 string) to data URL
 * @param input The image file or base64 string to compress
 * @param maxWidth The maximum width of the output image
 * @param maxHeight The maximum height of the output image
 * @param quality The quality of the JPEG compression (0 to 1)
 * @returns A promise that resolves with the compressed data URL
 */
export async function compressImage(
  input: File | string,
  maxWidth: number = 1200,
  maxHeight: number = 1200,
  quality: number = 0.6
): Promise<string> {
  return new Promise((resolve, reject) => {
    const processImage = (src: string) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        
        let currentQuality = quality;
        let dataUrl = canvas.toDataURL('image/jpeg', currentQuality);
        
        // Loop to reduce quality if still too large (max 150KB for showcase assets)
        const MAX_SIZE = 150 * 1024; 
        let attempts = 0;
        
        while (getBase64Size(dataUrl) > MAX_SIZE && attempts < 5) {
          currentQuality *= 0.7;
          dataUrl = canvas.toDataURL('image/jpeg', currentQuality);
          attempts++;
        }
        
        resolve(dataUrl);
      };
      img.onerror = reject;
    };

    if (typeof input === 'string') {
      processImage(input);
    } else {
      const reader = new FileReader();
      reader.readAsDataURL(input);
      reader.onload = (event) => {
        processImage(event.target?.result as string);
      };
      reader.onerror = reject;
    }
  });
}

/**
 * Estimates the size of a base64 string in bytes
 * @param base64 String to estimate
 * @returns Approximate size in bytes
 */
export function getBase64Size(base64: string): number {
  if (!base64) return 0;
  const padding = (base64.match(/=/g) || []).length;
  const base64Content = base64.split(',')[1] || base64;
  return (base64Content.length * 0.75) - padding;
}
