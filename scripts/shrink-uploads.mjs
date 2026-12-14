// 发布网站前，把太大的上传照片缩小（最长边 1600px），让网页打开更快。
// 只在 GitHub 发布时处理「发布用的副本」，你仓库里的原始照片不会被改动。
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  // 在 GitHub 上少了 sharp 就停下来：不然网站会带着几 MB 的原图发布，却没人发现
  console.log('[shrink-uploads] sharp not available.');
  process.exit(process.env.CI ? 1 : 0);
}

const DIR = 'public/uploads';
const MAX = 1600;
let saved = 0;

// recursive：连子文件夹（例如 uploads/blog）里的照片也一起处理
for (const name of readdirSync(DIR, { recursive: true })) {
  if (!/\.(jpe?g|png|webp)$/i.test(name)) continue;
  const path = `${DIR}/${name}`;
  const before = statSync(path).size;
  if (before < 400 * 1024) continue; // 小于 400KB 的不用处理
  const img = sharp(readFileSync(path)).rotate(); // 按照片里的方向资料转正
  const meta = await img.metadata();
  const resized = img.resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true });
  const out = /\.png$/i.test(name)
    ? await resized.png({ compressionLevel: 9 })   // 不用 palette：它会把图压成 256 色，渐层会出现色带.toBuffer()
    : /\.webp$/i.test(name)
      ? await resized.webp({ quality: 82 }).toBuffer()
      : await resized.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  if (out.length < before) {
    writeFileSync(path, out);
    saved += before - out.length;
    console.log(`[shrink-uploads] ${name}: ${meta.width}x${meta.height}, ${Math.round(before / 1024)}KB → ${Math.round(out.length / 1024)}KB`);
  }
}
console.log(`[shrink-uploads] saved ${Math.round(saved / 1024)}KB in total`);
