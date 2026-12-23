export type MediaUploadKind = 'video' | 'pdf' | 'course' | 'receipt';

export interface UploadMediaResult {
  url: string;
  publicId: string;
  resourceType: 'video' | 'image' | 'raw';
  storage: 'cloudinary' | 'server';
  sizeBytes: number;
  durationSec: number;
  originalName: string;
}

/**
 * Uploads videos, PDFs, course images, and payment receipts via server-side /api/upload.
 * Supports live progress percentage and never exposes or requests API keys in the client UI.
 */
export function uploadMediaFile(
  file: File,
  kind: MediaUploadKind,
  onProgress?: (percent: number) => void
): Promise<UploadMediaResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('kind', kind);
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.max(1, Math.min(99, Math.round((event.loaded / event.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}') as Partial<UploadMediaResult> & {
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && typeof parsed.url === 'string' && parsed.url) {
          onProgress?.(100);
          resolve({
            url: parsed.url,
            publicId: parsed.publicId || '',
            resourceType: parsed.resourceType || (kind === 'video' ? 'video' : kind === 'pdf' ? 'raw' : 'image'),
            storage: parsed.storage || 'server',
            sizeBytes: parsed.sizeBytes || file.size,
            durationSec: parsed.durationSec || 0,
            originalName: parsed.originalName || file.name,
          });
        } else {
          reject(new Error(parsed.error || `Жүктөөдө ката (${xhr.status})`));
        }
      } catch {
        reject(new Error('Сервердин жообун окуу мүмкүн болгон жок.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Интернет байланышын текшерип кайра аракет кылыңыз.'));
    };

    xhr.send(formData);
  });
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 КБ';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}
