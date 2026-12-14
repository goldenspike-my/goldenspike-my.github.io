// 卡片用的小图（scripts/make-thumbs.mjs 在发布时做出来，放在 public/uploads/thumbs/）。
// 网页里写成 srcset：手机拿 800px 的小图，大屏幕、高清屏幕才拿原图。
// 小图不存在（例如在自己电脑上没跑过 make-thumbs）就只用原图，跟以前一样。
import { existsSync } from 'node:fs';
import { imageSize } from './image-size.mjs';

export const THUMB_DIR = 'thumbs';
export const THUMB_WIDTH = 800;

/** "/uploads/blog/a.jpg" → "/uploads/thumbs/blog/a.jpg.webp"（保留原来的副档名，a.jpg 和 a.png 才不会撞名） */
export function thumbPath(src) {
  return `/uploads/${THUMB_DIR}/${String(src).replace(/^\/?uploads\//, '')}.webp`;
}

/**
 * 给 <img> 用的 srcset。src 例如 "/uploads/blog/a.jpg"；toUrl 把路径变成网址（i18n.ts 的 asset）。
 * 没有小图、或读不到原图的宽度，就回传 undefined（<img> 只用 src）。
 */
export async function thumbSrcset(src, toUrl) {
  if (!src || !/^\/?uploads\//.test(src)) return undefined;
  const small = thumbPath(src);
  const { width } = await imageSize(src);
  if (!width || !existsSync(`public${small}`)) return undefined;
  return `${toUrl(small)} ${THUMB_WIDTH}w, ${toUrl(src)} ${width}w`;
}
