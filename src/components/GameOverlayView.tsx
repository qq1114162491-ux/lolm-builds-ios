import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Snowflake,
  Compass,
  Pin,
  PinOff,
  Maximize2,
  Minimize2,
  Check,
  RefreshCw,
  Copy,
  Sparkles,
  ShieldAlert,
  Plus,
  Trash2,
  Search,
  Coins,
  RotateCcw,
  KeyRound,
  Info,
  Zap,
} from 'lucide-react';
import type {
  BootstrapData,
  CustomBuildRecord,
  ElectronEnvApi,
  Equip,
  Hero,
  RankEntry,
  Rune,
  SavedShareCode,
  ScenarioKey,
  SummonerSkill,
} from '../types/lolm';
import {
  HEXTECH_AUGMENTS,
  SPIRIT_BOND_META,
  type HextechAugment,
  type SpiritBond,
} from '../data/aramAugments';
import { getHeroAramBuild, scoreAugmentForHero } from '../data/aramBuildEngine';
import { getHeroBuilds } from '../data/buildEngine';
import { formatGold } from '../utils/format';
import { EquipIcon } from './EquipPopover';

interface GameOverlayViewProps {
  data: BootstrapData;
  equipMap: Map<string, Equip>;
  runeMap: Map<string, Rune>;
  skillMap: Map<string, SummonerSkill>;
  customBuilds: CustomBuildRecord[];
  shareCodes: SavedShareCode[];
  onSaveShareCode: (rec: SavedShareCode) => void;
  onDeleteShareCode: (id: string) => void;
  initialHeroId?: string;
  initialMode?: 'rift' | 'aram';
  isOverlayWindow: boolean;
  onToggleOverlayWindow: (enabled: boolean) => void;
  onInspectEquip: (equip: Equip) => void;
}

const SCENARIOS: { key: ScenarioKey; label: string }[] = [
  { key: 'heal', label: '多回血' },
  { key: 'ap', label: '多AP' },
  { key: 'tank', label: '多坦克' },
  { key: 'burst', label: '强刺客' },
];

// 根据本局已选核心手游符文，动态给出「实时联动变阵装备建议」
function computeDynamicAugmentAdvice(
  picked: HextechAugment[],
  equipMap: Map<string, Equip>
): { equipId: string; reason: string }[] {
  const tips: { equipId: string; reason: string }[] = [];
  const seen = new Set<string>();
  const add = (equipId: string, reason: string) => {
    if (seen.has(equipId) || !equipMap.has(equipId)) return;
    seen.add(equipId);
    tips.push({ equipId, reason });
  };

  for (const aug of picked) {
    if (aug.id === 'wr-body-refine' || aug.id === 'wr-gigantify') {
      add('2366', `已拿【${aug.name}】→ 优先直奔「心之钢」无限叠血！`);
      add('2378', `已拿【${aug.name}】→ 中后期必补「霸王血铠」血量转巨额攻击力！`);
    } else if (aug.id === 'wr-vulnerability') {
      add('2141', '已拿【易损】→ 优先补「兰德里的苦痛面具」，灼烧伤害全额暴击！');
      add('2180', '已拿【易损】→ 推荐补「残疫」，焦土灼烧可触发暴击！');
    } else if (aug.id === 'wr-ethereal-weapon') {
      add('2242', '已拿【虚幻武器】→ 优先做「破败王者之刃」，技能直接触发百分比破败！');
      add('2151', '已拿【虚幻武器】→ 法系/混伤强推「纳什之牙」，技能附带特效爆发！');
    } else if (aug.id === 'wr-heart-melody' || aug.id === 'wr-endless-heal') {
      add('2155', `已拿【${aug.name}】→ 必做「和音之律」拉满奶盾频率！`);
      add('2118', `已拿【${aug.name}】→ 补「耳语头环」升级歌之权冠放大治疗护盾强度！`);
    } else if (aug.id === 'wr-lightning-strike' || aug.id === 'wr-typhoon') {
      add('2285', `已拿【${aug.name}】→ 优先做「界弓」兼顾超高攻速、双穿与双抗！`);
    } else if (aug.id === 'wr-jeweled-gauntlet') {
      add('2158', '已拿【珠光护手】→ 补「无限法球」让残血技能暴击直接秒杀！');
    } else if (aug.id === 'wr-fury-aura') {
      add('2287', '已拿【愤怒光环】→ 必做「焚天」+「死亡之舞」，一秒一技能站撸回满！');
    }
  }
  return tips.slice(0, 3);
}

export const GameOverlayView: React.FC<GameOverlayViewProps> = ({
  data,
  equipMap,
  runeMap,
  skillMap,
  customBuilds,
  shareCodes,
  onSaveShareCode,
  onDeleteShareCode,
  initialHeroId,
  initialMode = 'aram',
  isOverlayWindow,
  onToggleOverlayWindow,
  onInspectEquip,
}) => {
  const electronEnv = (window as unknown as { electronEnv?: ElectronEnvApi }).electronEnv;
  const isDesktop = Boolean(electronEnv?.isDesktop);

  const [mode, setMode] = useState<'rift' | 'aram'>(initialMode);
  const [heroId, setHeroId] = useState<string>(initialHeroId || '10068');
  const [heroQuery, setHeroQuery] = useState('');

  // Desktop window controls
  const [alwaysOnTop, setAlwaysOnTop] = useState(isOverlayWindow);
  const [opacity, setOpacity] = useState(94);

  // In-game build checklist state
  const [boughtIndices, setBoughtIndices] = useState<number[]>([]);
  const [scenario, setScenario] = useState<ScenarioKey | null>(null);

  // Live 3-Choice Rune ARAM Advisor state
  const [slotQueries, setSlotQueries] = useState<[string, string, string]>(['', '', '']);
  const [slotPickedIds, setSlotPickedIds] = useState<[string, string, string]>(['', '', '']);
  const [focusedSlot, setFocusedSlot] = useState<number | null>(null);
  const [matchPickedAugs, setMatchPickedAugs] = useState<HextechAugment[]>([]);

  // Share code vault state
  const [newCodeLabel, setNewCodeLabel] = useState('');
  const [newCodeText, setNewCodeText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const heroMap = useMemo(() => new Map(data.heroes.map((h) => [h.heroId, h])), [data.heroes]);
  const augMap = useMemo(() => new Map(HEXTECH_AUGMENTS.map((a) => [a.id, a])), []);

  const hero = heroMap.get(heroId) || data.heroes[0];

  const heroOptions = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return data.heroes;
    return data.heroes.filter((h) =>
      `${h.name} ${h.title} ${h.alias} ${h.searchkey}`.toLowerCase().includes(q)
    );
  }, [data.heroes, heroQuery]);

  // Resolve current hero's best rank for Rift mode
  const bestRank = useMemo<RankEntry | undefined>(() => {
    const dan1 = data.rankData['1'] || {};
    let best: RankEntry | undefined;
    for (const list of Object.values(dan1)) {
      const hit = list.find((r) => r.hero_id === hero.heroId);
      if (hit && (!best || Number(hit.strength_level) < Number(best.strength_level))) {
        best = hit;
      }
    }
    return best;
  }, [data.rankData, hero.heroId]);

  const riftPlan = useMemo(
    () => getHeroBuilds(hero, equipMap, bestRank, customBuilds)[0],
    [hero, equipMap, bestRank, customBuilds]
  );

  const aramPlan = useMemo(
    () => getHeroAramBuild(hero, equipMap),
    [hero, equipMap]
  );

  // Active 6-item build sequence (5 items + 3-tier boot)
  const activeCounter =
    mode === 'rift' && scenario && riftPlan?.situationalCounters
      ? riftPlan.situationalCounters.find((c) => c.scenario === scenario)
      : undefined;

  const buildSequence = useMemo(() => {
    const baseFive =
      mode === 'aram'
        ? [...aramPlan.coreItems, ...aramPlan.lateItems]
        : [...(riftPlan?.coreItems || []), ...(riftPlan?.lateItems || [])];

    const itemsWithCounter = baseFive.map((id, idx) =>
      activeCounter && activeCounter.replaceIndex === idx ? activeCounter.equipId : id
    );
    const bootId = mode === 'aram' ? aramPlan.bootUpgrade : riftPlan?.bootUpgrade || '2414';
    return [...itemsWithCounter, bootId].filter((id) => equipMap.has(id));
  }, [mode, aramPlan, riftPlan, activeCounter, equipMap]);

  const nextToBuyIndex = useMemo(() => {
    for (let i = 0; i < buildSequence.length; i++) {
      if (!boughtIndices.includes(i)) return i;
    }
    return -1;
  }, [buildSequence, boughtIndices]);

  // Evaluate the 3 user-entered live ARAM choices
  const liveEvaluations = useMemo(() => {
    const candidates = slotPickedIds
      .map((id, slotIdx) => {
        const aug = augMap.get(id);
        if (!aug) return null;
        return {
          slotIdx,
          aug,
          evalRes: scoreAugmentForHero(hero, aug, aramPlan, matchPickedAugs),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (candidates.length === 0) return { candidates, bestSlotIdx: -1, shouldReroll: false };

    const sorted = [...candidates].sort((a, b) => b.evalRes.score - a.evalRes.score);
    const top = sorted[0];
    return {
      candidates,
      bestSlotIdx: top.evalRes.score >= 70 ? top.slotIdx : -1,
      shouldReroll: candidates.length >= 2 && top.evalRes.score < 70,
    };
  }, [slotPickedIds, augMap, hero, aramPlan, matchPickedAugs]);

  const dynamicGearAdvice = useMemo(
    () => computeDynamicAugmentAdvice(matchPickedAugs, equipMap),
    [matchPickedAugs, equipMap]
  );

  const activeBondCounts = useMemo(() => {
    const m = new Map<SpiritBond, number>();
    for (const a of matchPickedAugs) m.set(a.bond, (m.get(a.bond) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [matchPickedAugs]);

  const heroShareCodes = useMemo(
    () => shareCodes.filter((c) => c.heroId === hero.heroId),
    [shareCodes, hero.heroId]
  );

  const handleHeroSwitch = (newHeroId: string) => {
    setHeroId(newHeroId);
    setBoughtIndices([]);
    setScenario(null);
    setSlotQueries(['', '', '']);
    setSlotPickedIds(['', '', '']);
    setMatchPickedAugs([]);
  };

  const toggleBought = (idx: number) => {
    setBoughtIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleSelectSlotAugment = (slotIdx: number, aug: HextechAugment) => {
    const nextIds: [string, string, string] = [...slotPickedIds] as [string, string, string];
    const nextQ: [string, string, string] = [...slotQueries] as [string, string, string];
    nextIds[slotIdx] = aug.id;
    nextQ[slotIdx] = aug.name;
    setSlotPickedIds(nextIds);
    setSlotQueries(nextQ);
    setFocusedSlot(null);
  };

  const handleLockAugmentIntoMatch = (aug: HextechAugment) => {
    if (matchPickedAugs.length >= 5 || matchPickedAugs.some((a) => a.id === aug.id)) return;
    setMatchPickedAugs((prev) => [...prev, aug]);
    setSlotQueries(['', '', '']);
    setSlotPickedIds(['', '', '']);
  };

  const handleFillSampleRound = () => {
    const pool = [...HEXTECH_AUGMENTS]
      .filter((a) => !matchPickedAugs.some((p) => p.id === a.id))
      .sort(() => Math.random() - 0.5);
    // Guarantee at least one matching or interesting option
    const recId =
      aramPlan.recommendedAugments.prismatic.find((id) => !matchPickedAugs.some((p) => p.id === id)) ||
      aramPlan.recommendedAugments.gold.find((id) => !matchPickedAugs.some((p) => p.id === id));
    const recAug = recId ? augMap.get(recId) : undefined;
    const trio = recAug
      ? [recAug, ...pool.filter((a) => a.id !== recAug.id).slice(0, 2)].sort(() => Math.random() - 0.5)
      : pool.slice(0, 3);
    if (trio.length === 3) {
      setSlotPickedIds([trio[0].id, trio[1].id, trio[2].id]);
      setSlotQueries([trio[0].name, trio[1].name, trio[2].name]);
    }
  };

  const handleCopyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyQuickPrep = () => {
    const names = buildSequence.map((id) => equipMap.get(id)?.name).filter(Boolean).join(' → ');
    const spells = (mode === 'aram' ? aramPlan.spells : riftPlan?.spells || [])
      .map((sid) => skillMap.get(sid)?.name)
      .filter(Boolean)
      .join(' + ');
    let summary = '';
    if (mode === 'aram') {
      const augs = [
        ...aramPlan.recommendedAugments.prismatic.slice(0, 2),
        ...aramPlan.recommendedAugments.gold.slice(0, 2),
      ]
        .map((id) => augMap.get(id)?.name)
        .filter(Boolean)
        .join(' / ');
      summary = `【LOLM符文大乱斗备战】${hero.name}\n出装：${names}\n必拿强化：${augs}\n技能：${spells}`;
    } else if (riftPlan) {
      const runes = [
        riftPlan.runes.keystone,
        ...riftPlan.runes.primary,
        riftPlan.runes.secondary,
      ]
        .map((id) => runeMap.get(id)?.name)
        .filter(Boolean)
        .join(' / ');
      summary = `【LOLM 5v5备战】${hero.name}(${riftPlan.lane})\n出装：${names}\n符文：${runes}\n技能：${spells}`;
    }
    handleCopyText(summary, 'quick-prep');
  };

  const handleAddShareCode = () => {
    const code = newCodeText.trim();
    if (!code) return;
    onSaveShareCode({
      id: `code-${Date.now()}`,
      heroId: hero.heroId,
      mode,
      label: newCodeLabel.trim() || `${hero.name} ${mode === 'aram' ? '符文大乱斗' : '5v5'}备战码`,
      code,
      updatedAt: new Date().toLocaleDateString('zh-CN'),
    });
    setNewCodeLabel('');
    setNewCodeText('');
  };

  const handlePinToggle = async () => {
    const next = !alwaysOnTop;
    setAlwaysOnTop(next);
    await electronEnv?.setAlwaysOnTop?.(next);
  };

  const handleOpacityChange = async (val: number) => {
    setOpacity(val);
    await electronEnv?.setOpacity?.(val / 100);
  };

  return (
    <div className={`space-y-4 pb-20 md:pb-10 ${isOverlayWindow ? 'max-w-[420px] mx-auto' : ''}`}>
      {/* Companion Top Control Bar */}
      <section className="hex-card rounded-2xl p-3.5 sm:p-4 space-y-3 border-[#0AC8B9]/35">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0AC8B9]/30 to-fuchsia-500/25 border border-[#0AC8B9]/50">
              <Crosshair className="h-4 w-4 text-[#6BF5E8]" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-white leading-tight">
                游戏内极速伴侣浮窗
              </h1>
              <p className="text-[11px] text-slate-400">
                {isDesktop
                  ? '全局热键 Alt+Q 秒呼出/隐藏 · Alt+W 切换迷你浮窗'
                  : '贴边伴侣视图 · 桌面端(.exe)支持游戏上层置顶半透明悬浮'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {isDesktop && (
              <>
                <button
                  type="button"
                  onClick={handlePinToggle}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    alwaysOnTop
                      ? 'border-[#0AC8B9] bg-[#0AC8B9]/20 text-[#72F7EA]'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                  title="窗口始终置顶于游戏画面上方"
                >
                  {alwaysOnTop ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
                  <span>{alwaysOnTop ? '已置顶' : '置顶'}</span>
                </button>
                <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#070B12] px-2 py-1 text-[11px] text-slate-300">
                  <span>透明</span>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={opacity}
                    onChange={(e) => handleOpacityChange(Number(e.target.value))}
                    className="w-14 accent-[#0AC8B9] cursor-pointer"
                  />
                  <span className="font-num w-7 text-right">{opacity}%</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleOverlayWindow(!isOverlayWindow)}
                  className="flex items-center gap-1 rounded-lg border border-[#C89B3C]/55 bg-[#C89B3C]/18 px-2.5 py-1 text-xs font-bold text-[#FCE3A6] hover:bg-[#C89B3C]/28 cursor-pointer"
                >
                  {isOverlayWindow ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
                  <span>{isOverlayWindow ? '恢复大屏' : '缩成游戏浮窗'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Hero Lock + Mode Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <img
              src={hero.avatar}
              alt={hero.name}
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-xl border-2 border-[#C89B3C]/65 object-cover"
            />
            <div className="relative w-24 shrink-0">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="搜英雄"
                className="w-full rounded-lg border border-slate-700 bg-[#070B12] py-1.5 pl-7 pr-2 text-xs text-white focus:border-[#0AC8B9] focus:outline-none"
              />
            </div>
            <select
              value={heroId}
              onChange={(e) => handleHeroSwitch(e.target.value)}
              className="flex-1 min-w-0 rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-xs sm:text-sm font-bold text-[#FCF4E3] focus:border-[#0AC8B9] focus:outline-none cursor-pointer"
            >
              {heroOptions.map((h) => (
                <option key={h.heroId} value={h.heroId} className="bg-[#0B1320]">
                  {h.name} · {h.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#070B12] p-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode('aram');
                setBoughtIndices([]);
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                mode === 'aram'
                  ? 'bg-gradient-to-r from-fuchsia-500/35 to-cyan-500/25 text-white border border-fuchsia-400/60'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              <span>符文大乱斗</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('rift');
                setBoughtIndices([]);
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                mode === 'rift'
                  ? 'bg-[#C89B3C]/28 text-[#FFF0CA] border border-[#C89B3C]/60'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>5v5 峡谷</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Responsive Layout: Stacks cleanly in narrow 400px overlay, 2-column on wide screen */}
      <div className={`grid gap-4 ${isOverlayWindow ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
        {/* LEFT / TOP: Live 3-Choice Rune ARAM Advisor (in ARAM mode) OR 5v5 Quick Rune Sheet */}
        <section className={isOverlayWindow ? '' : 'lg:col-span-7 space-y-4'}>
          {mode === 'aram' ? (
            <div className="hex-card rounded-2xl p-4 space-y-3.5 border-fuchsia-400/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-fuchsia-300" />
                    <span>局内「三选一」秒查选符文助手</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    游戏弹出 3 张符文时，在下方各敲 1~2 个字秒出「闭眼拿哪张」与是否该刷新！
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFillSampleRound}
                  className="flex items-center gap-1 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>试一轮示例</span>
                </button>
              </div>

              {/* 3 Instant Autocomplete Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[0, 1, 2].map((slotIdx) => {
                  const q = slotQueries[slotIdx].trim().toLowerCase();
                  const pickedAug = augMap.get(slotPickedIds[slotIdx]);
                  const matches = HEXTECH_AUGMENTS.filter((a) =>
                    q
                      ? `${a.name} ${a.category} ${SPIRIT_BOND_META[a.bond].name}`.toLowerCase().includes(q)
                      : true
                  ).slice(0, 6);
                  const evalItem = liveEvaluations.candidates.find((c) => c.slotIdx === slotIdx);
                  const isWinner = liveEvaluations.bestSlotIdx === slotIdx;

                  return (
                    <div
                      key={slotIdx}
                      className={`relative rounded-xl border p-2.5 transition-all ${
                        isWinner
                          ? 'border-amber-300 bg-amber-500/12 ring-1 ring-amber-300/60'
                          : 'border-slate-800 bg-[#080F1B]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-bold text-slate-400">卡位 {slotIdx + 1}</span>
                        {evalItem && (
                          <span
                            className={`font-num font-extrabold ${
                              evalItem.evalRes.grade === 'S+'
                                ? 'text-amber-300'
                                : evalItem.evalRes.grade === 'S'
                                  ? 'text-cyan-300'
                                  : evalItem.evalRes.grade === 'A'
                                    ? 'text-sky-300'
                                    : 'text-slate-400'
                            }`}
                          >
                            {isWinner ? '👑 推荐拿 · ' : ''}
                            {evalItem.evalRes.grade}
                          </span>
                        )}
                      </div>

                      <input
                        type="text"
                        value={slotQueries[slotIdx]}
                        onFocus={() => setFocusedSlot(slotIdx)}
                        onBlur={() => setTimeout(() => setFocusedSlot((cur) => (cur === slotIdx ? null : cur)), 160)}
                        onChange={(e) => {
                          const val = e.target.value;
                          const nextQ: [string, string, string] = [...slotQueries] as [string, string, string];
                          nextQ[slotIdx] = val;
                          setSlotQueries(nextQ);
                          if (!val.trim()) {
                            const nextIds: [string, string, string] = [...slotPickedIds] as [string, string, string];
                            nextIds[slotIdx] = '';
                            setSlotPickedIds(nextIds);
                          }
                        }}
                        placeholder="敲关键字 如 锻/易/台/飞"
                        className="w-full rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-xs font-semibold text-white placeholder-slate-500 focus:border-fuchsia-400 focus:outline-none"
                      />

                      {/* Instant dropdown */}
                      {focusedSlot === slotIdx && matches.length > 0 && (
                        <div className="absolute left-0 right-0 top-[72px] z-30 max-h-48 overflow-y-auto rounded-xl border border-fuchsia-400/50 bg-[#0A1324] p-1 shadow-2xl">
                          {matches.map((aug) => (
                            <button
                              key={aug.id}
                              type="button"
                              onMouseDown={() => handleSelectSlotAugment(slotIdx, aug)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-fuchsia-500/20 cursor-pointer"
                            >
                              <span className="font-semibold text-white truncate">{aug.name}</span>
                              <span
                                className="shrink-0 text-[10px] font-bold"
                                style={{ color: SPIRIT_BOND_META[aug.bond].color }}
                              >
                                {SPIRIT_BOND_META[aug.bond].name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {pickedAug && evalItem && (
                        <div className="mt-2 space-y-1.5">
                          <p className="text-[11px] leading-snug text-slate-300 line-clamp-2">
                            {evalItem.evalRes.reason}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleLockAugmentIntoMatch(pickedAug)}
                            className={`w-full rounded-lg py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                              isWinner
                                ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950'
                                : 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                            }`}
                          >
                            ✓ 我选了这张（记入本局）
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Instant Decision Verdict Banner */}
              {liveEvaluations.candidates.length > 0 && (
                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    liveEvaluations.shouldReroll
                      ? 'border-rose-400/50 bg-rose-500/12 text-rose-100'
                      : 'border-amber-300/55 bg-gradient-to-r from-amber-500/18 to-fuchsia-500/12 text-amber-100'
                  }`}
                >
                  {liveEvaluations.shouldReroll ? (
                    <div className="flex items-center gap-2 font-bold">
                      <RefreshCw className="h-4 w-4 text-rose-300 shrink-0" />
                      <span>
                        本轮已填入的符文与【{hero.name}】契合度均偏低（B 级），<strong>建议直接使用游戏内刷新次数！</strong>
                      </span>
                    </div>
                  ) : liveEvaluations.bestSlotIdx >= 0 ? (
                    (() => {
                      const win = liveEvaluations.candidates.find(
                        (c) => c.slotIdx === liveEvaluations.bestSlotIdx
                      )!;
                      return (
                        <div>
                          <div className="font-extrabold text-sm text-amber-300">
                            👑 决策建议：直接拿【{win.aug.name}】（契合度 {win.evalRes.grade} ·{' '}
                            {SPIRIT_BOND_META[win.aug.bond].name}）
                          </div>
                          <p className="mt-1 text-slate-200">{win.evalRes.reason}</p>
                        </div>
                      );
                    })()
                  ) : null}
                </div>
              )}

              {/* Match Picked Augments + Live Dynamic Gear Linkage */}
              <div className="border-t border-slate-800/80 pt-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-300">
                    本局已记录强化 ({matchPickedAugs.length}/5)
                  </span>
                  {matchPickedAugs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMatchPickedAugs([])}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>清空本局</span>
                    </button>
                  )}
                </div>

                {matchPickedAugs.length === 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] text-slate-500">本英雄必拿优先参考：</span>
                    {[
                      ...aramPlan.recommendedAugments.prismatic.slice(0, 2),
                      ...aramPlan.recommendedAugments.gold.slice(0, 2),
                    ].map((aid) => {
                      const a = augMap.get(aid);
                      if (!a) return null;
                      return (
                        <span
                          key={aid}
                          className="rounded-md border border-fuchsia-400/40 bg-fuchsia-500/12 px-2 py-0.5 text-[11px] font-semibold text-fuchsia-200"
                        >
                          {a.name}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {matchPickedAugs.map((a, idx) => (
                        <span
                          key={a.id}
                          className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/50 bg-fuchsia-500/18 px-2 py-1 text-[11px] font-bold text-white"
                        >
                          <span className="text-cyan-300 font-num">#{idx + 1}</span>
                          <span>{a.name}</span>
                        </span>
                      ))}
                    </div>
                    {activeBondCounts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {activeBondCounts.map(([bk, count]) => (
                          <span
                            key={bk}
                            style={{
                              color: SPIRIT_BOND_META[bk].color,
                              backgroundColor: SPIRIT_BOND_META[bk].bg,
                            }}
                            className="rounded px-2 py-0.5 text-[10px] font-bold"
                          >
                            {SPIRIT_BOND_META[bk].name} ×{count} {count >= 2 ? '★羁绊激活' : ''}
                          </span>
                        ))}
                      </div>
                    )}
                    {dynamicGearAdvice.length > 0 && (
                      <div className="rounded-xl border border-[#0AC8B9]/40 bg-[#0AC8B9]/10 p-2.5 space-y-2">
                        <div className="text-[11px] font-bold text-[#75FAF0]">
                          ⚡ 已根据本局所选符文动态联动调整推荐装备：
                        </div>
                        {dynamicGearAdvice.map((tip) => (
                          <div key={tip.equipId} className="flex items-center gap-2 text-xs text-slate-200">
                            <EquipIcon
                              equip={equipMap.get(tip.equipId)}
                              size="xs"
                              onInspect={onInspectEquip}
                            />
                            <span>{tip.reason}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : (
            /* 5v5 Quick Rune & Skill Strip */
            riftPlan && (
              <div className="hex-card rounded-2xl p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#F0C869]" />
                    <h2 className="text-sm sm:text-base font-extrabold text-[#FCF4E3]">
                      5v5 一眼照抄符文与加点（{riftPlan.lane}）
                    </h2>
                  </div>
                  <span className="rounded-md border border-[#C89B3C]/45 bg-[#C89B3C]/15 px-2 py-0.5 text-xs font-bold text-[#FCE3A6]">
                    主 {riftPlan.skillOrder.maxFirst} 副 {riftPlan.skillOrder.maxSecond}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {[
                    riftPlan.runes.keystone,
                    ...riftPlan.runes.primary,
                    riftPlan.runes.secondary,
                  ].map((rid, idx) => {
                    const r = runeMap.get(rid);
                    if (!r) return null;
                    return (
                      <div
                        key={`${rid}-${idx}`}
                        title={r.detailInfo || r.description}
                        className="flex flex-col items-center rounded-xl border border-slate-800 bg-[#080F1B] p-2 text-center"
                      >
                        <img
                          src={r.iconPath}
                          alt={r.name}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 object-contain"
                        />
                        <span className="mt-1 w-full truncate text-[11px] font-bold text-[#EFE5CF]">
                          {r.name}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {idx === 0 ? '基石' : idx === 4 ? '副系' : `主${idx}`}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080F1B] px-3 py-2 text-xs">
                  <span className="text-slate-400">推荐召唤师技能：</span>
                  <div className="flex items-center gap-2">
                    {riftPlan.spells.map((sid) => {
                      const sk = skillMap.get(sid);
                      return sk ? (
                        <span key={sid} className="inline-flex items-center gap-1.5 font-bold text-white">
                          <img src={sk.iconPath} alt={sk.name} referrerPolicy="no-referrer" className="h-6 w-6 rounded" />
                          {sk.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>
            )
          )}

          {/* In-game Build Progress Checklist */}
          <div className="hex-card rounded-2xl p-4 space-y-3.5 mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#FCF4E3]">
                  局内一步一装进度（点击已买装备打钩）
                </h2>
                {nextToBuyIndex >= 0 ? (
                  <p className="text-xs text-[#66F2E5] font-semibold mt-0.5 flex items-center gap-1">
                    <Coins className="h-3.5 w-3.5 text-[#F5CB69]" />
                    <span>
                      下一件建议购买：【{equipMap.get(buildSequence[nextToBuyIndex])?.name}】（
                      {formatGold(equipMap.get(buildSequence[nextToBuyIndex])?.price || 0)}g）
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-emerald-400 font-bold mt-0.5">✓ 已达成六神毕业！</p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBoughtIndices([])}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                >
                  重置进度
                </button>
                <button
                  type="button"
                  onClick={handleCopyQuickPrep}
                  className="flex items-center gap-1 rounded-lg border border-[#C89B3C]/50 bg-[#C89B3C]/15 px-2.5 py-1 text-[11px] font-bold text-[#FCE3A6] hover:bg-[#C89B3C]/25 cursor-pointer"
                >
                  {copiedId === 'quick-prep' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === 'quick-prep' ? '已复制' : '复制备战单'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {buildSequence.map((eid, idx) => {
                const eq = equipMap.get(eid);
                const bought = boughtIndices.includes(idx);
                const isNext = idx === nextToBuyIndex;
                return (
                  <div
                    key={`${eid}-${idx}`}
                    onClick={() => toggleBought(idx)}
                    className={`relative flex flex-col items-center rounded-xl border p-2 transition-all cursor-pointer ${
                      bought
                        ? 'border-emerald-500/45 bg-emerald-500/10 opacity-55'
                        : isNext
                          ? 'border-[#0AC8B9] bg-[#0AC8B9]/15 ring-2 ring-[#0AC8B9]/40 shadow-[0_0_16px_rgba(10,200,185,0.28)]'
                          : 'border-slate-800 bg-[#080F1B] hover:border-[#C89B3C]/50'
                    }`}
                  >
                    {isNext && !bought && (
                      <span className="absolute -top-2 rounded-full bg-[#0AC8B9] px-1.5 py-0 text-[9px] font-extrabold text-slate-950">
                        下一件
                      </span>
                    )}
                    {bought && (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                    <EquipIcon equip={eq} size="sm" onInspect={onInspectEquip} />
                    <span className="mt-1.5 w-full truncate text-center text-[11px] font-semibold text-[#EFE5CF]">
                      {eq?.name}
                    </span>
                    <span className="font-num text-[10px] font-bold text-[#C89B3C]">
                      {formatGold(eq?.price || 0)}g
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Quick Counter Switcher (5v5) OR 100g Potions (ARAM) */}
            {mode === 'rift' ? (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-3">
                <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300 mr-1">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  克制换装：
                </span>
                {SCENARIOS.map((sc) => (
                  <button
                    key={sc.key}
                    type="button"
                    onClick={() => setScenario(scenario === sc.key ? null : sc.key)}
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      scenario === sc.key
                        ? 'border-[#0AC8B9] bg-[#0AC8B9]/20 text-[#72F7EA]'
                        : 'border-slate-700 bg-[#070B12] text-slate-300'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
                {activeCounter && (
                  <p className="w-full mt-1.5 text-[11px] text-[#78F7EB]">
                    → 已替换第 {activeCounter.replaceIndex + 1} 件为【{equipMap.get(activeCounter.equipId)?.name}】：{activeCounter.reason}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-fuchsia-300">100g 药剂：</span>
                  {aramPlan.recommendedPotions.map((pid) => (
                    <EquipIcon key={pid} equip={equipMap.get(pid)} size="xs" onInspect={onInspectEquip} />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">技能：</span>
                  {aramPlan.spells.map((sid) => {
                    const sk = skillMap.get(sid);
                    return sk ? (
                      <img key={sid} src={sk.iconPath} alt={sk.name} title={sk.name} referrerPolicy="no-referrer" className="h-6 w-6 rounded border border-cyan-400/50" />
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT / BOTTOM: Official Game Prep Share-Code Vault + Compliance Guide */}
        <section className={`${isOverlayWindow ? '' : 'lg:col-span-5'} space-y-4`}>
          <div className="hex-card rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#F0C869]" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#FCF4E3]">
                游戏内「官方备战分享码」收纳箱
              </h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              将游戏内「备战 → 分享」或国服大神/主播的官方出装码、符文大乱斗局外预设码存到这里，开局前点一下即可<strong>一键复制 → 进游戏“备战 → 导入”秒生效</strong>！
            </p>

            {/* Add Code Form */}
            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#080F1B] p-3">
              <input
                type="text"
                value={newCodeLabel}
                onChange={(e) => setNewCodeLabel(e.target.value)}
                placeholder={`备注（如：${hero.name} 国一榜首出装码）`}
                className="w-full rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#C89B3C] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCodeText}
                  onChange={(e) => setNewCodeText(e.target.value)}
                  placeholder="粘贴官方备战分享码 / 符文预设码..."
                  className="flex-1 rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-xs text-[#72F7EA] placeholder-slate-500 focus:border-[#C89B3C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddShareCode}
                  className="flex items-center gap-1 rounded-lg border border-[#C89B3C] bg-[#C89B3C]/22 px-3 py-1.5 text-xs font-bold text-[#FCE3A6] hover:bg-[#C89B3C]/35 cursor-pointer shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>存入</span>
                </button>
              </div>
            </div>

            {/* Saved Codes List */}
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {heroShareCodes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 py-5 text-center text-xs text-slate-500">
                  暂未给【{hero.name}】保存官方备战分享码
                </div>
              ) : (
                heroShareCodes.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#080F1B] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#FBF2DE] truncate">{rec.label}</div>
                      <div className="font-mono text-[11px] text-[#0AC8B9] truncate">{rec.code}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(rec.code, rec.id)}
                      className="flex items-center gap-1 rounded-lg border border-[#0AC8B9]/50 bg-[#0AC8B9]/15 px-2.5 py-1 text-[11px] font-bold text-[#75FAF0] hover:bg-[#0AC8B9]/25 cursor-pointer shrink-0"
                    >
                      {copiedId === rec.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === rec.id ? '已复制' : '一键复制'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteShareCode(rec.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                      title="删除"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Green Compliance & In-game usage tip */}
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-3.5 text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-emerald-300">
              <Info className="h-4 w-4 shrink-0" />
              <span>绿色合规伴侣说明（零封号风险）</span>
            </div>
            <p className="text-[11px] text-slate-300">
              本伴侣仅作纯桌面置顶参考与决策辅助，<strong>不注入游戏内存、不模拟点击操控客户端</strong>，完全符合《英雄联盟手游》安全规范；电脑模拟器/应用宝游玩时按 <kbd className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-cyan-200">Alt+Q</kbd> 可秒呼出半透明浮窗实时对照出装选符文。
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
