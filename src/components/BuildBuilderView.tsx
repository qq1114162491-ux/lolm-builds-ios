import React, { useEffect, useMemo, useState } from 'react';
import {
  Hammer,
  Save,
  Trash2,
  RotateCcw,
  Search,
  Coins,
  CheckCircle2,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type {
  BootstrapData,
  BuildPlan,
  CustomBuildRecord,
  Equip,
  Hero,
  HeroDetailData,
  Rune,
} from '../types/lolm';
import { EQUIP_TYPE_LABEL, formatGold, parseEquipStats } from '../utils/format';
import { loadHeroDetailPayload } from '../utils/officialClient';
import { EquipImage } from './EquipPopover';

interface BuildBuilderViewProps {
  data: BootstrapData;
  equipMap: Map<string, Equip>;
  runeMap: Map<string, Rune>;
  customBuilds: CustomBuildRecord[];
  onSaveCustomBuild: (record: CustomBuildRecord) => void;
  onDeleteCustomBuild: (id: string) => void;
  initialHero?: Hero | null;
  initialPlan?: BuildPlan | null;
}

export const BuildBuilderView: React.FC<BuildBuilderViewProps> = ({
  data,
  equipMap,
  runeMap,
  customBuilds,
  onSaveCustomBuild,
  onDeleteCustomBuild,
  initialHero,
  initialPlan,
}) => {
  const [heroId, setHeroId] = useState<string>(initialHero?.heroId || '10071'); // Darius default
  const [heroSearch, setHeroSearch] = useState('');
  const [level, setLevel] = useState(15);
  const [title, setTitle] = useState('我的 7.3 专属上分方案');
  const [lane, setLane] = useState('上单');
  const [note, setNote] = useState('');
  const [items, setItems] = useState<string[]>(['2244', '2350', '2346', '2257', '2362']);
  const [bootId, setBootId] = useState<string>('2414');
  const [keystoneId, setKeystoneId] = useState<string>('572112001');
  const [primaryRunes, setPrimaryRunes] = useState<string[]>([
    '572414001',
    '572220001',
    '572221001',
  ]);
  const [secondaryRune, setSecondaryRune] = useState<string>('572312001');
  const [spells, setSpells] = useState<[string, string]>(['81090101', '81100101']);

  const [pickerTab, setPickerTab] = useState<'items' | 'boots' | 'runes' | 'saved'>('items');
  const [itemTypeFilter, setItemTypeFilter] = useState('all');
  const [itemQuery, setItemQuery] = useState('');
  const [heroDetail, setHeroDetail] = useState<HeroDetailData | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  // Import from hero detail if passed
  useEffect(() => {
    if (initialHero && initialPlan) {
      setHeroId(initialHero.heroId);
      setTitle(`${initialPlan.title} · 魔改版`);
      setLane(initialPlan.lane);
      setNote(initialPlan.summary);
      setItems([...initialPlan.coreItems, ...initialPlan.lateItems].slice(0, 5));
      setBootId(initialPlan.bootUpgrade || initialPlan.bootMid || '2414');
      setKeystoneId(initialPlan.runes.keystone);
      setPrimaryRunes([...initialPlan.runes.primary]);
      setSecondaryRune(initialPlan.runes.secondary);
      setSpells([...initialPlan.spells]);
    }
  }, [initialHero, initialPlan]);

  // Load real hero base & growth stats
  useEffect(() => {
    let cancelled = false;
    loadHeroDetailPayload(heroId)
      .then((d) => {
        if (!cancelled) setHeroDetail(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [heroId]);

  const currentHero = useMemo(
    () => data.heroes.find((h) => h.heroId === heroId) || data.heroes[0],
    [data.heroes, heroId]
  );

  const filteredHeroOptions = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    if (!q) return data.heroes;
    return data.heroes.filter((h) =>
      `${h.name} ${h.title} ${h.alias} ${h.searchkey}`.toLowerCase().includes(q)
    );
  }, [data.heroes, heroSearch]);

  const nonBootHighEquips = useMemo(() => {
    const q = itemQuery.trim().toLowerCase();
    return data.equips
      .filter((e) => e.level === '高级' && e.type !== 'Active' && e.type !== 'Recommend')
      .filter((e) => (itemTypeFilter === 'all' ? true : e.type === itemTypeFilter))
      .filter((e) =>
        q ? `${e.name} ${(e.description || []).join(' ')}`.toLowerCase().includes(q) : true
      )
      .sort((a, b) => b.price - a.price);
  }, [data.equips, itemTypeFilter, itemQuery]);

  const bootEquips = useMemo(
    () =>
      data.equips
        .filter((e) => e.type === 'Active' && (e.level === '高级' || e.level === '中级'))
        .sort((a, b) => b.price - a.price),
    [data.equips]
  );

  const keystones = useMemo(
    () => data.runes.filter((r) => r.type === 'RUNE_PATH_KEY_STONE'),
    [data.runes]
  );
  const subRunes = useMemo(
    () => data.runes.filter((r) => r.type !== 'RUNE_PATH_KEY_STONE'),
    [data.runes]
  );

  // Compute live combined combat panel at selected level
  const computedPanel = useMemo(() => {
    const base = heroDetail?.stats || {
      hp: 650,
      hpperlevel: 105,
      mp: 350,
      mpperlevel: 40,
      attack: 64,
      attackperlevel: 3.8,
      armor: 36,
      armorperlevel: 4.2,
      spellblock: 32,
      spellblockperlevel: 1.3,
      movespeed: 345,
      attackspeed: 0.68,
      attackspeedperlevel: 2.5,
    };

    const norm = (val: number, div: number) => (val > 2000 ? val / div : val);
    const lvDelta = Math.max(0, level - 1);
    let hp = norm(base.hp, 10000) + norm(base.hpperlevel, 10000) * lvDelta;
    let ad = norm(base.attack, 10000) + norm(base.attackperlevel, 10000) * lvDelta;
    let ap = 0;
    let armor = norm(base.armor, 10000) + norm(base.armorperlevel, 10000) * lvDelta;
    let mr = norm(base.spellblock, 10000) + norm(base.spellblockperlevel, 10000) * lvDelta;
    let moveSpeed = norm(base.movespeed, 100);
    let moveRate = 0;
    const baseAS = base.attackspeed > 10 ? 0.625 * (1 + base.attackspeed / 10000) : base.attackspeed;
    const asGrowth = base.attackspeedperlevel > 20 ? base.attackspeedperlevel / 40 : base.attackspeedperlevel;
    let asBonusPct = asGrowth * lvDelta;
    let crit = 0;
    let haste = 0;
    let totalGold = 0;
    let hasDeathcap = false;

    const allEquipped = [...items, bootId].filter(Boolean);
    for (const id of allEquipped) {
      const eq = equipMap.get(id);
      if (!eq) continue;
      if (eq.equipId === '2145') hasDeathcap = true;
      totalGold += eq.price;
      const st = parseEquipStats(eq);
      hp += st.hp;
      ad += st.ad;
      ap += st.ap;
      armor += st.armor;
      mr += st.mr;
      moveSpeed += st.moveSpeed;
      moveRate += st.moveRate;
      asBonusPct += st.attackSpeed;
      crit += st.critRate;
      haste += st.abilityHaste;
    }

    if (hasDeathcap) {
      ap = ap * 1.3;
    }

    const finalMove = Math.round(moveSpeed * (1 + moveRate / 100));
    const finalAS = Math.min(2.5, baseAS * (1 + asBonusPct / 100));
    const cdrPct = Math.round((haste / (100 + haste)) * 100);

    return {
      hp: Math.round(hp),
      ad: Math.round(ad),
      ap: Math.round(ap),
      armor: Math.round(armor),
      mr: Math.round(mr),
      moveSpeed: finalMove,
      attackSpeed: finalAS.toFixed(2),
      crit: Math.min(100, Math.round(crit)),
      haste: Math.round(haste),
      cdrPct,
      totalGold,
    };
  }, [heroDetail, level, items, bootId, equipMap]);

  const handleAddItem = (id: string) => {
    if (items.includes(id)) return;
    if (items.length < 5) {
      setItems([...items, id]);
    } else {
      setItems([...items.slice(0, 4), id]);
    }
  };

  const handleRemoveItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    const rec: CustomBuildRecord = {
      id: `custom-${Date.now()}`,
      heroId,
      title: title.trim() || `${currentHero.name} 自定义方案`,
      lane,
      note: note.trim(),
      items,
      bootId,
      runes: {
        keystone: keystoneId,
        primary: primaryRunes,
        secondary: secondaryRune,
      },
      spells,
      updatedAt: new Date().toLocaleDateString('zh-CN'),
    };
    onSaveCustomBuild(rec);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const loadRecord = (rec: CustomBuildRecord) => {
    setHeroId(rec.heroId);
    setTitle(rec.title);
    setLane(rec.lane);
    setNote(rec.note);
    setItems(rec.items);
    setBootId(rec.bootId);
    setKeystoneId(rec.runes.keystone);
    setPrimaryRunes(rec.runes.primary);
    setSecondaryRune(rec.runes.secondary);
    setSpells(rec.spells);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-10">
      {/* Header */}
      <section className="hex-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Hammer className="h-5 w-5 text-[#F5C76B]" />
            <h1 className="text-xl font-extrabold text-[#FCF4E3]">自定义出装工坊 · 实时属性计算器</h1>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            自由搭配 7.3 最新六神装与符文，按官方 1-15 级成长系数实时计算面板数值；保存后自动同步到对应英雄出装页！
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setItems([]);
              setNote('');
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>清空装备</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-xl border border-[#C89B3C] bg-gradient-to-r from-[#C89B3C]/30 to-[#C89B3C]/15 px-4 py-2 text-xs font-bold text-[#FFF0CA] hover:from-[#C89B3C]/45 shadow-[0_0_18px_rgba(200,155,60,0.22)] transition-all cursor-pointer"
          >
            {savedToast ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>已保存到本地</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>保存此出装方案</span>
              </>
            )}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Workbench */}
        <section className="lg:col-span-6 space-y-4">
          {/* Hero & Metadata */}
          <div className="hex-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={currentHero?.avatar}
                alt={currentHero?.name}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl border-2 border-[#C89B3C]/70 object-cover"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="搜英雄..."
                    className="w-28 rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#C89B3C] focus:outline-none"
                  />
                  <select
                    value={heroId}
                    onChange={(e) => setHeroId(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-sm font-bold text-[#FBF2DE] focus:border-[#C89B3C] focus:outline-none cursor-pointer"
                  >
                    {filteredHeroOptions.map((h) => (
                      <option key={h.heroId} value={h.heroId} className="bg-[#0B1320]">
                        {h.name} · {h.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="方案名称"
                    className="flex-1 rounded-lg border border-slate-700 bg-[#070B12] px-2.5 py-1.5 text-xs text-[#F0E6D2] focus:border-[#C89B3C] focus:outline-none"
                  />
                  <select
                    value={lane}
                    onChange={(e) => setLane(e.target.value)}
                    className="w-24 rounded-lg border border-slate-700 bg-[#070B12] px-2 py-1.5 text-xs text-[#5CEEE0] focus:outline-none"
                  >
                    {['上单', '打野', '中路', '下路', '辅助'].map((l) => (
                      <option key={l} value={l} className="bg-[#0B1320]">
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="选填：写下你的打法思路、出装顺序或克制心得..."
              className="w-full rounded-xl border border-slate-800 bg-[#070B12] px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-[#C89B3C] focus:outline-none"
            />
          </div>

          {/* 6 Slots: 5 items + 1 Boot */}
          <div className="hex-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-[#FBF2DE]">装备栏（5大件 + 1鞋履）</span>
              <span className="flex items-center gap-1 font-num text-sm font-bold text-[#F5CB69]">
                <Coins className="h-4 w-4" />
                {formatGold(computedPanel.totalGold)}g
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: 5 }, (_, idx) => {
                const eq = equipMap.get(items[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => eq && handleRemoveItem(idx)}
                    title={eq ? `${eq.name} - 点击移除` : '点击右侧装备栏添加'}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center overflow-hidden transition-all cursor-pointer ${
                      eq
                        ? 'border-[#C89B3C]/65 bg-[#080F1B] hover:border-rose-400'
                        : 'border-dashed border-slate-700 bg-[#070B12] text-slate-600'
                    }`}
                  >
                    {eq ? (
                      <EquipImage equip={eq} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[11px]">槽{idx + 1}</span>
                    )}
                  </button>
                );
              })}

              {/* Boot slot */}
              {(() => {
                const boot = equipMap.get(bootId);
                return (
                  <button
                    type="button"
                    onClick={() => setPickerTab('boots')}
                    title={boot ? `${boot.name} - 点击切换鞋履` : '选择鞋履'}
                    className="relative aspect-square rounded-xl border-2 border-[#0AC8B9]/70 bg-[#080F1B] overflow-hidden cursor-pointer"
                  >
                    {boot ? (
                      <>
                        <img
                          src={boot.iconPath}
                          alt={boot.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[9px] text-[#6BF5E8] font-bold">
                          鞋履
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] text-[#0AC8B9]">选鞋</span>
                    )}
                  </button>
                );
              })()}
            </div>

            {/* Selected Runes mini bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">符文：</span>
                {[keystoneId, ...primaryRunes, secondaryRune].map((rid, idx) => {
                  const r = runeMap.get(rid);
                  return r ? (
                    <button
                      key={`${rid}-${idx}`}
                      type="button"
                      onClick={() => setPickerTab('runes')}
                      className={`h-8 w-8 rounded-full border p-0.5 bg-[#0A1322] cursor-pointer ${
                        idx === 0 ? 'border-[#C89B3C]' : idx === 4 ? 'border-[#0AC8B9]' : 'border-slate-600'
                      }`}
                      title={r.name}
                    >
                      <img src={r.iconPath} alt={r.name} referrerPolicy="no-referrer" className="h-full w-full object-contain" />
                    </button>
                  ) : null;
                })}
              </div>
              <button
                type="button"
                onClick={() => setPickerTab('runes')}
                className="text-xs font-semibold text-[#0AC8B9] hover:underline cursor-pointer"
              >
                调整符文
              </button>
            </div>
          </div>

          {/* Real-Time Combat Stats Calculator */}
          <div className="hex-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#0AC8B9]" />
                <h3 className="text-sm font-bold text-[#FBF2DE]">实时英雄战斗属性模拟</h3>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">英雄等级</span>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value))}
                  className="w-24 accent-[#C89B3C] cursor-pointer"
                />
                <span className="w-10 text-right font-num text-sm font-bold text-[#F5CB69]">
                  Lv.{level}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {[
                { label: '最大生命', value: computedPanel.hp, color: 'text-emerald-400' },
                { label: '攻击力', value: computedPanel.ad, color: 'text-amber-300' },
                { label: '法术强度', value: computedPanel.ap, color: 'text-violet-300' },
                { label: '物理护甲', value: computedPanel.armor, color: 'text-orange-300' },
                { label: '魔法抗性', value: computedPanel.mr, color: 'text-cyan-300' },
                { label: '攻击速度', value: computedPanel.attackSpeed, color: 'text-yellow-300' },
                { label: '暴击率', value: `${computedPanel.crit}%`, color: 'text-rose-300' },
                { label: '技能急速', value: computedPanel.haste, color: 'text-sky-300' },
                { label: '冷却缩减', value: `${computedPanel.cdrPct}%`, color: 'text-indigo-300' },
                { label: '移动速度', value: computedPanel.moveSpeed, color: 'text-teal-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-800/90 bg-[#080F1B] p-2.5 text-center"
                >
                  <div className="text-[11px] text-slate-400">{stat.label}</div>
                  <div className={`mt-1 font-num text-lg font-bold ${stat.color}`}>{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Picker Tabs */}
        <section className="lg:col-span-6 hex-card rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-3 mb-4">
            {[
              { id: 'items', label: '选择大件装备' },
              { id: 'boots', label: '选择 2/3 级靴子' },
              { id: 'runes', label: '搭配符文' },
              { id: 'saved', label: `我的方案 (${customBuilds.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPickerTab(tab.id as typeof pickerTab)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  pickerTab === tab.id
                    ? 'bg-[#C89B3C]/24 text-[#FCE7B2] border border-[#C89B3C]/55'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {pickerTab === 'items' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={itemQuery}
                    onChange={(e) => setItemQuery(e.target.value)}
                    placeholder="搜索大件名..."
                    className="w-full rounded-xl border border-slate-700/80 bg-[#070B12] py-1.5 pl-8 pr-3 text-xs text-[#F0E6D2] focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
                {['all', 'Attack', 'Spell', 'Defence', 'Support'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setItemTypeFilter(t)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      itemTypeFilter === t
                        ? 'bg-[#0AC8B9]/20 text-[#66F2E5] border border-[#0AC8B9]/45'
                        : 'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {t === 'all' ? '全部' : EQUIP_TYPE_LABEL[t]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[520px] overflow-y-auto pr-1">
                {nonBootHighEquips.map((eq) => {
                  const chosen = items.includes(eq.equipId);
                  return (
                    <button
                      key={eq.equipId}
                      type="button"
                      onClick={() => handleAddItem(eq.equipId)}
                      className={`flex flex-col items-center rounded-xl border p-2 text-center transition-all cursor-pointer ${
                        chosen
                          ? 'border-[#0AC8B9] bg-[#0AC8B9]/15'
                          : 'border-slate-800 bg-[#080F1B] hover:border-[#C89B3C]/60'
                      }`}
                    >
                      <div className="h-11 w-11 overflow-hidden rounded-lg border border-[#C89B3C]/40 bg-[#070B12]">
                        <EquipImage equip={eq} className="h-full w-full object-cover" />
                      </div>
                      <span className="mt-1.5 w-full truncate text-[11px] font-semibold text-[#EFE5CF]">
                        {eq.name}
                      </span>
                      <span className="font-num text-[10px] text-[#C89B3C]">{eq.price}g</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {pickerTab === 'boots' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {bootEquips.map((eq) => {
                const chosen = bootId === eq.equipId;
                return (
                  <button
                    key={eq.equipId}
                    type="button"
                    onClick={() => setBootId(eq.equipId)}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      chosen
                        ? 'border-[#0AC8B9] bg-[#0AC8B9]/15'
                        : 'border-slate-800 bg-[#080F1B] hover:border-[#C89B3C]/50'
                    }`}
                  >
                    <img
                      src={eq.iconPath}
                      alt={eq.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-lg border border-[#C89B3C]/45 object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#FBF2DE]">{eq.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {eq.level === '高级' ? '3级进化神靴' : '2级靴'} · {eq.price}g
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {pickerTab === 'runes' && (
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
              <div>
                <div className="text-xs font-bold text-[#F0C869] mb-2">选择基石符文</div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {keystones.map((r) => (
                    <button
                      key={r.runeId}
                      type="button"
                      onClick={() => setKeystoneId(r.runeId)}
                      className={`flex items-center gap-2 rounded-xl border p-2 text-left cursor-pointer ${
                        keystoneId === r.runeId
                          ? 'border-[#C89B3C] bg-[#C89B3C]/18'
                          : 'border-slate-800 bg-[#080F1B] hover:border-slate-600'
                      }`}
                    >
                      <img src={r.iconPath} alt={r.name} referrerPolicy="no-referrer" className="h-7 w-7 object-contain shrink-0" />
                      <span className="truncate text-xs font-medium text-[#EFE5CF]">{r.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#0AC8B9] mb-2">
                  选择小符文（点击依次轮换主系 3 槽，右键或底部设为副系）
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {subRunes.map((r) => {
                    const isPrimary = primaryRunes.includes(r.runeId);
                    const isSec = secondaryRune === r.runeId;
                    return (
                      <div
                        key={r.runeId}
                        className={`flex items-center justify-between gap-1.5 rounded-xl border p-2 ${
                          isPrimary
                            ? 'border-[#C89B3C] bg-[#C89B3C]/15'
                            : isSec
                              ? 'border-[#0AC8B9] bg-[#0AC8B9]/15'
                              : 'border-slate-800 bg-[#080F1B]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isPrimary) return;
                            setPrimaryRunes([...primaryRunes.slice(1), r.runeId]);
                          }}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <img src={r.iconPath} alt={r.name} referrerPolicy="no-referrer" className="h-6 w-6 object-contain shrink-0" />
                          <span className="truncate text-xs text-slate-200">{r.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSecondaryRune(r.runeId)}
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                            isSec
                              ? 'bg-[#0AC8B9] text-slate-950'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          副
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {pickerTab === 'saved' && (
            <div className="space-y-3 max-h-[520px] overflow-y-auto">
              {customBuilds.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  <Sparkles className="mx-auto h-8 w-8 text-slate-600 mb-2" />
                  <p>你还没有保存自定义方案，配好装备后点击右上角「保存此出装方案」即可！</p>
                </div>
              ) : (
                customBuilds.map((rec) => {
                  const h = data.heroes.find((x) => x.heroId === rec.heroId);
                  return (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#080F1B] p-3"
                    >
                      <button
                        type="button"
                        onClick={() => loadRecord(rec)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        {h && (
                          <img
                            src={h.avatar}
                            alt={h.name}
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 rounded-xl border border-[#C89B3C]/50 object-cover shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#FBF2DE]">
                            {h?.name} · {rec.title}
                          </div>
                          <div className="mt-1 flex items-center gap-1">
                            {[...rec.items, rec.bootId].map((id, i) => {
                              const eq = equipMap.get(id);
                              return eq ? (
                                <img
                                  key={`${id}-${i}`}
                                  src={eq.iconPath}
                                  alt={eq.name}
                                  referrerPolicy="no-referrer"
                                  className="h-6 w-6 rounded border border-slate-700"
                                />
                              ) : null;
                            })}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteCustomBuild(rec.id)}
                        className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:border-rose-500/50 hover:text-rose-400 cursor-pointer"
                        title="删除此方案"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
