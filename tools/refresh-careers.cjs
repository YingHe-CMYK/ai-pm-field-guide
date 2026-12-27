'use strict';
// Run from the repository root. The browser job produces observations only.
// The publisher never imports browser code, runs npm, or trusts a supplied file path for its output.
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual: equal } = require('node:util');

const DAY = 86_400_000;
const dateCN = () => new Date(Date.now() + DAY / 3).toISOString().slice(0, 10);
const sources = {
  byte: {
    company: '字节跳动',
    position: /^https:\/\/jobs\.bytedance\.com\/experienced\/position\/\d{1,25}\/detail$/,
    list: 'https://jobs.bytedance.com/experienced/position',
    query: 'keywords'
  },
  red: {
    company: '小红书',
    position: /^https:\/\/job\.xiaohongshu\.com\/social\/position\/\d{1,25}$/,
    list: 'https://job.xiaohongshu.com/social/position',
    query: 'positionName'
  }
};
const keys = Object.keys(sources);
function readJson(file) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size > 5 * 1024 * 1024) throw Error('Not a regular, bounded JSON file');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function text(s, max, min = 1) {
  if (typeof s !== 'string' || s.length > max || /[\p{Cc}\p{Cf}<>]|https?:\/\/|www\.|@|1[3-9]\d{9}/iu.test(s)) throw Error('Invalid text');
  const clean = s.trim().replace(/\s+/gu, ' ');
  if (clean.length < min) throw Error('Missing text');
  return clean;
}
function strings(xs, maxCount, size, minCount, minChars) {
  if (!Array.isArray(xs) || xs.length > maxCount) throw Error('Invalid array');
  const arr = [...new Set(xs.map(s => text(s, size, minChars)))];
  if (arr.length < minCount) throw Error('Insufficient information');
  return arr;
}
function canonicalList(src, value) {
  // Keep only the careers page's keyword. Never republish arbitrary links from the artifact.
  try {
    const u = new URL(value);
    const keyword = u.searchParams.get(src.query) || '';
    if (u.origin + u.pathname === src.list && /^[\p{Letter}\d ]{1,35}$/u.test(keyword))
      return src.list + '?' + src.query + '=' + encodeURIComponent(keyword);
  } catch {}
  return src.list;
}
function cleanCard(k, raw, today) {
  const src = sources[k];
  if (!raw || raw.company !== src.company || raw.channel !== '公司官网' ||
      typeof raw.url !== 'string' || !src.position.test(raw.url)) throw Error('Unexpected origin');
  const title = text(raw.title, 120, 2);
  const cities = strings(raw.cities, 20, 24, 1, 1);
  if (cities.some(v => !/^[\p{Letter}· .-]+$/u.test(v)) || text(raw.city, 24) !== cities[0]) throw Error('Invalid cities');
  if (!Number.isInteger(raw.role) || raw.role < 0 || raw.role > 99) throw Error('Unknown course');
  const card = {
    title, company: src.company, city: cities[0], cities, area: '',
    salary: '未披露', exp: '未注明', edu: '未注明', role: raw.role,
    needs: strings(raw.needs, 5, 120, 2, 5),
    tags: strings(raw.tags ?? [], 12, 40, 0, 1),
    url: raw.url, list: canonicalList(src, raw.list), seen: today, channel: '公司官网', sourceRun: k
  };
  if (k === 'byte') {
    card.moreCities = raw.moreCities === true;
    if (typeof raw.ref === 'string' && /^[A-Za-z0-9_-]{1,25}$/.test(raw.ref)) card.ref = raw.ref;
  }
  return card;
}
function owner(j) {
  return keys.find(k => j.sourceRun === k && j.company === sources[k].company &&
    typeof j.url === 'string' && sources[k].position.test(j.url));
}
function merge(old, batch, today = dateCN()) {
  if (!Array.isArray(old) || !old.length || !batch || batch.date !== today) throw Error('Invalid baseline or stale collection');
  const keepOutside = new Set(old.filter(j => !owner(j)).map(j => j.url));
  const updates = new Map();
  for (const k of keys) {
    const existing = old.filter(j => owner(j) === k);
    const latest = existing.reduce((d, j) => j.seen > d ? j.seen : d, '');
    if (latest > today) throw Error('Refusing to move checked dates backwards');
    // Compare with the last successful day's visible set, excluding retained old records.
    const floor = Math.max(10, Math.ceil(existing.filter(j => j.seen === latest).length * 0.45));
    const raw = batch[k];
    const cards = new Map();
    if (Array.isArray(raw) && raw.length <= 600) {
      for (const row of raw) {
        try {
          const j = cleanCard(k, row, today);
          if (!keepOutside.has(j.url) && !cards.has(j.url)) cards.set(j.url, j);
        } catch { /* Drop malformed cards, with a collection-wide safeguard below. */ }
      }
    }
    if (cards.size < floor || cards.size < raw.length * 0.8) {
      console.warn(`::warning::${sources[k].company} 本次仅有 ${cards.size} 条可用记录，整批沿用原数据和日期。`);
      continue;
    }
    updates.set(k, cards);
    console.log(`${sources[k].company} 已核对 ${cards.size} 条职位。`);
  }
  if (!updates.size) throw Error('No usable source. Existing openings will not be replaced.');
  const next = [];
  const sameTitle = s => s.normalize('NFKC').replace(/[【〖]/g, '[').replace(/[】〗]/g, ']').replace(/\s+/g, ' ').trim();
  for (const prev of old) {
    const k = owner(prev);
    const records = updates.get(k);
    if (!records) { next.push(prev); continue; }
    const card = records.get(prev.url);
    if (!card) {
      // A missing result is not evidence of closure. Never advance its last-seen date.
      const age = Date.parse(today) - Date.parse(prev.seen);
      if (!Number.isFinite(age)) throw Error('Invalid prior check date');
      if (age < 7 * DAY) next.push(prev);
      continue;
    }
    records.delete(prev.url);
    if (sameTitle(card.title) !== sameTitle(prev.title)) {
      next.push(card); // Never copy qualifications or verified dates across a renamed job.
      continue;
    }
    const found = { ...prev, city: card.city, cities: card.cities, seen: today };
    if (k === 'byte') found.moreCities = card.moreCities;
    next.push(found);
  }
  for (const cards of updates.values()) next.push(...cards.values());
  return next;
}

async function collect(file) {
  const { chromium } = require('playwright');
  const batch = { date: dateCN() };
  for (const k of keys) {
    let browser;
    try {
      // Each site has a separate, empty browser profile and no access to job credentials via its environment.
      const env = Object.fromEntries(['PATH','HOME','LANG','TMPDIR','XDG_RUNTIME_DIR'].filter(v => process.env[v]).map(v => [v, process.env[v]]));
      const opts = { headless: true, chromiumSandbox: true, env };
      browser = await chromium.launch(opts).catch(() => chromium.launch({ ...opts, channel: 'chrome' }));
      batch[k] = await require('./public-' + k + '.cjs')(browser);
    } catch {
      console.warn(`::warning::${sources[k].company} 官网暂时无法读取。`);
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  }
  if (!keys.some(k => Array.isArray(batch[k]) && batch[k].length >= 10)) throw Error('Both collections failed or were incomplete');
  fs.writeFileSync(file, JSON.stringify(batch), { flag: 'wx' });
}
function publish(file) {
  const target = path.resolve('openings.json');
  const old = readJson(target);
  const batch = readJson(file);
  const updated = merge(old, batch);
  if (equal(old, updated)) return console.log('No changes');
  fs.writeFileSync(target, JSON.stringify(updated, null, 2) + '\n');
}
module.exports = { merge, cleanCard };
if (require.main === module) {
  const [, , mode, input] = process.argv;
  if (!['collect','publish'].includes(mode) || !input) throw Error('Usage: node tools/refresh-careers.cjs collect|publish observations.json');
  Promise.resolve().then(() => mode === 'collect' ? collect(input) : publish(input)).catch(err => {
    console.error(err.message.slice(0, 150));
    process.exitCode = 1;
  });
}
