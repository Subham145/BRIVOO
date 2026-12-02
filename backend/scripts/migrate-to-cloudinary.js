import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '..');
const frontendImagesDir = path.resolve(backendDir, '..', 'frontend', 'public', 'images');
const backendImagesDir = path.resolve(backendDir, 'public', 'images');
const mapPath = path.resolve(backendDir, 'data', 'cloudinary-map.json');
const storePath = path.resolve(backendDir, 'data', 'store.json');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function walkDir(dir, baseDir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full, baseDir, out);
    } else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      out.push({ urlPath: `/images/${rel}`, filePath: full });
    }
  }
  return out;
}

async function main() {
  const existingMap = fs.existsSync(mapPath)
    ? JSON.parse(fs.readFileSync(mapPath, 'utf8'))
    : {};

  const filesMap = new Map();
  // Frontend images first, backend images override if same path
  for (const item of walkDir(frontendImagesDir, frontendImagesDir)) {
    filesMap.set(item.urlPath, item.filePath);
  }
  for (const item of walkDir(backendImagesDir, backendImagesDir)) {
    filesMap.set(item.urlPath, item.filePath);
  }

  const entries = Array.from(filesMap.entries()).filter(([urlPath]) => !existingMap[urlPath]);
  console.log(`Found ${filesMap.size} unique images; ${entries.length} pending upload to Cloudinary...`);

  const CONCURRENCY = 5;
  let uploaded = 0;
  let failed = 0;

  for (let i = 0; i < entries.length; i += CONCURRENCY) {
    const batch = entries.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async ([urlPath, filePath]) => {
        try {
          const publicId = urlPath
            .replace(/^\/images\//, '')
            .replace(/\.[^.]+$/, '')
            .replace(/[^a-zA-Z0-9/_-]/g, '_');
          const res = await cloudinary.uploader.upload(filePath, {
            folder: 'brivoo/assets',
            public_id: publicId,
            overwrite: true,
            resource_type: 'image',
          });
          if (res?.secure_url) {
            existingMap[urlPath] = res.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
            uploaded++;
          }
        } catch (err) {
          failed++;
          console.error(`Failed ${urlPath}:`, err?.message || err);
        }
      })
    );
    fs.writeFileSync(mapPath, JSON.stringify(existingMap, null, 2));
    console.log(`Progress: ${Math.min(i + CONCURRENCY, entries.length)}/${entries.length} (uploaded: ${uploaded}, failed: ${failed})`);
  }

  // Replace /images/... in store.json with Cloudinary URLs
  if (fs.existsSync(storePath)) {
    let storeRaw = fs.readFileSync(storePath, 'utf8');
    let replacedCount = 0;
    for (const [localUrl, cloudUrl] of Object.entries(existingMap)) {
      if (storeRaw.includes(`"${localUrl}"`)) {
        storeRaw = storeRaw.split(`"${localUrl}"`).join(`"${cloudUrl}"`);
        replacedCount++;
      }
    }
    fs.writeFileSync(storePath, storeRaw, 'utf8');
    console.log(`Updated ${replacedCount} image references in store.json`);
  }

  console.log('Done! Total mapped images:', Object.keys(existingMap).length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
