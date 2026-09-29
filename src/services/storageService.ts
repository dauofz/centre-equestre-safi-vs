import { auth } from '../lib/firebase';
import { compressImage } from '../lib/imageUtils';

interface UploadOptions {
  compress?: boolean;
  generateThumbnail?: boolean;
}

/**
 * Robust helper to convert a data URL to a Blob/File
 */
function dataURLToBlob(dataURL: string, filename: string): File {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

/**
 * Uploads a file to Cloudinary (Robust, No-CORS issues)
 */
export async function uploadAsset(
  file: File | Blob, 
  _path: string, 
  options: UploadOptions = {}
): Promise<{ url: string; thumbnailUrl?: string }> {
  //   console.log('[Storage] Uploading to Cloudinary...');

// Unsigned upload preset works directly with Cloudinary CDN without requiring synchronous Firebase session

  // Robust detection of environment variables
  const getEnv = (val: string | undefined, fallback: string) => {
    if (!val) return fallback;
    const s = val.trim();
    // If it looks like a variable placeholder (e.g. "VITE_...", "{VITE_...}", or just the name)
    if (s === '' || s.includes('VITE_') || s.startsWith('{') || s.endsWith('}')) return fallback;
    return s;
  };

  const CLOUD_NAME = getEnv(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME, 'dzr6lpztb');
  const UPLOAD_PRESET = getEnv(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET, 'centre-equestre-safi');
  
  try {
    let uploadData: File | Blob = file;
    const filename = (file as File).name || 'upload';
    
    // 1. Compression for images only (Cloudinary handles this too, but client-side helps with bandwidth)
    if (options.compress && file.type?.startsWith('image/')) {
      try {
        const compressedDataUrl = await compressImage(file as File, 1600, 1600, 0.8);
        uploadData = dataURLToBlob(compressedDataUrl, filename);
        //        console.log('[Storage] Client-side compressed size:', uploadData.size);
      } catch (e) {
        console.warn('[Storage] Client-side compression failed:', e);
      }
    }

    // 2. Upload to Cloudinary via FormData
    const formData = new FormData();
    formData.append('file', uploadData);
    formData.append('upload_preset', UPLOAD_PRESET);
    
    // Use 'auto' to handle both images and videos
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      const errorMsg = errorData.error?.message || 'Erreur Cloudinary';
      console.error('[Storage] Cloudinary API Error:', errorMsg, errorData);
      
      if (errorMsg.includes('Upload preset not found')) {
        throw new Error(`PRESET_NOT_FOUND: Le preset "${UPLOAD_PRESET}" n'existe pas dans votre compte Cloudinary "${CLOUD_NAME}". Veuillez le créer dans vos paramètres Cloudinary (Upload -> Upload presets).`);
      }
      
      throw new Error(errorMsg);
    }

    const result = await response.json();
    //     console.log('[Storage] Cloudinary Upload Success:', result.secure_url);
    
    // Cloudinary provides automatic thumbnails/transformations if needed
    // For images, we can use 'w_400,c_limit' transformation for thumbnails
    let thumbnailUrl = result.secure_url;
    if (result.resource_type === 'image') {
      thumbnailUrl = result.secure_url.replace('/upload/', '/upload/w_400,c_limit,q_auto/');
    } else if (result.resource_type === 'video') {
      // For videos, generate a jpg thumbnail at the first frame
      thumbnailUrl = result.secure_url.replace(`.${result.format}`, '.jpg');
      thumbnailUrl = thumbnailUrl.replace('/upload/', '/upload/w_400,c_limit,q_auto/');
    }
    
    return { 
      url: result.secure_url, 
      thumbnailUrl: thumbnailUrl
    };

  } catch (error: any) {
    console.error('[Storage] CLOUDINARY ERROR:', error);
    throw new Error(`UPLOAD_FAILED: ${error.message || 'Erreur de connexion à Cloudinary'}`, { cause: error });
  }
}
