import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const val = row[header];
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToJSON(data: any, filename: string) {
  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function importFromCSV(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length < 2) return resolve([]);
        
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const data = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
          const obj: any = {};
          headers.forEach((header, index) => {
            if (header) obj[header] = values[index];
          });
          return obj;
        });
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}

export async function importFromJSON(file: File): Promise<any> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        resolve(JSON.parse(text));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}

export function getTranslatedConfig(config: any, key: string, lang: string, defaultValue: string = '') {
  if (!config) return defaultValue;
  const isoLang = lang.split('-')[0];
  if (isoLang !== 'fr' && config[`${key}_${isoLang}`]) {
    return config[`${key}_${isoLang}`];
  }
  return config[key] || defaultValue;
}

export function sortData(data: any[], sortBy: string) {
  return [...data].sort((a, b) => {
    const valA = a[sortBy] || '';
    const valB = b[sortBy] || '';

    // Handle nested date if needed, or assume standard keys
    if (sortBy === 'date' || sortBy === 'createdAt' || sortBy === 'updatedAt') {
      const timeA = new Date(valA).getTime();
      const timeB = new Date(valB).getTime();
      return timeB - timeA; // Descending by default for dates
    }

    if (typeof valA === 'string') {
      return valA.localeCompare(valB);
    }
    
    if (typeof valA === 'number') {
      return valA - valB;
    }

    return 0;
  });
}

export function parseDate(date: any): Date | null {
  if (!date) return null;
  if (date instanceof Date) return date;
  if (date.toDate && typeof date.toDate === 'function') return date.toDate();
  if (typeof date.seconds === 'number') return new Date(date.seconds * 1000);
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export const getRandInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export function scrollToId(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  
  const headerOffset = 80;
  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

/**
 * Checks whether a given URL points to a video resource
 * (mp4, webm, mov, ogg, ogv, m4v, Cloudinary video upload, data:video, blob, youtube, vimeo)
 */
export function isMediaVideo(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return (
    lower.startsWith('data:video/') ||
    lower.startsWith('blob:') ||
    lower.includes('/video/upload/') ||
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('vimeo.com') ||
    /\.(mp4|webm|mov|ogg|ogv|m4v)(\?|#|$)/i.test(lower)
  );
}
