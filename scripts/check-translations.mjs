// 自动翻译之后、存进仓库之前的检查（.github/workflows/translate.yml 会跑）：
// 1. Claude 只能新增清单（PAIRS）上的翻译文件，别的文件一个都不能动；
// 2. 每一份翻译都要是草稿（draft: true），语言也要对；测验要是读得懂的 JSON。
// 有问题就停（exit 1），什么都不会存进 main。
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// PAIRS 每行："原文件 -> 翻译文件 (zh → en)"（scripts/find-missing-twins.mjs 输出的）
const targets = new Map();
for (const line of (process.env.PAIRS || '').split('\n')) {
  const m = line.match(/^.+ -> (.+) \((zh|en) → (zh|en)\)$/);
  if (m) targets.set(m[1], m[3]);
}

const changed = execFileSync('git', ['-c', 'core.quotePath=false', 'status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8' })
  .split('\n').filter(Boolean).map((l) => l.slice(3));

const problems = [];
for (const path of changed) {
  const lang = targets.get(path);
  if (!lang) { problems.push(`${path}: not one of the files Claude was asked to write`); continue; }
  const text = readFileSync(path, 'utf8');
  if (path.endsWith('.json')) {
    let d;
    try { d = JSON.parse(text); } catch (err) { problems.push(`${path}: not valid JSON (${err.message})`); continue; }
    if (d.draft !== true) problems.push(`${path}: "draft" is not true`);
    if (d.lang !== lang) problems.push(`${path}: "lang" should be "${lang}"`);
  } else {
    const fm = (text.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1];
    if (fm === undefined) { problems.push(`${path}: no frontmatter block`); continue; }
    const get = (k) => ((fm.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm')) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
    if (get('draft') !== 'true') problems.push(`${path}: draft is not true`);
    if (get('lang') !== lang) problems.push(`${path}: lang should be ${lang}`);
  }
}

if (problems.length) {
  for (const p of problems) console.log(`::error::${p}`);
  process.exit(1);
}
console.log(`[check-translations] ${changed.length} file(s) OK.`);
