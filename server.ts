import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const CLOUD_NAME = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const CLOUD_API_KEY = (process.env.CLOUDINARY_API_KEY || '').trim();
const CLOUD_API_SECRET = (process.env.CLOUDINARY_API_SECRET || '').trim();
const CLOUD_UPLOAD_PRESET = (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim();

const hasSignedCloudinary = Boolean(CLOUD_NAME && CLOUD_API_KEY && CLOUD_API_SECRET);
const hasUnsignedCloudinary = Boolean(CLOUD_NAME && CLOUD_UPLOAD_PRESET);

if (hasSignedCloudinary) {
  cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: CLOUD_API_KEY,
    api_secret: CLOUD_API_SECRET,
    secure: true,
  });
}

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.mp4',
  '.webm',
  '.mov',
  '.m4v',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

const MIME_MAP: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const SAFE_MEDIA_FILENAME = /^[a-zA-Z0-9_-]+\.(pdf|mp4|webm|mov|m4v|jpg|jpeg|png|webp)$/i;

function resolveSafeExt(originalName: string, mimeType: string): string | null {
  const ext = path.extname(originalName || '').toLowerCase();
  if (ALLOWED_EXTENSIONS.has(ext)) return ext;
  if (mimeType === 'application/pdf') return '.pdf';
  if (mimeType === 'video/mp4') return '.mp4';
  if (mimeType === 'video/webm') return '.webm';
  if (mimeType === 'video/quicktime') return '.mov';
  if (mimeType === 'image/jpeg') return '.jpg';
  if (mimeType === 'image/png') return '.png';
  if (mimeType === 'image/webp') return '.webp';
  return null;
}

function getResourceType(ext: string, kindHint: string): 'video' | 'image' | 'raw' {
  if (kindHint === 'video' || ['.mp4', '.webm', '.mov', '.m4v'].includes(ext)) {
    return 'video';
  }
  if (kindHint === 'pdf' || ext === '.pdf') {
    return 'raw';
  }
  return 'image';
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = resolveSafeExt(file.originalname, file.mimetype) || '.bin';
    const prefix = ext === '.pdf' ? 'doc' : ['.mp4', '.webm', '.mov', '.m4v'].includes(ext) ? 'vid' : 'img';
    cb(null, `${prefix}_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 120 * 1024 * 1024, // 120MB max for HD videos
  },
  fileFilter: (_req, file, cb) => {
    const ext = resolveSafeExt(file.originalname, file.mimetype);
    if (!ext) {
      cb(new Error('Unsupported file type. Allowed: PDF, MP4, WebM, MOV, JPG, PNG, WebP.'));
      return;
    }
    cb(null, true);
  },
});

function removeFileQuietly(filePath: string) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // ignore cleanup errors
  }
}

async function uploadToUnsignedCloudinary(
  filePath: string,
  mimeType: string,
  originalName: string,
  resourceType: 'video' | 'image' | 'raw',
  folder: string
): Promise<{ url: string; publicId: string; duration?: number }> {
  const fileBuffer = await fs.promises.readFile(filePath);
  const blob = new Blob([fileBuffer], { type: mimeType || 'application/octet-stream' });
  const formData = new FormData();
  formData.append('file', blob, originalName);
  formData.append('upload_preset', CLOUD_UPLOAD_PRESET);
  formData.append('folder', folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/${resourceType}/upload`;
  const resp = await fetch(endpoint, { method: 'POST', body: formData });
  const payload = await resp.json() as Record<string, unknown>;
  if (!resp.ok || typeof payload.secure_url !== 'string') {
    const errObj = payload.error as { message?: string } | undefined;
    throw new Error(errObj?.message || `Cloudinary upload failed (${resp.status})`);
  }
  return {
    url: payload.secure_url,
    publicId: typeof payload.public_id === 'string' ? payload.public_id : '',
    duration: typeof payload.duration === 'number' ? Math.round(payload.duration) : undefined,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/upload/status', (_req: Request, res: Response) => {
    res.json({
      ready: true,
      mode: hasSignedCloudinary || hasUnsignedCloudinary ? 'cloudinary' : 'server',
    });
  });

  app.post('/api/upload', upload.single('file'), async (req: Request, res: Response) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Файл тандалган жок.' });
      return;
    }

    const kindHint = String(req.body?.kind || '').toLowerCase();
    const ext = resolveSafeExt(file.originalname, file.mimetype) || path.extname(file.filename).toLowerCase();
    const resourceType = getResourceType(ext, kindHint);
    const folderMap: Record<string, string> = {
      video: 'mashyguu/videos',
      pdf: 'mashyguu/pdfs',
      course: 'mashyguu/courses',
      receipt: 'mashyguu/receipts',
    };
    const folder = folderMap[kindHint] || 'mashyguu/media';

    if (hasSignedCloudinary) {
      try {
        const result = resourceType === 'video' && file.size > 20 * 1024 * 1024
          ? await new Promise<{ secure_url: string; public_id: string; duration?: number }>((resolve, reject) => {
              cloudinary.uploader.upload_large(
                file.path,
                { resource_type: 'video', folder, chunk_size: 6 * 1024 * 1024 },
                (err, resData) => {
                  if (err || !resData?.secure_url) reject(err || new Error('Cloudinary video upload failed'));
                  else resolve({
                    secure_url: resData.secure_url,
                    public_id: resData.public_id,
                    duration: typeof resData.duration === 'number' ? Math.round(resData.duration) : undefined,
                  });
                }
              );
            })
          : await cloudinary.uploader.upload(file.path, {
              resource_type: resourceType,
              folder,
              use_filename: false,
              unique_filename: true,
            });

        removeFileQuietly(file.path);
        res.json({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType,
          storage: 'cloudinary',
          sizeBytes: file.size,
          durationSec: typeof result.duration === 'number' ? Math.round(result.duration) : 0,
          originalName: file.originalname,
        });
        return;
      } catch (err) {
        console.warn('Cloudinary signed upload fell back to server storage:', err instanceof Error ? err.message : err);
      }
    } else if (hasUnsignedCloudinary) {
      try {
        const result = await uploadToUnsignedCloudinary(
          file.path,
          file.mimetype,
          file.originalname,
          resourceType,
          folder
        );
        removeFileQuietly(file.path);
        res.json({
          url: result.url,
          publicId: result.publicId,
          resourceType,
          storage: 'cloudinary',
          sizeBytes: file.size,
          durationSec: result.duration || 0,
          originalName: file.originalname,
        });
        return;
      } catch (err) {
        console.warn('Cloudinary unsigned upload fell back to server storage:', err instanceof Error ? err.message : err);
      }
    }

    // Reliable server-side media hosting fallback so videos/PDFs/receipts always work
    const relativeUrl = `/api/media/${file.filename}`;
    res.json({
      url: relativeUrl,
      publicId: file.filename,
      resourceType,
      storage: 'server',
      sizeBytes: file.size,
      durationSec: 0,
      originalName: file.originalname,
    });
  });

  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    if (!SAFE_MEDIA_FILENAME.test(rawName)) {
      res.status(400).json({ error: 'Invalid media filename' });
      return;
    }

    const resolvedPath = path.resolve(UPLOADS_DIR, rawName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    const stat = fs.statSync(resolvedPath);
    const ext = path.extname(rawName).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=86400');

    const range = req.headers.range;
    if (range) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      if (!match) {
        res.status(416).end();
        return;
      }
      const start = match[1] ? Number.parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(Number.parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= stat.size) {
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        res.status(416).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(resolvedPath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(resolvedPath).pipe(res);
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Файл 120 МБ лимиттен ашып кетти.' : err.message });
      return;
    }
    if (err instanceof Error) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Серверде ката кетти.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mashyguu server listening on http://localhost:${PORT} (upload mode: ${hasSignedCloudinary || hasUnsignedCloudinary ? 'cloudinary' : 'server'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
