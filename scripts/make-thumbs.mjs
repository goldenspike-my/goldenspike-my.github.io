// 发布网站前，替大照片各做一张小图（800px 宽的 WebP），放在 public/uploads/thumbs/。
// 博客列表、标本页的卡片在手机上只有三四百像素宽，用小图就够了，不必下载 1600px 的原图。
// 小图不存进仓库（.gitignore），Pages CMS 的媒体库里也看不到；点进文章看到的仍然是原图。
// 在自己电脑上想预览效果：node scripts/make-thumbs.mjs
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { THUMB_DIR, THUMB_WIDTH, thumbPath } from '../src/lib/thumbs.mjs';

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.log('[make-thumbs] sharp not available.');
  process.exit(process.env.CI ? 1 : 0);
}

const DIR = 'public/uploads';
let made = 0;

for (const entry of readdirSync(DIR, { recursive: true })) {
  const name = String(entry).replace(/\\/g, '/');
  if (name.startsWith(`${THUMB_DIR}/`) || !/\.(jpe?g|png|webp)$/i.test(name)) continue;
  const img = sharp(readFileSync(`${DIR}/${name}`)).rotate();   // 按照片里的方向资料转正
  const { width = 0, height = 0, orientation = 1 } = await img.metadata();
  const shownWidth = orientation >= 5 ? height : width;         // 直拍的照片：转正后宽高对调
  if (shownWidth < THUMB_WIDTH * 1.25) continue;                 // 本来就不大的图，直接用原图
  const out = `public${thumbPath(`/uploads/${name}`)}`;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, await img.resize({ width: THUMB_WIDTH }).webp({ quality: 78 }).toBuffer());
  made++;
}
console.log(`[make-thumbs] ${made} thumbnail(s) written to ${DIR}/${THUMB_DIR}/`);
