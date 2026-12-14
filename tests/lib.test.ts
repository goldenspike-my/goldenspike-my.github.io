// 中英文配对、连结和 HTML 的小工具，还有 miniSEED 解码。跑法：npm test
import { describe, expect, it } from 'vitest';
import { findTwin, slugOf, twinId, withUntranslated } from '../src/lib/twins';
import { escapeHtml, safeUrl } from '../src/lib/quakes';
import { jsonForScript } from '../src/lib/json';
import { decodeMiniseed } from '../src/lib/seismogram';

describe('twins', () => {
  it('builds ids from the slug field, or the file name when there is none', () => {
    expect(twinId({ entry: '2025-08-26-x-en.md', data: { slug: 'What is a Golden Spike!', lang: 'en' } })).toBe('what-is-a-golden-spike@en');
    expect(twinId({ entry: 'posts/rock-cycle.md', data: { lang: 'zh' } })).toBe('rock-cycle');
    expect(twinId({ entry: '岩石循环.json', data: {} })).toBe('岩石循环');
  });
  it('pairs the two languages of one slug', () => {
    const zh = { id: 'rock-cycle', data: { lang: 'zh' as const } };
    const en = { id: 'rock-cycle@en', data: { lang: 'en' as const } };
    const alone = { id: 'mulu', data: { lang: 'zh' as const } };
    expect(slugOf(en)).toBe('rock-cycle');
    expect(findTwin(zh, [zh, en, alone])).toBe(en);
    expect(findTwin(alone, [zh, en, alone])).toBeUndefined();
    // 英文列表：英文的全部 + 还没翻译的中文
    expect(withUntranslated([zh, en, alone], 'en')).toEqual({ items: [en, alone], fallback: true });
    expect(withUntranslated([zh, en], 'en')).toEqual({ items: [en], fallback: false });
  });
});

describe('safe output', () => {
  it('keeps https links and replaces everything else', () => {
    expect(safeUrl('https://earthquake.usgs.gov/earthquakes/eventpage/us1')).toBe('https://earthquake.usgs.gov/earthquakes/eventpage/us1');
    for (const bad of ['javascript:alert(1)', 'http://example.com', '', null, undefined, 5]) {
      expect(safeUrl(bad)).toBe('https://earthquake.usgs.gov/');
    }
  });
  it('escapes HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
  it('cannot close a script tag from inside JSON', () => {
    const out = jsonForScript({ q: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ q: '</script><script>alert(1)</script>' });
  });
});

describe('decodeMiniseed', () => {
  // 自己拼一笔 512 字节的 miniSEED 记录（Steim1）：4 个样本 100, 103, 101, 106，每秒 20 个
  function record(blocketteNext = 0) {
    const buf = new ArrayBuffer(512);
    const b = new DataView(buf);
    b.setUint16(20, 2026); b.setUint16(22, 10);            // 2026 年第 10 天
    b.setUint8(24, 1); b.setUint8(25, 2); b.setUint8(26, 3); b.setUint16(28, 5000);   // 01:02:03.5
    b.setUint16(30, 4);                                     // 4 个样本
    b.setInt16(32, 20); b.setInt16(34, 1);                  // 20 Hz
    b.setUint16(44, 64); b.setUint16(46, 48);               // 资料从 64 开始；第一个 blockette 在 48
    b.setUint16(48, 1000); b.setUint16(50, blocketteNext);
    b.setUint8(52, 10); b.setUint8(53, 1); b.setUint8(54, 9);   // Steim1，大端，2^9 = 512 字节
    b.setUint32(64, 1 << 24);                               // 第 3 个字：四个 8 位差值
    b.setInt32(68, 100); b.setInt32(72, 106);               // 第一个、最后一个样本
    b.setInt8(76, 0); b.setInt8(77, 3); b.setInt8(78, -2); b.setInt8(79, 5);
    return buf;
  }
  it('decodes a Steim1 record', () => {
    const ms = decodeMiniseed(record())!;
    expect(ms.rate).toBe(20);
    expect(ms.data).toEqual([100, 103, 101, 106]);
    expect(new Date(ms.start).toISOString()).toBe('2026-01-10T01:02:03.500Z');
  });
  it('does not hang on a blockette chain that points back at itself', () => {
    expect(decodeMiniseed(record(48))!.data).toEqual([100, 103, 101, 106]);
  });
  it('returns null for an empty file', () => {
    expect(decodeMiniseed(new ArrayBuffer(0))).toBeNull();
  });
});
