// 网站的导航结构：顶部选单、手机选单和页尾都读这一份，改一处就全部跟着变。
import type { Key } from '../lib/i18n';

export interface NavLink { id: string; key: Key; path: string }
export interface NavGroup { key: Key; links: NavLink[] }

// 标本页还没有内容时，先不放进导航（页面本身还在，网址照样能开）
const hasSpecimens = Object.keys(import.meta.glob('../content/specimens/**/*.md')).length > 0;

const videos: NavLink = { id: 'videos', key: 'videos', path: '/videos' };
const blog: NavLink = { id: 'blog', key: 'blog', path: '/blog' };
const quiz: NavLink = { id: 'quiz', key: 'quiz', path: '/quiz' };
const spikes: NavLink = { id: 'golden-spikes', key: 'spikes', path: '/golden-spikes' };
const live: NavLink = { id: 'monitor', key: 'navLiveQuakes', path: '/monitor' };
const malaysia: NavLink = { id: 'malaysia-quakes', key: 'navMyQuakes', path: '/malaysia-quakes' };
const gallery: NavLink = { id: 'gallery', key: 'gallery', path: '/gallery' };
const about: NavLink = { id: 'about', key: 'about', path: '/about' };

/** 「地震」底下的两页 */
export const quakeLinks: NavLink[] = [live, malaysia];

/** 三组：看和读／地图和地震／频道（手机选单和页尾用） */
export const navGroups: NavGroup[] = [
  { key: 'navWatchRead', links: [videos, blog, quiz] },
  { key: 'navExplore', links: [spikes, live, malaysia, ...(hasSpecimens ? [gallery] : [])] },
  { key: 'navChannel', links: [about] },
];

/** 电脑版顶部那一排，「地震」另外做成下拉 */
export const topLinks = { before: [videos, blog, quiz, spikes], after: [...(hasSpecimens ? [gallery] : []), about] };

/** 手机版标题下面那一排（可以左右滑） */
export const stripLinks: NavLink[] = [videos, blog, quiz, malaysia, live, spikes, about];

/** 目前在哪一页：取网址的第一段（/en/blog/xxx → blog；首页 → home） */
export function currentSection(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  let p = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  p = p.replace(/^\/en(?=\/|$)/, '');
  return p.split('/').filter(Boolean)[0] ?? 'home';
}
