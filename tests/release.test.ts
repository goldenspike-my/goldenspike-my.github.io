// 排程发布的时间怎么读（src/lib/release.ts）。跑法：npm test
import { describe, expect, it } from 'vitest';
import { isReleased, parseRelease, startOfReleaseDay } from '../src/lib/release';

const iso = (v?: string | Date | null) => parseRelease(v)?.toISOString();

describe('parseRelease', () => {
  it('reads a date as 8 pm Malaysia time', () => {
    expect(iso('2026-11-01')).toBe('2026-11-01T12:00:00.000Z');
  });
  it('reads date + time as Malaysia time', () => {
    expect(iso('2026-11-01 20:00')).toBe('2026-11-01T12:00:00.000Z');
    expect(iso('2026-11-01 8:05')).toBe('2026-11-01T00:05:00.000Z');
    expect(iso('2026-11-17T21:30')).toBe('2026-11-17T13:30:00.000Z');
  });
  it('reads seconds as Malaysia time too, not as the build machine\'s time', () => {
    expect(iso('2026-11-01T20:00:30')).toBe('2026-11-01T12:00:30.000Z');
  });
  it('keeps a time that carries its own time zone', () => {
    expect(iso('2026-11-01T20:00:00Z')).toBe('2026-11-01T20:00:00.000Z');
    expect(iso('2026-11-01T20:00:00+09:00')).toBe('2026-11-01T11:00:00.000Z');
  });
  it('turns a date-only Date (UTC midnight) into 8 pm Malaysia time', () => {
    expect(iso(new Date('2026-11-01'))).toBe('2026-11-01T12:00:00.000Z');
  });
  it('returns undefined for anything it cannot read', () => {
    for (const bad of ['2026/11/01 20:00', '8pm tomorrow', 'Nov 1 2026', '2026-13-40', '2026-11-01 25:00', '']) {
      expect(parseRelease(bad), bad).toBeUndefined();
    }
    expect(parseRelease(undefined)).toBeUndefined();
    expect(parseRelease(null)).toBeUndefined();
  });
});

describe('startOfReleaseDay', () => {
  it('gives midnight Malaysia time of the same Malaysian day', () => {
    expect(startOfReleaseDay(new Date('2026-11-01T12:00:00Z')).toISOString()).toBe('2026-10-31T16:00:00.000Z');
    // 马来西亚时间 11 月 2 日凌晨 1 点 → 11 月 2 日 0 点
    expect(startOfReleaseDay(new Date('2026-11-01T17:00:00Z')).toISOString()).toBe('2026-11-01T16:00:00.000Z');
  });
});

describe('isReleased', () => {
  it('shows old content and hides content scheduled far ahead', () => {
    expect(isReleased({ date: new Date('2020-01-01') })).toBe(true);
    expect(isReleased({ publishAt: '2999-01-01 20:00', date: new Date('2020-01-01') })).toBe(false);
  });
  it('shows content with no date at all', () => {
    expect(isReleased({})).toBe(true);
  });
});
