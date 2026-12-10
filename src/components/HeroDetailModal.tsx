import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Star,
  Copy,
  Check,
  Hammer,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Swords,
  Zap,
  BookOpen,
  Loader2,
  Coins,
  Snowflake,
  Compass,
  Crosshair,
} from 'lucide-react';
import type {
  BuildPlan,
  CustomBuildRecord,
  Equip,
  Hero,
  HeroDetailData,
  RankEntry,
  Rune,
  ScenarioKey,
  SummonerSkill,
} from '../types/lolm';
import {
  cleanOfficialDesc,
  DAN_MAP,
  formatGold,
  POSITION_MAP,
  RUNE_TREE_META,
  tierStyle,
} from '../utils/format';
import { getHeroBuilds } from '../data/buildEngine';
import { getHeroAramBuild } from '../data/aramBuildEngine';
import { ARAM_ARCHETYPE_META, HEXTECH_AUGMENTS, SPIRIT_BOND_META } from '../data/aramAugments';
import { loadHeroDetailPayload } from '../utils/officialClient';
import { EquipIcon } from './EquipPopover';

interface HeroDetailModalProps {
  hero: Hero | null;
  equipMap: Map<string, Equip>;
  runeMap: Map<string, Rune>;
  skillMap: Map<string, SummonerSkill>;
  rankData: Record<string, Record<string, RankEntry[]>>;
  selectedDan: string;
  isFavorite: boolean;
  onToggleFavorite: (heroId: string) => void;
  customBuilds: CustomBuildRecord[];
  initialMode?: 'rift' | 'aram';
  onClose: () => void;
  onInspectEquip: (equip: Equip) => void;
  onOpenInBuilder: (hero: Hero, plan: BuildPlan) => void;
  onOpenInCompanion?: (hero: Hero, mode: 'rift' | 'aram') => void;
}

const SCENARIO_BUTTONS: { key: ScenarioKey; label: string }[] = [
  { key: 'heal', label: '敌方多回血' },
  { key: 'ap', label: '敌方多AP爆发' },
  { key: 'tank', label: '敌方多坦克' },
  { key: 'burst', label: '敌方强刺客' },
];

export const HeroDetailModal: React.FC<HeroDetailModalProps> = ({
  hero,
  equipMap,
  runeMap,
  skillMap,
  rankData,
  selectedDan,
  isFavorite,
  onToggleFavorite,
  customBuilds,
  initialMode = 'rift',
  onClose,
  onInspectEquip,
  onOpenInBuilder,
  onOpenInCompanion,
}) => {
  const [mode, setMode] = useState<'rift' | 'aram'>(initialMode);
  const [detail, setDetail] = useState<HeroDetailData | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [activeScenario, setActiveScenario] = useState<ScenarioKey | null>(null);
  const [selectedRune, setSelectedRune] = useState<Rune | null>(null);
  const [copied, setCopied] = useState(false);

  const augMap = useMemo(() => new Map(HEXTECH_AUGMENTS.map((a) => [a.id, a])), []);

  // Sync mode when opening hero
  useEffect(() => {
    if (!hero) return;
    setMode(initialMode);
    setActivePlanIdx(0);
    setActiveScenario(null);
    setSelectedRune(null);
    setCopied(false);

    let cancelled = false;
    setLoadingDetail(true);
    loadHeroDetailPayload(hero.heroId)
      .then((d) => {
        if (!cancelled) setDetail(d);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

  return () => {
      cancelled = true;
    };
  }, [hero, initialMode]);

  // Escape to close
  useEffect(() => {
    if (!hero) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hero, onClose]);

  const heroRanks = useMemo(() => {
    if (!hero) return [];
    const danObj = rankData[selectedDan] || rankData['1'] || {};
    const rows: RankEntry[] = [];
    for (const pos of ['2', '5', '1', '3', '4']) {
      const hit = (danObj[pos] || []).find((r) => r.hero_id === hero.heroId);
      if (hit) rows.push(hit);
    }
    rows.sort((a, b) => Number(a.strength_level) - Number(b.strength_level));
    return rows;
  }, [hero, rankData, selectedDan]);

  const plans = useMemo(() => {
    if (!hero) return [];
    return getHeroBuilds(hero, equipMap, heroRanks[0], customBuilds);
  }, [hero, equipMap, heroRanks, customBuilds]);

  const aramPlan = useMemo(() => {
    if (!hero) return null;
    return getHeroAramBuild(hero, equipMap);
  }, [hero, equipMap]);

  if (!hero) return null;

  const activePlan = plans[activePlanIdx] || plans[0];
  const primaryRank = heroRanks[0];
  const tier = tierStyle(primaryRank?.strength_level);

  const fullBuildIds =
    mode === 'aram' && aramPlan
      ? [...aramPlan.coreItems, ...aramPlan.lateItems]
      : activePlan
        ? [...activePlan.coreItems, ...activePlan.lateItems]
        : [];

  const activeCounter =
    mode === 'rift' && activeScenario && activePlan?.situationalCounters
      ? activePlan.situationalCounters.find((c) => c.scenario === activeScenario)
      : undefined;

  const currentBootMid = mode === 'aram' && aramPlan ? aramPlan.bootMid : activePlan?.bootMid || '2406';
  const currentBootUp = mode === 'aram' && aramPlan ? aramPlan.bootUpgrade : activePlan?.bootUpgrade || '2414';
  const currentOptional = mode === 'aram' && aramPlan ? aramPlan.optionalItems : activePlan?.optionalItems || [];
  const currentSpells = mode === 'aram' && aramPlan ? aramPlan.spells : activePlan?.spells || (['81090101', '81100101'] as [string, string]);
  const currentSkillOrder = mode === 'aram' && aramPlan ? aramPlan.skillOrder : activePlan?.skillOrder;
  const currentSummary = mode === 'aram' && aramPlan ? aramPlan.summary : activePlan?.summary || '';
  const currentTips = mode === 'aram' && aramPlan ? aramPlan.aramTips : activePlan?.playstyleTips || [];

  // Compute total gold of 5 items + 3-tier boot
  const totalGold = [...fullBuildIds, currentBootUp].reduce(
    (sum, id) => sum + (equipMap.get(id)?.price || 0),
    0
  );

  const handleCopyGuide = async () => {
    const itemNames = fullBuildIds.map((id) => equipMap.get(id)?.name).filter(Boolean).join(' → ');
    const bootMidName = equipMap.get(currentBootMid)?.name || '';
    const bootUpName = equipMap.get(currentBootUp)?.name || '';
    const spellNames = currentSpells.map((id) => skillMap.get(id)?.name).filter(Boolean).join(' + ');

    let lines: string[] = [];
    if (mode === 'aram' && aramPlan) {
      const augNames = [
        ...aramPlan.recommendedAugments.prismatic,
        ...aramPlan.recommendedAugments.gold,
      ]
        .map((id) => augMap.get(id)?.name)
        .filter(Boolean)
        .join(' / ');
      lines = [
        `【LOLM 7.3 符文大乱斗】${hero.name} (${aramPlan.tier}) - ${aramPlan.title}`,
        `大乱斗出装：${itemNames}`,
        `鞋履进化：${bootMidName} → ${bootUpName}`,
        `必拿海克斯：${augNames}`,
        `召唤师技能：${spellNames}`,
        `打法要点：${aramPlan.summary}`,
      ];
    } else if (activePlan) {
      const runeNames = [
        activePlan.runes.keystone,
        ...activePlan.runes.primary,
        activePlan.runes.secondary,
      ]
        .map((id) => runeMap.get(id)?.name)
        .filter(Boolean)
        .join(' / ');
      lines = [
        `【LOLM 7.3 最新出装】${hero.name} (${activePlan.lane}) - ${activePlan.title}`,
        `核心装备：${itemNames}`,
        `鞋履进化：${bootMidName} → ${bootUpName}`,
        `符文搭配：${runeNames}`,
        `召唤师技能：${spellNames}`,
        `技能加点：主${activePlan.skillOrder.maxFirst}副${activePlan.skillOrder.maxSecond}，有大点大`,
        `思路要点：${activePlan.summary}`,
      ];
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-5xl sm:max-h-[92vh] flex-col overflow-hidden sm:rounded-2xl border-0 sm:border border-[#C89B3C]/40 bg-[#080E18] shadow-[0_30px_80px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Poster Banner */}
        <div className="relative shrink-0 overflow-hidden border-b border-[#C89B3C]/25 bg-[#0A1322]">
          <img
            src={hero.poster || hero.card || hero.avatar}
            alt={hero.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-top opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080E18] via-[#080E18]/80 to-[#080E18]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080E18] via-transparent to-transparent" />

          <div className="relative p-4 sm:p-6">
            {/* Top action row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 sm:gap-4">
                <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#C89B3C]/75 bg-[#070B12] shadow-[0_0_25px_rgba(200,155,60,0.3)]">
                  <img
                    src={hero.avatar}
                    alt={hero.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#FCF4E3]">
                      {hero.name}
                    </h2>
                    <span className="text-sm text-[#D6C29B]">{hero.title}</span>
                    {primaryRank && (
                      <span className={`rounded-md border px-2 py-0.5 font-num text-xs ${tier.cls}`}>
                        {tier.label} · {POSITION_MAP[primaryRank.position]?.label}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                    {hero.roles.map((r) => (
                      <span
                        key={r}
                        className="rounded-md border border-slate-700 bg-slate-900/75 px-2 py-0.5 text-[11px]"
                      >
                        {r}
                      </span>
                    ))}
                    <span className="text-slate-400">推荐分路：{hero.lane.replace(/;/g, ' / ')}</span>
                  </div>

                  {/* Live rank stats strip */}
                  {heroRanks.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                      <span className="text-slate-400">{DAN_MAP[selectedDan] || '钻石以上'}实时：</span>
                      <span className="font-num font-bold text-emerald-400">
                        胜率 {primaryRank.win_rate_percent}%
                      </span>
                      <span className="font-num font-semibold text-sky-300">
                        登场 {primaryRank.appear_rate_percent}%
                      </span>
                      <span className="font-num font-semibold text-rose-300">
                        禁用 {primaryRank.forbid_rate_percent}%
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(hero.heroId)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    isFavorite
                      ? 'border-[#C89B3C] bg-[#C89B3C]/20 text-[#FCE3A6]'
                      : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-[#C89B3C]/50'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFavorite ? 'fill-[#F5C76B] text-[#F5C76B]' : ''}`} />
                  <span className="hidden sm:inline">{isFavorite ? '已收藏' : '收藏'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-700 bg-slate-900/85 p-2 text-slate-300 hover:border-[#C89B3C]/60 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mode Toggle + Plan Switcher Tabs */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {/* Rift vs Rune ARAM mode pill */}
                <div className="inline-flex items-center rounded-xl border border-slate-700/80 bg-[#070B12]/90 p-1">
                  <button
                    type="button"
                    onClick={() => setMode('rift')}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      mode === 'rift'
                        ? 'bg-[#C89B3C]/28 text-[#FFF0CA] border border-[#C89B3C]/60'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>召唤师峡谷</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('aram')}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      mode === 'aram'
                        ? 'bg-gradient-to-r from-fuchsia-500/35 to-cyan-500/25 text-white border border-fuchsia-400/65'
                        : 'text-slate-400 hover:text-fuchsia-200 border border-transparent'
                    }`}
                  >
                    <Snowflake className="h-3.5 w-3.5" />
                    <span>符文大乱斗</span>
                  </button>
                </div>

                {mode === 'rift' ? (
                  plans.map((p, idx) => {
                    const active = idx === activePlanIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActivePlanIdx(idx);
                          setActiveScenario(null);
                        }}
                        className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-[#C89B3C] bg-gradient-to-r from-[#C89B3C]/30 to-[#C89B3C]/12 text-[#FFF1CF] shadow-[0_0_15px_rgba(200,155,60,0.2)]'
                            : 'border-slate-800 bg-[#0A1220]/80 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Sparkles className={`h-3 w-3 ${active ? 'text-[#F5C76B]' : 'text-slate-500'}`} />
                        <span>{p.title}</span>
                        <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-[#5CEEE0]">
                          {p.badge}
                        </span>
                      </button>
                    );
                  })
                ) : aramPlan ? (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/15 px-3 py-1.5 text-xs font-bold text-fuchsia-100">
                    <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
                    <span>{aramPlan.title}</span>
                    <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-cyan-300">
                      {aramPlan.tier} · {SPIRIT_BOND_META[aramPlan.bond].name} · {ARAM_ARCHETYPE_META[aramPlan.archetype].label}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                {onOpenInCompanion && (
                  <button
                    type="button"
                    onClick={() => onOpenInCompanion(hero, mode)}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-400/55 bg-emerald-500/18 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/28 transition-colors cursor-pointer"
                    title="在局内极速伴侣浮窗中锁定该英雄，边打边对照出装与三选一秒查"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>浮窗跟打</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyGuide}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0C1626] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#0AC8B9]/60 hover:text-[#66F2E5] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? '已复制攻略' : '复制出装'}</span>
                </button>
                {activePlan && (
                  <button
                    type="button"
                    onClick={() => {
                      if (mode === 'aram' && aramPlan) {
                        onOpenInBuilder(hero, {
                          ...activePlan,
                          title: `[大乱斗] ${aramPlan.title}`,
                          lane: '中路',
                          summary: aramPlan.summary,
                          coreItems: aramPlan.coreItems,
                          lateItems: aramPlan.lateItems,
                          bootMid: aramPlan.bootMid,
                          bootUpgrade: aramPlan.bootUpgrade,
                          spells: aramPlan.spells,
                        });
                      } else {
                        onOpenInBuilder(hero, activePlan);
                      }
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-[#0AC8B9]/50 bg-[#0AC8B9]/15 px-3 py-1.5 text-xs font-semibold text-[#6BF5E8] hover:bg-[#0AC8B9]/25 transition-colors cursor-pointer"
                  >
                    <Hammer className="h-3.5 w-3.5" />
                    <span>魔改 / 算面板</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {activePlan && (
            <>
              {/* Build Summary + Gold */}
              <div
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                  mode === 'aram'
                    ? 'border-fuchsia-400/35 bg-gradient-to-r from-[#1A1335] to-[#0C1829]'
                    : 'border-[#C89B3C]/25 bg-gradient-to-r from-[#121F34] to-[#0B1322]'
                }`}
              >
                <p className="text-sm text-[#EFE3C8] leading-relaxed">{currentSummary}</p>
                <div className="shrink-0 flex items-center gap-1.5 rounded-lg border border-[#C89B3C]/35 bg-[#080E18] px-3 py-1.5 font-num text-sm font-bold text-[#F5CB69]">
                  <Coins className="h-4 w-4" />
                  <span>六神总价 {formatGold(totalGold)}g</span>
                </div>
              </div>

              {/* Equipment Roadmap */}
              <section className="hex-card rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Swords className="h-4 w-4 text-[#F0C869]" />
                    <h3 className="text-base font-bold text-[#FBF2DE]">
                      {mode === 'aram' ? '7.3 符文大乱斗推荐出装路线' : '7.3 版本推荐出装路线'}
                    </h3>
                    <span className="text-xs text-slate-400">（点击任意装备图标查看官方属性与合成树）</span>
                  </div>
                </div>

                {/* Main 5 items + Boot evolution */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Core 3 + Late 2 */}
                  <div className="lg:col-span-8 rounded-xl border border-slate-800/90 bg-[#080F1B]/85 p-4">
                    <div className="mb-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F0C869]">核心三件套 → 后期成型</span>
                      <span className="text-slate-500">按推荐顺序合成</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      {fullBuildIds.map((id, idx) => {
                        const isReplaced = activeCounter && activeCounter.replaceIndex === idx;
                        const displayId = isReplaced ? activeCounter.equipId : id;
                        return (
                          <React.Fragment key={`${id}-${idx}`}>
                            <EquipIcon
                              equip={equipMap.get(displayId)}
                              size="lg"
                              showName
                              showPrice
                              highlight={Boolean(isReplaced)}
                              badgeText={isReplaced ? '克制替换' : idx < 3 ? `核心${idx + 1}` : `成型${idx + 1}`}
                              onInspect={onInspectEquip}
                            />
                            {idx < fullBuildIds.length - 1 && (
                              <ArrowRight className="h-4 w-4 text-slate-600 shrink-0 -mt-5" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* 7.3 Boot Evolution Panel */}
                  <div className="lg:col-span-4 rounded-xl border border-[#0AC8B9]/30 bg-gradient-to-br from-[#0B1C28]/80 to-[#08101C] p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-3">
                        <span className="font-semibold text-[#5CEEE0]">7.3 鞋履进化路线</span>
                        <span className="rounded bg-[#0AC8B9]/15 px-1.5 py-0.5 text-[10px] text-[#7AF6EA]">
                          10分钟解锁3级
                        </span>
                      </div>
                      <div className="flex items-center justify-around gap-2">
                        <EquipIcon
                          equip={equipMap.get(currentBootMid)}
                          size="md"
                          showName
                          showPrice
                          badgeText="2级靴"
                          onInspect={onInspectEquip}
                        />
                        <div className="flex flex-col items-center -mt-4">
                          <ArrowRight className="h-4 w-4 text-[#0AC8B9]" />
                          <span className="text-[10px] text-slate-500 mt-0.5">进化</span>
                        </div>
                        <EquipIcon
                          equip={equipMap.get(currentBootUp)}
                          size="lg"
                          showName
                          showPrice
                          highlight
                          badgeText="3级神靴"
                          onInspect={onInspectEquip}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Situational Counter Switcher (Rift only) */}
                {mode === 'rift' && activePlan.situationalCounters && activePlan.situationalCounters.length > 0 && (
                  <div className="mt-4 rounded-xl border border-slate-800/90 bg-[#0A1220]/90 p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mr-1">
                        <ShieldAlert className="h-4 w-4" />
                        <span>对局针对性换装：</span>
                      </div>
                      {SCENARIO_BUTTONS.map((sc) => {
                        const active = activeScenario === sc.key;
                        return (
                          <button
                            key={sc.key}
                            type="button"
                            onClick={() => setActiveScenario(active ? null : sc.key)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'border-[#0AC8B9] bg-[#0AC8B9]/20 text-[#6FF7EA]'
                                : 'border-slate-700/80 bg-[#080E18] text-slate-300 hover:border-[#C89B3C]/50'
                            }`}
                          >
                            {sc.label}
                          </button>
                        );
                      })}
                    </div>

                    {activeCounter && (
                      <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#0AC8B9]/35 bg-[#0AC8B9]/10 p-2.5 text-xs text-[#D5FAF6]">
                        <EquipIcon
                          equip={equipMap.get(activeCounter.equipId)}
                          size="sm"
                          onInspect={onInspectEquip}
                        />
                        <div>
                          <span className="font-bold text-[#66F2E5]">
                            推荐替换为【{equipMap.get(activeCounter.equipId)?.name}】：
                          </span>
                          <span className="text-slate-200">{activeCounter.reason}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Optional Items Pool */}
                {currentOptional.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-800/80 pt-3.5">
                    <span className="text-xs font-semibold text-slate-400">备选灵活神装：</span>
                    <div className="flex flex-wrap items-center gap-3">
                      {currentOptional.map((id) => (
                        <EquipIcon
                          key={id}
                          equip={equipMap.get(id)}
                          size="sm"
                          showName
                          onInspect={onInspectEquip}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Runes OR Hextech Augments + Summoner Spells */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {mode === 'aram' && aramPlan ? (
                  <section className="lg:col-span-7 hex-card rounded-2xl p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Snowflake className="h-4 w-4 text-fuchsia-300" />
                        <h3 className="text-base font-bold text-[#FBF2DE]">手游符文大乱斗必拿强化卡</h3>
                      </div>
                      <span
                        className="rounded px-2 py-0.5 text-[11px] font-bold"
                        style={{
                          color: SPIRIT_BOND_META[aramPlan.bond].color,
                          backgroundColor: SPIRIT_BOND_META[aramPlan.bond].bg,
                        }}
                      >
                        核心羁绊：{SPIRIT_BOND_META[aramPlan.bond].name}
                      </span>
                    </div>

                    {(
                      [
                        { key: 'prismatic' as const, title: '棱彩阶首选', cls: 'aug-prismatic', tagCls: 'text-fuchsia-200' },
                        { key: 'gold' as const, title: '金色阶核心', cls: 'aug-gold', tagCls: 'text-amber-200' },
                        { key: 'silver' as const, title: '银色阶优选', cls: 'aug-silver', tagCls: 'text-slate-200' },
                      ]
                    ).map((grp) => (
                      <div key={grp.key} className="space-y-1.5">
                        <div className={`text-xs font-bold ${grp.tagCls}`}>{grp.title}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {aramPlan.recommendedAugments[grp.key].map((aid) => {
                            const aug = augMap.get(aid);
                            if (!aug) return null;
                            const bm = SPIRIT_BOND_META[aug.bond];
                            return (
                              <div key={aid} className={`rounded-xl p-2.5 ${grp.cls}`}>
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-extrabold text-white truncate">{aug.name}</span>
                                  <span className="font-num text-[10px] font-bold text-amber-300">{aug.rating}</span>
                                </div>
                                <div className="mt-0.5 text-[10px] font-semibold" style={{ color: bm.color }}>
                                  {bm.name} · {aug.category}
                                </div>
                                <p className="mt-1 text-[11px] leading-snug text-slate-300 line-clamp-3">
                                  {aug.desc}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </section>
                ) : (
                /* Runes Panel */
                <section className="lg:col-span-7 hex-card rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-[#F0C869]" />
                      <h3 className="text-base font-bold text-[#FBF2DE]">符文搭配</h3>
                    </div>
                    <span className="text-[11px] text-slate-400">点击符文查看 7.3 官方数值</span>
                  </div>

                  {(() => {
                    const ks = runeMap.get(activePlan.runes.keystone);
                    const primaries = activePlan.runes.primary.map((id) => runeMap.get(id));
                    const sec = runeMap.get(activePlan.runes.secondary);
                    const allSelected = [ks, ...primaries, sec].filter((r): r is Rune => Boolean(r));
                    const inspected = selectedRune || ks || allSelected[0];

                    return (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080F1B] p-3.5">
                          {/* Keystone */}
                          {ks && (
                            <button
                              type="button"
                              onClick={() => setSelectedRune(ks)}
                              className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-all cursor-pointer ${
                                inspected?.runeId === ks.runeId
                                  ? 'border-[#F0C869] bg-[#C89B3C]/15'
                                  : 'border-transparent hover:bg-white/5'
                              }`}
                            >
                              <div className="h-12 w-12 rounded-full border-2 border-[#C89B3C] bg-[#101A2C] p-1 shadow-[0_0_15px_rgba(200,155,60,0.3)]">
                                <img
                                  src={ks.iconPath}
                                  alt={ks.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <span className="text-xs font-bold text-[#FCE3A6]">{ks.name}</span>
                              <span className="text-[10px] text-[#C89B3C]">基石</span>
                            </button>
                          )}

                          <div className="h-12 w-[1px] bg-slate-800 hidden sm:block" />

                          {/* Primary 3 */}
                          <div className="flex items-center gap-2 sm:gap-3">
                            {primaries.map((r, idx) =>
                              r ? (
                                <button
                                  key={r.runeId}
                                  type="button"
                                  onClick={() => setSelectedRune(r)}
                                  className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition-all cursor-pointer ${
                                    inspected?.runeId === r.runeId
                                      ? 'border-[#0AC8B9] bg-[#0AC8B9]/15'
                                      : 'border-transparent hover:bg-white/5'
                                  }`}
                                >
                                  <div className="h-10 w-10 rounded-full border border-slate-600 bg-[#101A2C] p-1">
                                    <img
                                      src={r.iconPath}
                                      alt={r.name}
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-contain"
                                    />
                                  </div>
                                  <span className="max-w-[66px] truncate text-[11px] font-medium text-slate-200">
                                    {r.name}
                                  </span>
                                  <span className="text-[10px] text-slate-500">主系{idx + 1}</span>
                                </button>
                              ) : null
                            )}
                          </div>

                          <div className="h-12 w-[1px] bg-slate-800 hidden sm:block" />

                          {/* Secondary 1 */}
                          {sec && (
                            <button
                              type="button"
                              onClick={() => setSelectedRune(sec)}
                              className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition-all cursor-pointer ${
                                inspected?.runeId === sec.runeId
                                  ? 'border-[#0AC8B9] bg-[#0AC8B9]/15'
                                  : 'border-transparent hover:bg-white/5'
                              }`}
                            >
                              <div className="h-10 w-10 rounded-full border border-[#0AC8B9]/60 bg-[#101A2C] p-1">
                                <img
                                  src={sec.iconPath}
                                  alt={sec.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <span className="max-w-[66px] truncate text-[11px] font-medium text-[#7EF6EB]">
                                {sec.name}
                              </span>
                              <span className="text-[10px] text-[#0AC8B9]">副系</span>
                            </button>
                          )}
                        </div>

                        {/* Selected Rune detail box */}
                        {inspected && (
                          <div className="mt-3 rounded-xl border border-slate-800/90 bg-[#0A1220] p-3 text-xs leading-relaxed">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-[#F5D689]">{inspected.name}</span>
                              <span
                                className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                                style={{
                                  color: RUNE_TREE_META[inspected.type]?.color || '#E2E8F0',
                                  backgroundColor: RUNE_TREE_META[inspected.type]?.bg || 'rgba(148,163,184,0.12)',
                                }}
                              >
                                {RUNE_TREE_META[inspected.type]?.name || inspected.attrName}
                              </span>
                            </div>
                            <p className="text-slate-300">
                              {cleanOfficialDesc(inspected.detailInfo || inspected.description)}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </section>
                )}

                {/* Summoner Spells & Playstyle Tips */}
                <section className="lg:col-span-5 hex-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-[#FBF2DE] mb-3">
                      {mode === 'aram' ? '嚎哭深渊召唤师技能' : '召唤师技能'}
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {currentSpells.map((sid) => {
                        const sk = skillMap.get(sid);
                        return (
                          <div
                            key={sid}
                            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#080F1B] p-2.5"
                          >
                            {sk && (
                              <img
                                src={sk.iconPath}
                                alt={sk.name}
                                referrerPolicy="no-referrer"
                                className="h-10 w-10 rounded-lg border border-[#C89B3C]/50 object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#F8EBCE] truncate">
                                {sk?.name || sid}
                              </div>
                              <div
                                className="text-[11px] text-slate-400 line-clamp-2 leading-snug mt-0.5"
                                title={sk?.funcDesc || ''}
                              >
                                {sk?.cd ? `冷却 ${sk.cd} 秒` : cleanOfficialDesc(sk?.funcDesc || '召唤师峡谷通用技能')}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ARAM 100g Tactical Potions */}
                  {mode === 'aram' && aramPlan && aramPlan.recommendedPotions.length > 0 && (
                    <div className="border-t border-slate-800/80 pt-3">
                      <div className="text-xs font-bold text-fuchsia-300 mb-2">
                        推荐 100g 手游专属战术药剂（点击看效果）
                      </div>
                      <div className="flex items-center gap-3">
                        {aramPlan.recommendedPotions.map((pid) => (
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

                  {/* Tips */}
                  <div className="border-t border-slate-800/80 pt-3">
                    <div className="text-xs font-bold text-[#0AC8B9] mb-2">
                      {mode === 'aram' ? '符文大乱斗实战思路' : '版本对局要点'}
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                      {currentTips.map((tip, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="font-num font-bold text-[#C89B3C]">{i + 1}.</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </div>

              {/* 1-15 Skill Level-Up Matrix */}
              {currentSkillOrder && (
              <section className="hex-card rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#F0C869]" />
                    <h3 className="text-base font-bold text-[#FBF2DE]">技能加点路线 (1-15 级)</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-md border border-[#C89B3C]/45 bg-[#C89B3C]/15 px-2 py-0.5 font-semibold text-[#FCE3A6]">
                      主 {currentSkillOrder.maxFirst} 副 {currentSkillOrder.maxSecond}，有 R 点 R
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-center text-xs">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="w-16 py-1.5 text-left font-medium">技能</th>
                        {Array.from({ length: 15 }, (_, i) => (
                          <th key={i} className="py-1.5 font-num font-semibold">
                            {i + 1}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(['Q', 'W', 'E', 'R'] as const).map((key) => (
                        <tr key={key} className="border-t border-slate-800/70">
                          <td className="py-2 text-left font-bold text-[#E8D7B2]">
                            {key === 'Q' ? '1技能 Q' : key === 'W' ? '2技能 W' : key === 'E' ? '3技能 E' : '大招 R'}
                          </td>
                          {currentSkillOrder.levels.map((lvKey, idx) => {
                            const hit = lvKey === key;
                            return (
                              <td key={idx} className="py-1.5 px-0.5">
                                <div
                                  className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md font-num text-[11px] font-bold ${
                                    hit
                                      ? key === 'R'
                                        ? 'bg-gradient-to-br from-[#F5C76B] to-[#B77F1F] text-[#120C03] shadow-[0_0_10px_rgba(245,199,107,0.45)]'
                                        : 'bg-[#0AC8B9]/25 border border-[#0AC8B9]/65 text-[#75FAF0]'
                                      : 'bg-slate-900/60 text-slate-700'
                                  }`}
                                >
                                  {hit ? key : '·'}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              )}

              {/* Official Live Hero Skills */}
              <section className="hex-card rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-[#FBF2DE]">官方 7.3 英雄技能详情</h3>
                  {loadingDetail && (
                    <span className="flex items-center gap-1.5 text-xs text-[#0AC8B9]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      同步官方技能中...
                    </span>
                  )}
                </div>

                {detail?.spells && detail.spells.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {detail.spells.map((sp, i) => {
                      const keyLabel =
                        sp.spellKey === 'passive'
                          ? '被动'
                          : i === 1
                            ? 'Q / 1技能'
                            : i === 2
                              ? 'W / 2技能'
                              : i === 3
                                ? 'E / 3技能'
                                : 'R / 终极技能';
                      return (
                        <div
                          key={sp.spellId || i}
                          className="flex gap-3 rounded-xl border border-slate-800/90 bg-[#080F1B]/90 p-3.5"
                        >
                          <img
                            src={sp.abilityIconPath}
                            alt={sp.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 shrink-0 rounded-xl border border-[#C89B3C]/45 bg-[#0A1220] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#FBF2DE]">{sp.name}</span>
                              <span className="rounded bg-[#C89B3C]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#F0C869]">
                                {keyLabel}
                              </span>
                              {sp.cdtime && sp.cdtime !== '0' && (
                                <span className="font-num text-[11px] text-slate-400">
                                  CD: {sp.cdtime}s
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                              {cleanOfficialDesc(sp.description)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    {loadingDetail ? '正在加载技能数据...' : '暂无技能数据，可尝试点击右上角同步最新数据。'}
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
