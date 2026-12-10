import React, { useMemo, useState } from 'react';
import {
  Search,
  Star,
  Flame,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  ChevronRight,
  Crown,
} from 'lucide-react';
import type { BootstrapData, CustomBuildRecord, Equip, Hero, RankEntry } from '../types/lolm';
import { DAN_MAP, POSITION_MAP, tierStyle } from '../utils/format';
import { getHeroBuilds } from '../data/buildEngine';
import { EquipIcon } from './EquipPopover';

interface HeroGridViewProps {
  data: BootstrapData;
  equipMap: Map<string, Equip>;
  favorites: string[];
  onToggleFavorite: (heroId: string) => void;
  customBuilds: CustomBuildRecord[];
  selectedDan: string;
  onSelectDan: (dan: string) => void;
  onSelectHero: (hero: Hero) => void;
  onInspectEquip: (equip: Equip) => void;
}

const LANE_FILTERS = [
  { id: 'all', label: '全部英雄' },
  { id: '2', label: '上单' },
  { id: '5', label: '打野' },
  { id: '1', label: '中路' },
  { id: '3', label: '下路' },
  { id: '4', label: '辅助' },
  { id: 'fav', label: '我的收藏' },
];

const ROLE_FILTERS = ['全部', '战士', '法师', '刺客', '射手', '坦克', '辅助'];

type SortMode = 'strength' | 'winrate' | 'pickrate' | 'curated';

export const HeroGridView: React.FC<HeroGridViewProps> = ({
  data,
  equipMap,
  favorites,
  onToggleFavorite,
  customBuilds,
  selectedDan,
  onSelectDan,
  onSelectHero,
  onInspectEquip,
}) => {
  const [query, setQuery] = useState('');
  const [laneFilter, setLaneFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('全部');
  const [sortMode, setSortMode] = useState<SortMode>('strength');

  // Map heroId -> best RankEntry (and per-lane rank entry) for selected dan
  const { heroBestRank, heroLaneRankMap, laneSpotlight } = useMemo(() => {
    const danObj = data.rankData[selectedDan] || data.rankData['1'] || {};
    const best = new Map<string, RankEntry>();
    const perLane = new Map<string, Map<string, RankEntry>>();
    const spotlight: { pos: string; hero: Hero; rank: RankEntry }[] = [];
    const heroMap = new Map(data.heroes.map((h) => [h.heroId, h]));

    for (const pos of ['2', '5', '1', '3', '4']) {
      const list = danObj[pos] || [];
      // Pick highest strength (lowest strength number) hero for spotlight
      const sortedByStrength = [...list].sort((a, b) => Number(a.strength) - Number(b.strength));
      if (sortedByStrength[0]) {
        const h = heroMap.get(sortedByStrength[0].hero_id);
        if (h) spotlight.push({ pos, hero: h, rank: sortedByStrength[0] });
      }

      for (const entry of list) {
        if (!perLane.has(entry.hero_id)) perLane.set(entry.hero_id, new Map());
        perLane.get(entry.hero_id)!.set(pos, entry);

        const prev = best.get(entry.hero_id);
        if (
          !prev ||
          Number(entry.strength_level) < Number(prev.strength_level) ||
          (Number(entry.strength_level) === Number(prev.strength_level) &&
            Number(entry.appear_rate) > Number(prev.appear_rate))
        ) {
          best.set(entry.hero_id, entry);
        }
      }
    }

    return { heroBestRank: best, heroLaneRankMap: perLane, laneSpotlight: spotlight };
  }, [data, selectedDan]);

  const enrichedHeroes = useMemo(() => {
    return data.heroes.map((hero) => {
      const rankForLane =
        laneFilter !== 'all' && laneFilter !== 'fav'
          ? heroLaneRankMap.get(hero.heroId)?.get(laneFilter)
          : undefined;
      const rank = rankForLane || heroBestRank.get(hero.heroId);
      const plans = getHeroBuilds(hero, equipMap, rank, customBuilds);
      const primaryPlan = plans[0];
      return { hero, rank, primaryPlan, plansCount: plans.length };
    });
  }, [data.heroes, equipMap, heroBestRank, heroLaneRankMap, laneFilter, customBuilds]);

  const filteredHeroes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const favSet = new Set(favorites);

    const list = enrichedHeroes.filter(({ hero, rank }) => {
      if (laneFilter === 'fav') {
        if (!favSet.has(hero.heroId)) return false;
      } else if (laneFilter !== 'all') {
        const hasLaneRank = heroLaneRankMap.get(hero.heroId)?.has(laneFilter);
        const laneKw = POSITION_MAP[laneFilter]?.laneKeyword || '';
        const matchesOfficialLane = laneKw && hero.lane.includes(laneKw);
        if (!hasLaneRank && !matchesOfficialLane) return false;
      }

      if (roleFilter !== '全部' && !hero.roles.includes(roleFilter)) return false;

      if (q) {
        const hay = `${hero.name} ${hero.title} ${hero.alias} ${hero.searchkey} ${hero.lane} ${hero.roles.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      // Favorited boost only when viewing all without explicit winrate sort
      if (sortMode === 'curated') {
        const ac = a.primaryPlan?.isCurated ? 1 : 0;
        const bc = b.primaryPlan?.isCurated ? 1 : 0;
        if (ac !== bc) return bc - ac;
      }
      if (sortMode === 'winrate') {
        return Number(b.rank?.win_rate || 0) - Number(a.rank?.win_rate || 0);
      }
      if (sortMode === 'pickrate') {
        return Number(b.rank?.appear_rate || 0) - Number(a.rank?.appear_rate || 0);
      }
      // strength default: lower strength_level first, then lower strength rank, then curated
      const al = a.rank ? Number(a.rank.strength_level) : 99;
      const bl = b.rank ? Number(b.rank.strength_level) : 99;
      if (al !== bl) return al - bl;
      const as = a.rank ? Number(a.rank.strength) : 999;
      const bs = b.rank ? Number(b.rank.strength) : 999;
      if (as !== bs) return as - bs;
      return (b.primaryPlan?.isCurated ? 1 : 0) - (a.primaryPlan?.isCurated ? 1 : 0);
    });

    return list;
  }, [enrichedHeroes, laneFilter, roleFilter, query, sortMode, favorites, heroLaneRankMap]);

  return (
    <div className="space-y-6 pb-20 md:pb-10">
      {/* Top Meta Spotlight Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#C89B3C]/30 bg-gradient-to-br from-[#122036] via-[#0B1424] to-[#080E18] p-4 sm:p-6">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C89B3C]/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-56 w-56 rounded-full bg-[#0AC8B9]/10 blur-3xl" />

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C89B3C]/40 bg-[#C89B3C]/12 px-3 py-1 text-xs font-semibold text-[#F4D58B]">
              <Flame className="h-3.5 w-3.5 text-[#F5A623]" />
              <span>Patch {data.meta.version} 五路版本答案 · 国服实时同步 ({data.meta.rankDate || '最新'})</span>
            </div>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#FCF4E3]">
              一键查询全 {data.heroes.length} 位英雄最新出装、3级进化靴与符文搭配
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              直连官方 7.3 装备库（含心之钢体系、黯炎火炬、育恩塔尔荒野箭与主动独立大件）与每日国服分段梯度
            </p>
          </div>

          {/* Dan Selector */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-800/90 bg-[#080E18]/85 p-1.5 self-start lg:self-center shrink-0 overflow-x-auto max-w-full">
            <span className="px-2 text-[11px] font-medium text-slate-500 whitespace-nowrap">分段</span>
            {Object.entries(DAN_MAP).map(([danId, label]) => (
              <button
                key={danId}
                type="button"
                onClick={() => onSelectDan(danId)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  selectedDan === danId
                    ? 'bg-[#C89B3C]/22 text-[#FCE3A6] border border-[#C89B3C]/50'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Five-lane T0/T1 Spotlight Cards */}
        {laneSpotlight.length > 0 && (
          <div className="relative mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {laneSpotlight.map(({ pos, hero, rank }) => {
              const tier = tierStyle(rank.strength_level);
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => onSelectHero(hero)}
                  className="group flex items-center gap-3 rounded-xl border border-[#C89B3C]/22 bg-[#0A1322]/85 p-2.5 text-left hover:border-[#C89B3C]/65 hover:bg-[#111E33] transition-all cursor-pointer"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#C89B3C]/45">
                    <img
                      src={hero.avatar}
                      alt={hero.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span
                      className={`absolute bottom-0 right-0 rounded-tl-md border-t border-l px-1 py-0 text-[9px] leading-tight ${tier.cls}`}
                    >
                      {tier.label}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[10px] font-semibold text-[#0AC8B9]">
                      <Crown className="h-3 w-3 text-[#F0C869]" />
                      <span>{POSITION_MAP[pos]?.label}榜首</span>
                    </div>
                    <div className="truncate text-sm font-bold text-[#FBF2DE] group-hover:text-[#F5D37E]">
                      {hero.name}
                    </div>
                    <div className="font-num text-[11px] text-slate-400">
                      胜率 <span className="font-bold text-emerald-400">{rank.win_rate_percent}%</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter & Search Bar */}
      <section className="sticky top-16 z-30 rounded-2xl border border-[#C89B3C]/20 bg-[#0A111E]/92 p-3.5 backdrop-blur-xl shadow-lg">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Lane Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            {LANE_FILTERS.map((lane) => {
              const active = laneFilter === lane.id;
              return (
                <button
                  key={lane.id}
                  type="button"
                  onClick={() => setLaneFilter(lane.id)}
                  className={`shrink-0 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#C89B3C]/28 to-[#C89B3C]/12 text-[#FCE7B2] border border-[#C89B3C]/55'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {lane.id === 'fav' && (
                    <Star className={`h-3.5 w-3.5 ${active ? 'fill-[#F5C76B] text-[#F5C76B]' : ''}`} />
                  )}
                  <span>{lane.label}</span>
                  {lane.id === 'fav' && favorites.length > 0 && (
                    <span className="font-num text-[11px] text-[#F5C76B]">({favorites.length})</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜英雄名 / 称号 / 拼音（如 诺手, yasuo）"
                className="w-full rounded-xl border border-slate-700/80 bg-[#070B12] py-2 pl-9 pr-3 text-sm text-[#F0E6D2] placeholder-slate-500 focus:border-[#C89B3C] focus:outline-none focus:ring-1 focus:ring-[#C89B3C]/40"
              />
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#070B12] px-2.5 py-1.5 text-xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C89B3C]" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="bg-transparent text-[#E9DFCA] focus:outline-none cursor-pointer"
              >
                <option value="strength" className="bg-[#0B1320]">按国服梯度排序</option>
                <option value="winrate" className="bg-[#0B1320]">按最高胜率排序</option>
                <option value="pickrate" className="bg-[#0B1320]">按最高登场率排序</option>
                <option value="curated" className="bg-[#0B1320]">精选深度攻略优先</option>
              </select>
            </div>
          </div>
        </div>

        {/* Role secondary chips */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500 mr-1">职业定位：</span>
            {ROLE_FILTERS.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  roleFilter === role
                    ? 'bg-[#0AC8B9]/20 text-[#66F2E5] border border-[#0AC8B9]/45'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-400">
            共匹配 <span className="font-num font-bold text-[#F2CA6E]">{filteredHeroes.length}</span> 位英雄
          </div>
        </div>
      </section>

      {/* Hero Cards Grid */}
      {filteredHeroes.length === 0 ? (
        <div className="hex-card rounded-2xl p-12 text-center">
          <p className="text-base font-semibold text-slate-300">未找到匹配的英雄</p>
          <p className="mt-1 text-sm text-slate-500">请尝试清空搜索关键字或切换分路筛选条件</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredHeroes.map(({ hero, rank, primaryPlan, plansCount }) => {
            const isFav = favorites.includes(hero.heroId);
            const tier = tierStyle(rank?.strength_level);
            const wr = rank ? Number(rank.win_rate_percent) : 0;

            return (
              <div
                key={hero.heroId}
                onClick={() => onSelectHero(hero)}
                className="hex-card hex-card-hover group relative flex flex-col overflow-hidden rounded-2xl cursor-pointer"
              >
                {/* Top visual header with poster tint */}
                <div className="relative h-24 overflow-hidden bg-[#0A1220]">
                  <img
                    src={hero.poster || hero.card || hero.avatar}
                    alt={hero.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover object-top opacity-45 group-hover:scale-105 group-hover:opacity-60 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1524] via-[#0D1524]/55 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute left-3 top-2.5 flex items-center gap-1.5">
                    {rank && (
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 font-num text-xs leading-none ${tier.cls}`}
                      >
                        {tier.label}
                      </span>
                    )}
                    {primaryPlan?.isCustom ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#0AC8B9]/50 bg-[#0AC8B9]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#66F2E5]">
                        自定义
                      </span>
                    ) : primaryPlan?.isCurated ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#C89B3C]/45 bg-[#121D30]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#F4D58B]">
                        <Sparkles className="h-2.5 w-2.5" />
                        精编
                      </span>
                    ) : null}
                    {hero.isWeekFree && (
                      <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        周免
                      </span>
                    )}
                  </div>

                  {/* Favorite button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(hero.heroId);
                    }}
                    className="absolute right-2.5 top-2.5 rounded-lg border border-white/10 bg-black/45 p-1.5 text-slate-300 hover:border-[#C89B3C]/60 hover:text-[#F5C76B] transition-colors cursor-pointer"
                    title={isFav ? '取消收藏' : '收藏英雄'}
                  >
                    <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-[#F5C76B] text-[#F5C76B]' : ''}`} />
                  </button>

                  {/* Avatar + Name */}
                  <div className="absolute bottom-2 left-3 right-3 flex items-end gap-2.5">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-[#C89B3C]/65 bg-[#080E18] shadow-lg">
                      <img
                        src={hero.avatar}
                        alt={hero.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 pb-0.5">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-base font-bold text-[#FCF4E3] group-hover:text-[#F5D37E] transition-colors">
                          {hero.name}
                        </h3>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {primaryPlan?.lane}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-slate-400">{hero.title}</p>
                    </div>
                  </div>
                </div>

                {/* Body: Stats + Core 3 + Boot preview */}
                <div className="flex flex-1 flex-col justify-between p-3.5 pt-2.5">
                  {/* Stats row */}
                  <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#080E18]/80 px-2.5 py-1.5 text-[11px]">
                    {rank ? (
                      <>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3 text-slate-500" />
                          <span className="text-slate-400">胜率</span>
                          <span
                            className={`font-num text-xs font-bold ${
                              wr >= 52
                                ? 'text-emerald-400'
                                : wr >= 50
                                  ? 'text-sky-300'
                                  : 'text-slate-300'
                            }`}
                          >
                            {rank.win_rate_percent}%
                          </span>
                        </div>
                        <div className="text-slate-400">
                          登场 <span className="font-num font-semibold text-slate-200">{rank.appear_rate_percent}%</span>
                        </div>
                        <div className="text-slate-400">
                          Ban <span className="font-num font-semibold text-rose-300">{rank.forbid_rate_percent}%</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-slate-500 w-full text-center">
                        定位：{hero.roles.join(' / ')}
                      </div>
                    )}
                  </div>

                  {/* Build title + Core items */}
                  {primaryPlan && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="truncate text-xs font-semibold text-[#E8D7B2]">
                          {primaryPlan.title}
                        </span>
                        {plansCount > 1 && (
                          <span className="shrink-0 text-[10px] text-[#0AC8B9]">
                            {plansCount} 套方案
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          {primaryPlan.coreItems.slice(0, 3).map((id) => (
                            <EquipIcon
                              key={id}
                              equip={equipMap.get(id)}
                              size="sm"
                              onInspect={onInspectEquip}
                            />
                          ))}
                          <span className="text-slate-600 text-xs">+</span>
                          <EquipIcon
                            equip={equipMap.get(primaryPlan.bootUpgrade) || equipMap.get(primaryPlan.bootMid)}
                            size="sm"
                            badgeText="3级靴"
                            onInspect={onInspectEquip}
                          />
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-500 group-hover:translate-x-0.5 group-hover:text-[#F0C869] transition-all" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
