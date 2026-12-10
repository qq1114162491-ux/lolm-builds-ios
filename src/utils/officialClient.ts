import type { BootstrapData, Equip, Hero, HeroDetailData, Rune, SummonerSkill } from '../types/lolm';

const OFFICIAL_URLS = {
  heroList: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/heroList/hero_list.js',
  equip: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js',
  rune: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/rune/rune.js',
  skill: 'https://game.gtimg.cn/images/lgamem/act/lrlib/js/skill/skill.js',
  rankList: 'https://mlol.qt.qq.com/go/lgame_battle_info/hero_rank_list_v2',
  heroDetail: (id: string) => `https://game.gtimg.cn/images/lgamem/act/lrlib/js/hero/${id}.js`,
};

function isNativeCapacitor(): boolean {
  if (typeof window === 'undefined') return false;
  const proto = window.location.protocol;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return proto === 'capacitor:' || proto === 'file:' || Boolean(cap?.isNativePlatform?.());
}

function normalizeUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url.replace(/^http:\/\//, 'https://');
}

async function fetchDirectOfficialBootstrap(): Promise<BootstrapData> {
  // In Capacitor iOS with CapacitorHttp enabled, global fetch is transparently bridged to native NSURLSession (zero CORS!)
  const [heroRes, equipRes, runeRes, skillRes, rankRes] = await Promise.all([
    fetch(OFFICIAL_URLS.heroList).then((r) => r.json()),
    fetch(OFFICIAL_URLS.equip).then((r) => r.json()),
    fetch(OFFICIAL_URLS.rune).then((r) => r.json()),
    fetch(OFFICIAL_URLS.skill).then((r) => r.json()),
    fetch(OFFICIAL_URLS.rankList).then((r) => r.json()),
  ]);

  const heroes: Hero[] = Object.values(heroRes.heroList || {}).map((h: any) => ({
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

  const equips: Equip[] = (equipRes.equipList || []).map((e: any) => ({
    ...e,
    equipId: String(e.equipId),
    iconPath: normalizeUrl(e.iconPath),
    from: Array.isArray(e.from) ? e.from.map(String) : [],
    into:
      typeof e.into === 'string' && e.into
        ? e.into.split(',').filter(Boolean)
        : Array.isArray(e.into)
          ? e.into.map(String)
          : [],
    price: Number(e.price || 0),
    description: Array.isArray(e.description) ? e.description : [String(e.description || '')],
  }));

  const intoMap = new Map<string, Set<string>>();
  for (const eq of equips) {
    for (const parentId of eq.from) {
      if (!intoMap.has(parentId)) intoMap.set(parentId, new Set());
      intoMap.get(parentId)!.add(eq.equipId);
    }
  }
  for (const eq of equips) {
    if (eq.into.length === 0 && intoMap.has(eq.equipId)) {
      eq.into = [...intoMap.get(eq.equipId)!];
    }
  }

  const runes: Rune[] = (runeRes.runeList || []).map((r: any) => ({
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

  const skills: SummonerSkill[] = (skillRes.skillList || []).map((s: any) => ({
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

  return {
    meta: {
      version: heroRes.version || equipRes.version || '7.3',
      fileTime: heroRes.fileTime || '',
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
}

export async function loadBootstrapPayload(refresh = false): Promise<BootstrapData> {
  // 1. Native iOS Capacitor app: direct official fetch (via native NSURLSession) -> offline seed fallback
  if (isNativeCapacitor()) {
    try {
      return await fetchDirectOfficialBootstrap();
    } catch {
      const seedRes = await fetch('/seed-bootstrap.json');
      if (seedRes.ok) {
        const seed: BootstrapData = await seedRes.json();
        return {
          ...seed,
          meta: { ...seed.meta, source: 'cache', warning: '当前离线，已载入内置 Patch 7.3 快照数据' },
        };
      }
      throw new Error('离线且无法读取内置快照');
    }
  }

  // 2. Web / PWA / Electron Desktop: use local Node proxy API, with offline seed fallback
  try {
    const res = await fetch(`/api/bootstrap${refresh ? '?refresh=1' : ''}`);
    if (res.ok) return await res.json();
  } catch {
    // fallback below
  }

  const seedRes = await fetch('/seed-bootstrap.json');
  if (seedRes.ok) {
    const seed: BootstrapData = await seedRes.json();
    return {
      ...seed,
      meta: { ...seed.meta, source: 'cache', warning: '未连接到后端代理，已启用内置 Patch 7.3 离线快照' },
    };
  }
  throw new Error('加载官方数据失败');
}

export async function loadHeroDetailPayload(heroId: string): Promise<HeroDetailData | null> {
  const cleanId = String(heroId).replace(/[^0-9]/g, '');
  if (!cleanId) return null;

  if (!isNativeCapacitor()) {
    try {
      const res = await fetch(`/api/hero/${cleanId}`);
      if (res.ok) return await res.json();
    } catch {
      // fall through
    }
  }

  try {
    const detailRes = await fetch(OFFICIAL_URLS.heroDetail(cleanId)).then((r) => r.json());
    const hero = detailRes.hero || {};
    const scale = (v: any, div: number, fb: number) => {
      const n = Number(v);
      if (!Number.isFinite(n) || n <= 0) return fb;
      return n > 2000 ? n / div : n;
    };
    const rawAs = Number(hero.attackspeed || 0);
    const baseAs = rawAs > 10 ? 0.625 * (1 + rawAs / 10000) : rawAs || 0.65;
    const rawAsLvl = Number(hero.attackspeedperlevel || 0);
    const asPerLevel = rawAsLvl > 20 ? rawAsLvl / 40 : rawAsLvl || 2.2;

    return {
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
      spells: (detailRes.spells || []).map((sp: any) => ({
        spellId: String(sp.spellId || ''),
        spellKey: sp.spellKey || '',
        name: sp.name || '',
        description: sp.description || '',
        detail: Array.isArray(sp.detail) ? sp.detail : [],
        abilityIconPath: normalizeUrl(sp.abilityIconPath),
        cdtime: sp.cdtime || '0',
        costtype: sp.costtype || '',
        costvalue: sp.costvalue || '0',
      })),
      rankHistory: {},
    };
  } catch {
    return null;
  }
}
