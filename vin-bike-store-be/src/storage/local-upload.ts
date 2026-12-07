import { randomUUID } from 'crypto';
import { mkdir, rm, writeFile } from 'fs/promises';
import { dirname, resolve, sep } from 'path';

const extensionByMimeType: Record<string, string> = {
  'image/gif': '.gif',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function getUploadsDirectory() {
  return resolve(__dirname, '..', '..', 'uploads');
}

function publicApiUrl() {
  return (process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 3001}`).replace(/\/$/, '');
}

function createUploadKey(file: Express.Multer.File, prefix = '') {
  const extension = extensionByMimeType[file.mimetype];
  if (!extension) throw new Error('Unsupported image type');
  const key = `${randomUUID()}${extension}`;
  return prefix ? `${prefix}/${key}` : key;
}

function getSafeUploadPath(key: string) {
  const root = getUploadsDirectory();
  const fullPath = resolve(root, key);
  if (!fullPath.startsWith(`${root}${sep}`)) throw new Error('Invalid upload path');
  return fullPath;
}

function getLocalUploadKey(url: string) {
  let parsed: URL;
  let base: URL;
  try {
    base = new URL(`${publicApiUrl()}/`);
    parsed = new URL(url, base);
  } catch {
    return null;
  }
  if (parsed.origin !== base.origin || !parsed.pathname.startsWith('/uploads/')) return null;

  let key: string;
  try {
    key = decodeURIComponent(parsed.pathname.slice('/uploads/'.length));
  } catch {
    return null;
  }
  const segments = key.split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..' || !/^[a-zA-Z0-9._-]+$/.test(segment))) {
    return null;
  }
  return segments.join('/');
}

function getPublicUploadUrl(key: string) {
  const encodedKey = key.split('/').map(encodeURIComponent).join('/');
  return `${publicApiUrl()}/uploads/${encodedKey}`;
}

async function writeUpload(file: Express.Multer.File, key: string) {
  const fullPath = getSafeUploadPath(key);
  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, file.buffer);
  return getPublicUploadUrl(key);
}

export function saveLocalUpload(file: Express.Multer.File, prefix = '') {
  return writeUpload(file, createUploadKey(file, prefix));
}

export function replaceLocalUpload(file: Express.Multer.File, oldUrl: string) {
  const key = getLocalUploadKey(oldUrl) || createUploadKey(file);
  return writeUpload(file, key);
}

export async function deleteLocalUpload(url: string) {
  const key = getLocalUploadKey(url);
  if (!key) return false;
  await rm(getSafeUploadPath(key), { force: true });
  return true;
}
