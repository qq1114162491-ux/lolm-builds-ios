import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let cacheDir = process.env.LOLM_CACHE_DIR || path.join(__dirname, '.cache');
const SEED_BOOTSTRAP_PATH = path.join(__dirname, 'seed-bootstrap.json');

export function setCacheDir(dir) {
  if (dir) cacheDir = dir;
}

const OFFICIAL_URLS = {
  heroList: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/heroList/hero_list.js',
  equip: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js',
  rune: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/rune/rune.js',
  skill: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/skill/skill.js',
  rankList: 'https://mlol.qt.qq.com/go/lgame_battle_info/hero_rank_list_v2',
  heroDetail: (id) => `https://game.gtimg.cn/images/lgamem/act/lrlib/js/hero/${id}.js`,
  heroRank: (id) => `https://mlol.qt.qq.com/go/lgame_battle_info/hero_rank_data_v2?hero_id=${id}`,
};

const TTL_MS = 1000 * 60 * 30; // 30 minutes in-memory cache
const memoryCache = {
  bootstrap: null,
  bootstrapAt: 0,
  heroes: new Map(),
};

async function ensureCacheDir() {
  await fs.mkdir(cacheDir, { recursive: true });
}

async function fetchJson(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'application/json, text/plain, */*',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function readDiskCache(fileName) {
  try {
    const raw = await fs.readFile(path.join(cacheDir, fileName), 'utf8');
    return JSON.parse(raw);
  } catch {
    if (fileName === 'bootstrap.json') {
      try {
        const seedRaw = await fs.readFile(SEED_BOOTSTRAP_PATH, 'utf8');
        return JSON.parse(seedRaw);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function writeDiskCache(fileName, data) {
  try {
    await ensureCacheDir();
    await fs.writeFile(path.join(cacheDir, fileName), JSON.stringify(data), 'utf8');
  } catch {
    // non-fatal
  }
}

function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url.replace(/^http:\/\//, 'https://');
}

export async function getBootstrapData(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && memoryCache.bootstrap && now - memoryCache.bootstrapAt < TTL_MS) {
    return memoryCache.bootstrap;
  }

  try {
    const [heroRes, equipRes, runeRes, skillRes, rankRes] = await Promise.all([
      fetchJson(OFFICIAL_URLS.heroList),
      fetchJson(OFFICIAL_URLS.equip),
      fetchJson(OFFICIAL_URLS.rune),
      fetchJson(OFFICIAL_URLS.skill),
      fetchJson(OFFICIAL_URLS.rankList),
    ]);

    const heroes = Object.values(heroRes.heroList || {}).map((h) => ({
      heroId: String(h.heroId),
      name: h.name || '',
      title: h.title || '',
      alias: h.alias || '',
      roles: Array.isArray(h.roles) ? h.roles : [],
      lane: h.lane || '',
      intro: h.intro || '',
      avatar: normalizeUrl(h.avatar),
      card: normalizeUrl(h.card),
      poster: normalizeUrl(h.poster),
      searchkey: h.searchkey || '',
      isWeekFree: String(h.isWeekFree || '0') === '1',
      difficultyL: Number(h.difficultyL || 1),
      damage: Number(h.damage || 2),
      surviveL: Number(h.surviveL || 1),
      assistL: Number(h.assistL || 1),
    }));

    const equips = (equipRes.equipList || []).map((e) => ({
      ...e,
      equipId: String(e.equipId),
      iconPath: normalizeUrl(e.iconPath),
      from: Array.isArray(e.from) ? e.from.map(String) : [],
      into: typeof e.into === 'string' && e.into ? e.into.split(',').filter(Boolean) : Array.isArray(e.into) ? e.into.map(String) : [],
      price: Number(e.price || 0),
      description: Array.isArray(e.description) ? e.description : [String(e.description || '')],
    }));

    // Build reverse `into` graph if official `into` field is empty
    const intoMap = new Map();
    for (const eq of equips) {
      for (const parentId of eq.from) {
        if (!intoMap.has(parentId)) intoMap.set(parentId, new Set());
        intoMap.get(parentId).add(eq.equipId);
      }
    }
    for (const eq of equips) {
      if (eq.into.length === 0 && intoMap.has(eq.equipId)) {
        eq.into = [...intoMap.get(eq.equipId)];
      }
    }

    const runes = (runeRes.runeList || []).map((r) => ({
      runeId: String(r.runeId),
      name: r.name || '',
      description: r.description || '',
      detailInfo: r.detailInfo || '',
      attrName: r.attrName || '',
      type: r.type || '',
      iconPath: normalizeUrl(r.iconPath),
      sortOrder: Number(r.sortOrder || 0),
      primarySlotIndex: Number(r.primarySlotIndex ?? -1),
      primarySlotSortOrder: Number(r.primarySlotSortOrder || 0),
    }));

    const skills = (skillRes.skillList || []).map((s) => ({
      skillId: String(s.skillId),
      name: s.name || '',
      iconPath: normalizeUrl(s.iconPath),
      funcDesc: s.funcDesc || '',
      cd: s.cd || '',
      mode: s.mode || '',
    }));

    const rankData = rankRes?.data || {};
    let rankDate = '';
    const samplePos = rankData?.['1']?.['2']?.[0] || rankData?.['1']?.['1']?.[0];
    if (samplePos?.dtstatdate && samplePos.dtstatdate.length === 8) {
      rankDate = `${samplePos.dtstatdate.slice(0, 4)}-${samplePos.dtstatdate.slice(4, 6)}-${samplePos.dtstatdate.slice(6, 8)}`;
    }

    const payload = {
      meta: {
        version: heroRes.version || equipRes.version || '7.3',
        fileTime: heroRes.fileTime || equipRes.fileTime || '',
        rankDate,
        syncedAt: new Date().toISOString(),
        source: 'live',
      },
      heroes,
      equips,
      runes,
      skills,
      rankData,
    };

    memoryCache.bootstrap = payload;
    memoryCache.bootstrapAt = now;
    await writeDiskCache('bootstrap.json', payload);
    return payload;
  } catch (err) {
    const cached = memoryCache.bootstrap || (await readDiskCache('bootstrap.json'));
    if (cached) {
      return {
        ...cached,
        meta: {
          ...cached.meta,
          source: 'cache',
          warning: `无法连接官方源，已使用本地缓存：${err.message}`,
        },
      };
    }
    throw err;
  }
}

export async function getHeroDetail(heroId, forceRefresh = false) {
  const cleanId = String(heroId).replace(/[^0-9]/g, '');
  if (!cleanId) throw new Error('Invalid heroId');

  const now = Date.now();
  const cachedMem = memoryCache.heroes.get(cleanId);
  if (!forceRefresh && cachedMem && now - cachedMem.at < TTL_MS) {
    return cachedMem.data;
  }

  try {
    const [detailRes, rankRes] = await Promise.all([
      fetchJson(OFFICIAL_URLS.heroDetail(cleanId)),
      fetchJson(OFFICIAL_URLS.heroRank(cleanId)).catch(() => ({ data: {} })),
    ]);

    const hero = detailRes.hero || {};
    const spells = (detailRes.spells || []).map((sp) => ({
      spellId: String(sp.spellId || ''),
      spellKey: sp.spellKey || '',
      name: sp.name || '',
      description: sp.description || '',
      detail: Array.isArray(sp.detail) ? sp.detail : [],
      abilityIconPath: normalizeUrl(sp.abilityIconPath),
      cdtime: sp.cdtime || '0',
      costtype: sp.costtype || '',
      costvalue: sp.costvalue || '0',
    }));

    const scale = (v, div, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n) || n <= 0) return fallback;
      return n > 2000 ? n / div : n;
    };

    const rawAs = Number(hero.attackspeed || 0);
    const baseAs = rawAs > 10 ? 0.625 * (1 + rawAs / 10000) : rawAs || 0.65;
    const rawAsLvl = Number(hero.attackspeedperlevel || 0);
    const asPerLevel = rawAsLvl > 20 ? rawAsLvl / 40 : rawAsLvl || 2.2;

    const data = {
      heroId: cleanId,
      version: detailRes.version || '7.3',
      fileTime: detailRes.fileTime || '',
      stats: {
        hp: scale(hero.hp, 10000, 600),
        hpperlevel: scale(hero.hpperlevel, 10000, 100),
        mp: scale(hero.mp, 10000, 350),
        mpperlevel: scale(hero.mpperlevel, 10000, 40),
        attack: scale(hero.attack, 10000, 60),
        attackperlevel: scale(hero.attackperlevel, 10000, 3.5),
        armor: scale(hero.armor, 10000, 35),
        armorperlevel: scale(hero.armorperlevel, 10000, 4.2),
        spellblock: scale(hero.spellblock, 10000, 32),
        spellblockperlevel: scale(hero.spellblockperlevel, 10000, 1.5),
        movespeed: scale(hero.movespeed, 100, 345),
        attackspeed: Number(baseAs.toFixed(3)),
        attackspeedperlevel: Number(asPerLevel.toFixed(2)),
        durability: Number(hero.durability || 1),
        mobility: Number(hero.mobility || 1),
        damage: Number(hero.damage || 2),
        difficultyL: Number(hero.difficultyL || 1),
      },
      spells,
      rankHistory: rankRes?.data || {},
    };

    memoryCache.heroes.set(cleanId, { at: now, data });
    await writeDiskCache(`hero_${cleanId}.json`, data);
    return data;
  } catch (err) {
    const cachedDisk = await readDiskCache(`hero_${cleanId}.json`);
    if (cachedDisk) return cachedDisk;
    throw err;
  }
}

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const [name, addrs] of Object.entries(nets)) {
    if (!addrs) continue;
    for (const addr of addrs) {
      if (addr.family === 'IPv4' && !addr.internal) {
        ips.push({ name, address: addr.address });
      }
    }
  }
  // Prefer typical Wi-Fi / LAN 192.168.x.x or 10.x.x.x
  ips.sort((a, b) => {
    const score = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
    return score(a.address) - score(b.address);
  });
  return ips;
}

export async function handleApiRequest(req, res) {
  const urlObj = new URL(req.url, 'http://localhost');
  const pathname = urlObj.pathname;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    if (pathname === '/api/lan-info') {
      const hostHeader = req.headers.host || 'localhost:5173';
      const port = hostHeader.includes(':') ? hostHeader.split(':')[1] : '80';
      const ips = getLanAddresses();
      const urls = ips.map((item) => ({
        name: item.name,
        ip: item.address,
        url: `http://${item.address}:${port}/`,
      }));
      res.statusCode = 200;
      res.end(JSON.stringify({ port, urls, primaryUrl: urls[0]?.url || `http://${hostHeader}/` }));
      return true;
    }

    if (pathname === '/api/bootstrap') {
      const refresh = urlObj.searchParams.get('refresh') === '1';
      const data = await getBootstrapData(refresh);
      res.statusCode = 200;
      res.end(JSON.stringify(data));
      return true;
    }

    if (pathname === '/api/sync') {
      const data = await getBootstrapData(true);
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, meta: data.meta }));
      return true;
    }

    const heroMatch = pathname.match(/^\/api\/hero\/(\d+)$/);
    if (heroMatch) {
      const refresh = urlObj.searchParams.get('refresh') === '1';
      const data = await getHeroDetail(heroMatch[1], refresh);
      res.statusCode = 200;
      res.end(JSON.stringify(data));
      return true;
    }

    return false;
  } catch (err) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: err?.message || 'Internal Server Error' }));
    return true;
  }
}
