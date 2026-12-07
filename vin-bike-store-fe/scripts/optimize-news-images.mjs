import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const newsDirectory = path.resolve('public/news');
const files = (await readdir(newsDirectory)).filter((file) => file.endsWith('.png'));

await Promise.all(files.map(async (file) => {
  const source = path.join(newsDirectory, file);
  const output = path.join(newsDirectory, file.replace(/\.png$/, '.webp'));
  await sharp(source).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(output);
  console.log(path.basename(output));
}));
