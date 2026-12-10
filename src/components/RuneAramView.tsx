import React, { useMemo, useState } from 'react';
import {
  Snowflake,
  Sparkles,
  Search,
  Dices,
  RefreshCw,
  Crown,
  BookOpen,
  Swords,
  Check,
  RotateCcw,
  ChevronRight,
  Flame,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';
import type { BootstrapData, Equip, Hero, SummonerSkill } from '../types/lolm';
import {
  ARAM_ARCHETYPE_META,
  ARAM_COMBO_GUIDES,
  ARAM_POTION_IDS,
  ARAM_SPECIAL_SKILL_IDS,
  HEXTECH_AUGMENTS,
  SPIRIT_BOND_META,
  type AramArchetype,
  type AugmentTier,
  type HextechAugment,
  type SpiritBond,
} from '../data/aramAugments';
import { getHeroAramBuild, scoreAugmentForHero } from '../data/aramBuildEngine';
import { cleanOfficialDesc } from '../utils/format';
import { EquipIcon } from './EquipPopover';

interface RuneAramViewProps {
  data: BootstrapData;
  equipMap: Map<string, Equip>;
  skillMap: Map<string, SummonerSkill>;
  onSelectHeroAram: (hero: Hero) => void;
  onInspectEquip: (equip: Equip) => void;
}

type AramSubTab = 'heroes' | 'augments' | 'simulator';

const TIER_BADGE: Record<AugmentTier, { label: string; badgeCls: string; cardCls: string }> = {
  prismatic: {
    label: '棱彩阶',
    badgeCls:
      'bg-gradient-to-r from-fuchsia-500/30 via-purple-400/30 to-cyan-400/30 text-fuchsia-200 border-fuchsia-400/60',
    cardCls: 'aug-prismatic',
  },
  gold: {
    label: '金色阶',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/55',
    cardCls: 'aug-gold',
  },
  silver: {
    label: '银色阶',
    badgeCls: 'bg-slate-400/15 text-slate-200 border-slate-400/45',
    cardCls: 'aug-silver',
  },
};

const LEVEL_NODES = [3, 6, 9, 12, 15];

function drawThreeAugments(
  tierMode: AugmentTier | 'mixed',
  excludeIds: Set<string>
): HextechAugment[] {
  const pool = HEXTECH_AUGMENTS.filter(
    (a) => !excludeIds.has(a.id) && (tierMode === 'mixed' ? true : a.tier === tierMode)
  );
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

export const RuneAramView: React.FC<RuneAramViewProps> = ({
  data,
  equipMap,
  skillMap,
  onSelectHeroAram,
  onInspectEquip,
}) => {
  const [subTab, setSubTab] = useState<AramSubTab>('heroes');

  // Heroes sub-tab filters
  const [heroQuery, setHeroQuery] = useState('');
  const [archetypeFilter, setArchetypeFilter] = useState<AramArchetype | 'all'>('all');
  const [onlyCurated, setOnlyCurated] = useState(false);

  // Augments codex filters
  const [augTierFilter, setAugTierFilter] = useState<AugmentTier | 'all'>('all');
  const [bondFilter, setBondFilter] = useState<SpiritBond | 'all'>('all');
  const [augQuery, setAugQuery] = useState('');

  // Simulator sub-tab states
  const [simHeroId, setSimHeroId] = useState('10068'); // 瑟提（手游体修代表）
  const [simHeroSearch, setSimHeroSearch] = useState('');
  const [simTierMode, setSimTierMode] = useState<AugmentTier | 'mixed'>('prismatic');
  const [pickedAugments, setPickedAugments] = useState<HextechAugment[]>([]);
  const [rerollsLeft, setRerollsLeft] = useState(2); // 手游每轮刷新次数
  const [offered, setOffered] = useState<HextechAugment[]>(() =>
    drawThreeAugments('prismatic', new Set())
  );

  const heroMap = useMemo(() => new Map(data.heroes.map((h) => [h.heroId, h])), [data.heroes]);
  const augMap = useMemo(() => new Map(HEXTECH_AUGMENTS.map((a) => [a.id, a])), []);

  const aramPotions = useMemo(
    () => ARAM_POTION_IDS.map((id) => equipMap.get(id)).filter((e): e is Equip => Boolean(e)),
    [equipMap]
  );

  const aramSpecialSkills = useMemo(
    () =>
      ARAM_SPECIAL_SKILL_IDS.map((id) => skillMap.get(id)).filter(
        (s): s is SummonerSkill => Boolean(s)
      ),
    [skillMap]
  );

  // All 144 heroes with LOLM ARAM plans
  const aramHeroes = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    const tierOrder = { T0: 0, T1: 1, T2: 2, T3: 3 };
    return data.heroes
      .map((hero) => ({ hero, plan: getHeroAramBuild(hero, equipMap) }))
      .filter(({ hero, plan }) => {
        if (onlyCurated && !plan.isCurated) return false;
        if (archetypeFilter !== 'all' && plan.archetype !== archetypeFilter) return false;
        if (q) {
          const hay = `${hero.name} ${hero.title} ${hero.alias} ${hero.searchkey} ${plan.title} ${SPIRIT_BOND_META[plan.bond].name}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.plan.isCurated !== b.plan.isCurated) return a.plan.isCurated ? -1 : 1;
        return tierOrder[a.plan.tier] - tierOrder[b.plan.tier];
      });
  }, [data.heroes, equipMap, heroQuery, archetypeFilter, onlyCurated]);

  // Filtered augments for Codex
  const filteredAugments = useMemo(() => {
    const q = augQuery.trim().toLowerCase();
    return HEXTECH_AUGMENTS.filter((a) => {
      if (augTierFilter !== 'all' && a.tier !== augTierFilter) return false;
      if (bondFilter !== 'all' && a.bond !== bondFilter) return false;
      if (q) {
        const bondName = SPIRIT_BOND_META[a.bond].name;
        const hay = `${a.name} ${a.category} ${a.desc} ${a.synergyTip} ${bondName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [augTierFilter, bondFilter, augQuery]);

  // Simulator derived
  const simHero = heroMap.get(simHeroId) || data.heroes[0];
  const simPlan = useMemo(() => getHeroAramBuild(simHero, equipMap), [simHero, equipMap]);
  const simHeroOptions = useMemo(() => {
    const q = simHeroSearch.trim().toLowerCase();
    if (!q) return data.heroes;
    return data.heroes.filter((h) =>
      `${h.name} ${h.title} ${h.alias} ${h.searchkey}`.toLowerCase().includes(q)
    );
  }, [data.heroes, simHeroSearch]);

  // Active spirit bond counts in simulator
  const simBondCounts = useMemo(() => {
    const counts = new Map<SpiritBond, number>();
    for (const aug of pickedAugments) {
      counts.set(aug.bond, (counts.get(aug.bond) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [pickedAugments]);

  const handleRollNew = (tier: AugmentTier | 'mixed' = simTierMode, resetPicked = false) => {
    const exclude = resetPicked ? new Set<string>() : new Set(pickedAugments.map((a) => a.id));
    if (resetPicked) {
      setPickedAugments([]);
      setRerollsLeft(2);
    }
    setOffered(drawThreeAugments(tier, exclude));
  };

  const handleReroll = () => {
    if (rerollsLeft <= 0) return;
    const exclude = new Set([
      ...pickedAugments.map((a) => a.id),
      ...offered.map((a) => a.id),
    ]);
    let next = drawThreeAugments(simTierMode, exclude);
    if (next.length < 3) {
      next = drawThreeAugments(simTierMode, new Set(pickedAugments.map((a) => a.id)));
    }
    setOffered(next);
    setRerollsLeft((n) => n - 1);
  };

  const handlePickAugment = (aug: HextechAugment) => {
    if (pickedAugments.length >= 5) return;
    const nextPicked = [...pickedAugments, aug];
    setPickedAugments(nextPicked);
    setRerollsLeft(2); // 每升到新等级节点获得刷新次数
    const roundSchedule: AugmentTier[] = ['silver', 'gold', 'prismatic', 'gold', 'prismatic'];
    const nextTier = roundSchedule[nextPicked.length] || simTierMode;
    if (nextPicked.length < 5) {
      setSimTierMode(nextTier);
      setOffered(drawThreeAugments(nextTier, new Set(nextPicked.map((a) => a.id))));
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10">
      {/* LOLM Mobile Rune ARAM Heroic Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-fuchsia-400/35 bg-gradient-to-br from-[#191233] via-[#0C192E] to-[#08121E] p-4 sm:p-6 shadow-[0_14px_40px_rgba(0,0,0,0.6)]">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-500/18 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-fuchsia-400/45 bg-fuchsia-500/15 px-3 py-1 text-xs font-semibold text-fuchsia-200">
              <Snowflake className="h-3.5 w-3.5 text-cyan-300" />
              <span>英雄联盟手游 LOLM · 常驻符文大乱斗（Patch {data.meta.version}）</span>
            </div>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              手游符文大乱斗 · 体修锻体 / 飞剑 / 兽灵羁绊 / 100g 药剂与全英雄攻略
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              100% 对齐 LOLM 手游版机制：Lv.3/6/9/12/15 符文节点 · 6 大兽灵套装 · 42 张正版强化卡 · 官方 8 瓶 100g 战术药剂与战车雪球
            </p>
          </div>

          {/* Sub-tab Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-fuchsia-400/30 bg-[#080E1B]/90 p-1.5 self-start lg:self-center shrink-0">
            {[
              { id: 'heroes' as const, label: '手游英雄出装', icon: Swords },
              { id: 'augments' as const, label: '符文法典与羁绊', icon: BookOpen },
              { id: 'simulator' as const, label: '选卡模拟器', icon: Dices },
            ].map(({ id, label, icon: Icon }) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-fuchsia-500/30 to-cyan-500/25 text-white border border-fuchsia-400/55 shadow-[0_0_15px_rgba(192,132,252,0.28)]'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SUB-TAB 1: 手游英雄出装榜 ==================== */}
      {subTab === 'heroes' && (
        <div className="space-y-6">
          {/* Official 7.3 LOLM 100g Tactical Potions + Chariot Snowballs Strip */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 8 Official 100g Potions */}
            <div className="lg:col-span-7 hex-card rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-cyan-300" />
                  <h2 className="text-sm font-extrabold text-[#FCF4E3]">
                    手游 7.3 符文大乱斗专属 100g 战术药剂（官方实时同步）
                  </h2>
                </div>
                <span className="text-[11px] text-slate-400">点击图标看详细效果</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {aramPotions.map((pot) => (
                  <div key={pot.equipId} className="flex flex-col items-center">
                    <EquipIcon
                      equip={pot}
                      size="sm"
                      showName
                      badgeText="100g"
                      onInspect={onInspectEquip}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Official Chariot Snowballs & 18-level Ultimate tip */}
            <div className="lg:col-span-5 hex-card rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <Snowflake className="h-4 w-4 text-fuchsia-300" />
                  <h2 className="text-sm font-extrabold text-[#FCF4E3]">嚎哭深渊战车雪球 & 18 级终极彩蛋</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {aramSpecialSkills.map((sk) => (
                    <div
                      key={sk.skillId}
                      title={cleanOfficialDesc(sk.funcDesc)}
                      className="flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-[#081220] px-2 py-1"
                    >
                      <img
                        src={sk.iconPath}
                        alt={sk.name}
                        referrerPolicy="no-referrer"
                        className="h-6 w-6 rounded object-cover"
                      />
                      <span className="text-[11px] font-semibold text-cyan-100">{sk.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-2 text-[11px] text-fuchsia-100 leading-relaxed">
                <strong className="text-amber-300">7.x 隐藏彩蛋：</strong>
                局内凑齐 <strong>3 张未知/命途机缘卡</strong> 可解锁额外槽位并突破至 <strong>18 级终极符文</strong>（继承全场效果、技能装备近乎无冷却）！
              </div>
            </div>
          </section>

          {/* Top 6 LOLM Mobile Black-Tech Combos */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-fuchsia-400" />
                <h2 className="text-base font-bold text-[#FCF4E3]">手游符文大乱斗六大爆火黑科技套路</h2>
              </div>
              <span className="text-xs text-slate-400 hidden sm:inline">点击套路卡片可一键筛选该流派英雄</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ARAM_COMBO_GUIDES.map((combo) => {
                const active = archetypeFilter === combo.archetype;
                const bondMeta = SPIRIT_BOND_META[combo.bond];
                return (
                  <div
                    key={combo.id}
                    onClick={() => setArchetypeFilter(active ? 'all' : combo.archetype)}
                    className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                      active ? 'aug-prismatic' : 'hex-card hover:border-fuchsia-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-white">{combo.title}</h3>
                      <span className="rounded-md border border-fuchsia-400/45 bg-fuchsia-500/18 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                        {combo.badge}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                        style={{ color: bondMeta.color, backgroundColor: bondMeta.bg }}
                      >
                        {bondMeta.name}
                      </span>
                      <p className="text-xs font-semibold text-cyan-300 truncate">{combo.subtitle}</p>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{combo.summary}</p>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                      <div className="flex items-center gap-1">
                        {combo.heroIds.map((hid) => {
                          const h = heroMap.get(hid);
                          if (!h) return null;
                          return (
                            <button
                              key={hid}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectHeroAram(h);
                              }}
                              title={`查看 ${h.name} 手游符文大乱斗出装`}
                              className="h-7 w-7 overflow-hidden rounded-lg border border-[#C89B3C]/50 hover:border-fuchsia-300 hover:scale-110 transition-transform cursor-pointer"
                            >
                              <img
                                src={h.avatar}
                                alt={h.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1">
                        {combo.coreEquipIds.map((eid) => (
                          <EquipIcon
                            key={eid}
                            equip={equipMap.get(eid)}
                            size="xs"
                            onInspect={onInspectEquip}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Filter Bar */}
          <section className="hex-card rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setArchetypeFilter('all')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    archetypeFilter === 'all'
                      ? 'bg-fuchsia-500/25 text-white border border-fuchsia-400/60'
                      : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  全部流派
                </button>
                {(Object.keys(ARAM_ARCHETYPE_META) as AramArchetype[]).map((key) => {
                  const meta = ARAM_ARCHETYPE_META[key];
                  const active = archetypeFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setArchetypeFilter(key)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                        active
                          ? 'text-white border-fuchsia-400/70 bg-fuchsia-500/22'
                          : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOnlyCurated(!onlyCurated)}
                  className={`shrink-0 flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    onlyCurated
                      ? 'border-[#C89B3C] bg-[#C89B3C]/20 text-[#FCE3A6]'
                      : 'border-slate-700 bg-[#070B12] text-slate-400 hover:text-white'
                  }`}
                >
                  <Crown className="h-3.5 w-3.5" />
                  <span>仅看精编黑科技</span>
                </button>
                <div className="relative flex-1 sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="搜英雄 / 兽灵羁绊..."
                    className="w-full rounded-xl border border-slate-700/80 bg-[#070B12] py-1.5 pl-9 pr-3 text-xs text-[#F0E6D2] placeholder-slate-500 focus:border-fuchsia-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Hero Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {aramHeroes.map(({ hero, plan }) => {
              const bondMeta = SPIRIT_BOND_META[plan.bond];
              const topPrismatic = augMap.get(plan.recommendedAugments.prismatic[0]);
              const topGold = augMap.get(plan.recommendedAugments.gold[0]);

              return (
                <div
                  key={hero.heroId}
                  onClick={() => onSelectHeroAram(hero)}
                  className="hex-card hex-card-hover group rounded-2xl p-4 cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-fuchsia-400/50 bg-[#080E18]">
                        <img
                          src={hero.avatar}
                          alt={hero.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span
                          className={`absolute bottom-0 right-0 rounded-tl-md px-1.5 py-0 font-num text-[10px] font-extrabold ${
                            plan.tier === 'T0'
                              ? 'bg-gradient-to-r from-fuchsia-500 to-amber-400 text-slate-950'
                              : 'bg-cyan-500/85 text-slate-950'
                          }`}
                        >
                          {plan.tier}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-base font-bold text-[#FCF4E3] group-hover:text-fuchsia-200">
                            {hero.name}
                          </h3>
                          <span
                            className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{ color: bondMeta.color, backgroundColor: bondMeta.bg }}
                          >
                            {bondMeta.name}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-medium text-[#E9D7B2]">
                          {plan.title}
                        </p>
                      </div>

                      {/* ARAM Summoner Spells */}
                      <div className="flex flex-col gap-1 shrink-0">
                        {plan.spells.map((sid) => {
                          const sk = skillMap.get(sid);
                          return sk ? (
                            <img
                              key={sid}
                              src={sk.iconPath}
                              alt={sk.name}
                              title={`手游大乱斗召唤师技能：${sk.name}`}
                              referrerPolicy="no-referrer"
                              className="h-6 w-6 rounded border border-cyan-400/50 object-cover"
                            />
                          ) : null;
                        })}
                      </div>
                    </div>

                    {/* Best Augments preview */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-400">核心强化：</span>
                      {topPrismatic && (
                        <span className="rounded-md border border-fuchsia-400/50 bg-fuchsia-500/18 px-2 py-0.5 text-[11px] font-semibold text-fuchsia-200">
                          棱彩·{topPrismatic.name}
                        </span>
                      )}
                      {topGold && (
                        <span className="rounded-md border border-amber-400/45 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                          金色·{topGold.name}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Core items + Boot */}
                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                    <div className="flex items-center gap-1.5">
                      {plan.coreItems.slice(0, 3).map((id) => (
                        <EquipIcon
                          key={id}
                          equip={equipMap.get(id)}
                          size="sm"
                          onInspect={onInspectEquip}
                        />
                      ))}
                      <span className="text-slate-600 text-xs">+</span>
                      <EquipIcon
                        equip={equipMap.get(plan.bootUpgrade) || equipMap.get(plan.bootMid)}
                        size="sm"
                        badgeText="3级靴"
                        onInspect={onInspectEquip}
                      />
                    </div>
                    <div className="flex items-center gap-0.5 text-xs font-semibold text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                      <span>详情</span>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* ==================== SUB-TAB 2: 手游符文法典与兽灵羁绊 ==================== */}
      {subTab === 'augments' && (
        <div className="space-y-5">
          {/* 6 Spirit Bonds + Destiny Filter Cards */}
          <section className="hex-card rounded-2xl p-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all' as const, label: `全部手游卡牌 (${HEXTECH_AUGMENTS.length})` },
                  { id: 'prismatic' as const, label: '棱彩阶 (14)' },
                  { id: 'gold' as const, label: '金色阶 (15)' },
                  { id: 'silver' as const, label: '银色阶 (13)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAugTierFilter(t.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer border transition-all ${
                      augTierFilter === t.id
                        ? 'border-fuchsia-400/70 bg-fuchsia-500/22 text-white'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={augQuery}
                  onChange={(e) => setAugQuery(e.target.value)}
                  placeholder="搜符文（如 易损 / 台风 / 锻体 / 飞剑）"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#070B12] py-1.5 pl-9 pr-3 text-xs text-[#F0E6D2] focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Spirit Bond Selector */}
            <div className="border-t border-slate-800/80 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400 mr-1">手游兽灵羁绊套装：</span>
                <button
                  type="button"
                  onClick={() => setBondFilter('all')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer border ${
                    bondFilter === 'all'
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45'
                      : 'border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  全部系列
                </button>
                {(Object.keys(SPIRIT_BOND_META) as SpiritBond[]).map((bk) => {
                  const bm = SPIRIT_BOND_META[bk];
                  const active = bondFilter === bk;
                  return (
                    <button
                      key={bk}
                      type="button"
                      onClick={() => setBondFilter(active ? 'all' : bk)}
                      style={
                        active
                          ? { color: bm.color, backgroundColor: bm.bg, borderColor: bm.border }
                          : undefined
                      }
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer border transition-all ${
                        active ? '' : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:text-white'
                      }`}
                    >
                      {bm.name}
                    </button>
                  );
                })}
              </div>

              {bondFilter !== 'all' && (
                <div
                  className="mt-2.5 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
                  style={{
                    borderColor: SPIRIT_BOND_META[bondFilter].border,
                    backgroundColor: SPIRIT_BOND_META[bondFilter].bg,
                    color: SPIRIT_BOND_META[bondFilter].color,
                  }}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>【{SPIRIT_BOND_META[bondFilter].name} · {SPIRIT_BOND_META[bondFilter].tag}】</strong>
                    {SPIRIT_BOND_META[bondFilter].bonus}
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAugments.map((aug) => {
              const style = TIER_BADGE[aug.tier];
              const bondMeta = SPIRIT_BOND_META[aug.bond];
              return (
                <div
                  key={aug.id}
                  className={`rounded-2xl p-4 flex flex-col justify-between gap-3 ${style.cardCls}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-base font-extrabold text-white">{aug.name}</h3>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${style.badgeCls}`}>
                            {style.label}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{ color: bondMeta.color, backgroundColor: bondMeta.bg }}
                          >
                            {bondMeta.name}
                          </span>
                          <span className="text-[11px] text-slate-400">{aug.category}</span>
                        </div>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 font-num text-xs font-extrabold ${
                          aug.rating === 'S+'
                            ? 'bg-gradient-to-r from-amber-300 to-fuchsia-400 text-slate-950'
                            : aug.rating === 'S'
                              ? 'bg-cyan-400/25 text-cyan-200 border border-cyan-400/40'
                              : 'bg-slate-700/70 text-slate-200'
                        }`}
                      >
                        {aug.rating}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-200">{aug.desc}</p>
                    <p className="mt-2 rounded-lg bg-black/35 px-2.5 py-2 text-[11px] leading-relaxed text-cyan-200/95">
                      <Sparkles className="inline h-3 w-3 mr-1 text-amber-300" />
                      {aug.synergyTip}
                    </p>
                  </div>

                  {/* Signature Heroes & Key Equips */}
                  <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 mr-1">绝配</span>
                      {aug.signatureHeroIds.slice(0, 4).map((hid) => {
                        const h = heroMap.get(hid);
                        if (!h) return null;
                        return (
                          <button
                            key={hid}
                            type="button"
                            onClick={() => onSelectHeroAram(h)}
                            title={`查看 ${h.name} 手游大乱斗出装`}
                            className="h-7 w-7 overflow-hidden rounded-lg border border-white/25 hover:border-amber-300 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <img src={h.avatar} alt={h.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                          </button>
                        );
                      })}
                    </div>

                    {aug.keyEquips.length > 0 && (
                      <div className="flex items-center gap-1">
                        {aug.keyEquips.slice(0, 3).map((eid) => (
                          <EquipIcon
                            key={eid}
                            equip={equipMap.get(eid)}
                            size="xs"
                            onInspect={onInspectEquip}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* ==================== SUB-TAB 3: 手游 Lv.3~15 三选一与兽灵羁绊模拟器 ==================== */}
      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Hero selector + 3-choice Arena */}
          <section className="lg:col-span-8 space-y-4">
            <div className="hex-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={simHero.avatar}
                  alt={simHero.name}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-xl border-2 border-fuchsia-400/65 object-cover"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={simHeroSearch}
                      onChange={(e) => setSimHeroSearch(e.target.value)}
                      placeholder="搜英雄..."
                      className="w-24 rounded-lg border border-slate-700 bg-[#070B12] px-2 py-1 text-xs text-slate-200 focus:border-fuchsia-400 focus:outline-none"
                    />
                    <select
                      value={simHeroId}
                      onChange={(e) => {
                        setSimHeroId(e.target.value);
                        handleRollNew(simTierMode, true);
                      }}
                      className="rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1 text-xs font-bold text-white focus:border-fuchsia-400 focus:outline-none cursor-pointer"
                    >
                      {simHeroOptions.map((h) => (
                        <option key={h.heroId} value={h.heroId} className="bg-[#0B1320]">
                          {h.name} · {h.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>推荐流派：<strong className="text-cyan-300">{simPlan.title}</strong></span>
                    <span
                      className="rounded px-1.5 py-0.2 font-bold"
                      style={{
                        color: SPIRIT_BOND_META[simPlan.bond].color,
                        backgroundColor: SPIRIT_BOND_META[simPlan.bond].bg,
                      }}
                    >
                      {SPIRIT_BOND_META[simPlan.bond].name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['prismatic', 'gold', 'silver', 'mixed'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSimTierMode(t);
                      handleRollNew(t, false);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer border ${
                      simTierMode === t
                        ? 'border-fuchsia-400 bg-fuchsia-500/22 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t === 'prismatic' ? '棱彩轮' : t === 'gold' ? '金色轮' : t === 'silver' ? '银色轮' : '混合'}
                  </button>
                ))}
              </div>
            </div>

            {/* 3-Choice Cards Stage */}
            <div className="hex-card rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    {pickedAugments.length >= 5
                      ? 'Lv.15 满槽 5 张符文构筑成型！'
                      : `Lv.${LEVEL_NODES[pickedAugments.length]} 选卡节点（第 ${pickedAugments.length + 1} / 5 轮）· 智能契合度分析`}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    结合【{simHero.name}】本命卡池与当前已凑兽灵羁绊实时打分，低契合度轮次建议点刷新
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReroll}
                    disabled={rerollsLeft <= 0 || pickedAugments.length >= 5}
                    className="flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>本轮刷新 ({rerollsLeft})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRollNew('prismatic', true)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>重开对局</span>
                  </button>
                </div>
              </div>

              {pickedAugments.length >= 5 ? (
                <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 text-center space-y-3">
                  <Check className="mx-auto h-10 w-10 text-emerald-400" />
                  <h3 className="text-lg font-extrabold text-white">
                    {simHero.name} 手游符文大乱斗 5 卡成型！
                  </h3>
                  <p className="text-xs text-slate-300">
                    查看右侧激活的兽灵羁绊、配套 100g 战术药剂与大乱斗六神装，或重开测试新英雄
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectHeroAram(simHero)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/60 bg-fuchsia-500/25 px-4 py-2 text-xs font-bold text-white hover:bg-fuchsia-500/35 cursor-pointer"
                  >
                    <span>查看 {simHero.name} 完整手游大乱斗攻略</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {(() => {
                    const scoredList = offered.map((aug) => ({
                      aug,
                      evalRes: scoreAugmentForHero(simHero, aug, simPlan, pickedAugments),
                    }));
                    const maxScore = Math.max(...scoredList.map((s) => s.evalRes.score));
                    const bestIdx =
                      maxScore >= 72
                        ? scoredList.findIndex((s) => s.evalRes.score === maxScore)
                        : -1;

                    return scoredList.map(({ aug, evalRes }, idx) => {
                      const tierSt = TIER_BADGE[aug.tier];
                      const bondMeta = SPIRIT_BOND_META[aug.bond];
                      const isBest = idx === bestIdx;

                      return (
                        <button
                          key={aug.id}
                          type="button"
                          onClick={() => handlePickAugment(aug)}
                          className={`group relative rounded-2xl p-4 text-left flex flex-col justify-between gap-3 transition-all hover:-translate-y-1 cursor-pointer ${tierSt.cardCls} ${
                            isBest ? 'ring-2 ring-amber-300/80' : ''
                          }`}
                        >
                          {isBest && (
                            <span className="absolute -top-2.5 right-3 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950 shadow">
                              本轮最优选
                            </span>
                          )}

                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${tierSt.badgeCls}`}>
                                  {tierSt.label}
                                </span>
                                <span
                                  className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                                  style={{ color: bondMeta.color, backgroundColor: bondMeta.bg }}
                                >
                                  {bondMeta.name}
                                </span>
                              </div>
                              <span
                                className={`font-num text-sm font-extrabold ${
                                  evalRes.grade === 'S+'
                                    ? 'text-amber-300'
                                    : evalRes.grade === 'S'
                                      ? 'text-cyan-300'
                                      : evalRes.grade === 'A'
                                        ? 'text-sky-300'
                                        : 'text-slate-400'
                                }`}
                              >
                                契合度 {evalRes.grade}
                              </span>
                            </div>

                            <h3 className="mt-2.5 text-base font-extrabold text-white group-hover:text-amber-200">
                              {aug.name}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{aug.desc}</p>
                          </div>

                          <div className="rounded-xl bg-black/40 p-2.5 text-[11px] leading-relaxed text-cyan-200 border border-white/10">
                            {evalRes.reason}
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          </section>

          {/* Right: Current 5-Slot Build + Live Spirit Bonds + Gear & Potions */}
          <section className="lg:col-span-4 hex-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#FCF4E3]">
                本局已选符文 ({pickedAugments.length}/5)
              </h3>
              <span className="text-[11px] text-fuchsia-300">{simHero.name}</span>
            </div>

            <div className="space-y-2">
              {LEVEL_NODES.map((lv, idx) => {
                const picked = pickedAugments[idx];
                if (!picked) {
                  return (
                    <div
                      key={lv}
                      className="rounded-xl border border-dashed border-slate-700/80 bg-[#080E18]/60 px-3 py-2 text-xs text-slate-500 flex items-center justify-between"
                    >
                      <span>Lv.{lv} 强化槽位 · 待选</span>
                      <span className="text-[10px]">#{idx + 1}</span>
                    </div>
                  );
                }
                const st = TIER_BADGE[picked.tier];
                const bm = SPIRIT_BOND_META[picked.bond];
                return (
                  <div
                    key={picked.id}
                    className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 ${st.cardCls}`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        <span className="font-num text-cyan-300 mr-1">Lv.{lv}</span>
                        {picked.name}
                      </div>
                      <div className="text-[10px] font-semibold" style={{ color: bm.color }}>
                        {bm.name} · {picked.category}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${st.badgeCls}`}>
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Active Spirit Bond Tracker */}
            {simBondCounts.length > 0 && (
              <div className="border-t border-slate-800/90 pt-3">
                <div className="text-xs font-bold text-cyan-300 mb-2">已触发兽灵羁绊统计</div>
                <div className="flex flex-wrap gap-1.5">
                  {simBondCounts.map(([bk, count]) => {
                    const bm = SPIRIT_BOND_META[bk];
                    const active = count >= 2;
                    return (
                      <span
                        key={bk}
                        style={{
                          color: bm.color,
                          backgroundColor: bm.bg,
                          borderColor: active ? bm.border : 'rgba(148,163,184,0.2)',
                        }}
                        className="rounded-lg border px-2 py-1 text-[11px] font-bold"
                      >
                        {bm.name} ×{count} {active ? '★ 羁绊激活' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recommended Gear + 100g Potions */}
            <div className="border-t border-slate-800/90 pt-4 space-y-3">
              <div>
                <div className="text-xs font-bold text-[#F0C869] mb-2">配套大乱斗六神装</div>
                <div className="flex flex-wrap items-center gap-2">
                  {[...simPlan.coreItems, ...simPlan.lateItems].map((eid) => (
                    <EquipIcon
                      key={eid}
                      equip={equipMap.get(eid)}
                      size="sm"
                      onInspect={onInspectEquip}
                    />
                  ))}
                  <EquipIcon
                    equip={equipMap.get(simPlan.bootUpgrade)}
                    size="sm"
                    badgeText="3级靴"
                    onInspect={onInspectEquip}
                  />
                </div>
              </div>

              {simPlan.recommendedPotions.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-cyan-300 mb-2">推荐 100g 战术药剂</div>
                  <div className="flex items-center gap-2">
                    {simPlan.recommendedPotions.map((pid) => (
                      <EquipIcon
                        key={pid}
                        equip={equipMap.get(pid)}
                        size="sm"
                        showName
                        onInspect={onInspectEquip}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
