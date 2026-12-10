import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Coins, GitBranch, ArrowRight } from 'lucide-react';
import type { BootstrapData, Equip } from '../types/lolm';
import { cleanOfficialDesc, EQUIP_TYPE_LABEL, extractStatTags, formatGold } from '../utils/format';
import { EquipIcon, EquipImage } from './EquipPopover';

interface ItemCodexViewProps {
  data: BootstrapData;
  equipMap: Map<string, Equip>;
}

const TYPE_TABS = [
  { id: 'all', label: '全部装备' },
  { id: 'Attack', label: '物理输出' },
  { id: 'Spell', label: '法术伤害' },
  { id: 'Defence', label: '防御生存' },
  { id: 'Support', label: '辅助功能' },
  { id: 'Active', label: '鞋履进化' },
];

const LEVEL_TABS = ['全部', '高级', '中级', '初级'];

export const ItemCodexView: React.FC<ItemCodexViewProps> = ({ data, equipMap }) => {
  const [typeFilter, setTypeFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('高级');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('2366'); // Default Heartsteel

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.equips
      .filter((e) => e.type !== 'Recommend') // exclude 100g arena potions by default unless searched
      .filter((e) => {
        if (typeFilter !== 'all' && e.type !== typeFilter) return false;
        if (levelFilter !== '全部' && e.level !== levelFilter) return false;
        if (q) {
          const desc = (e.description || []).join(' ');
          const hay = `${e.name} ${desc} ${e.equipId}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.price - a.price);
  }, [data.equips, typeFilter, levelFilter, query]);

  const activeEquip = equipMap.get(selectedId) || filtered[0] || data.equips[0];

  const fromEquips = activeEquip
    ? activeEquip.from.map((id) => equipMap.get(id)).filter((e): e is Equip => Boolean(e))
    : [];
  const intoEquips = activeEquip
    ? activeEquip.into.map((id) => equipMap.get(id)).filter((e): e is Equip => Boolean(e))
    : [];

  return (
    <div className="space-y-5 pb-20 md:pb-10">
      {/* Header */}
      <section className="hex-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#F5C76B]" />
              <h1 className="text-xl font-extrabold text-[#FCF4E3]">
                Patch {data.meta.version} 官方装备图鉴与合成树
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              收录当前版本全部装备属性、主动效果与合成路径，支持按被动关键词检索（如“重伤”“护盾”“法穿”“真伤”）
            </p>
          </div>

          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索装备名或被动（如 重伤 / 心之钢）"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B12] py-2 pl-9 pr-3 text-sm text-[#F0E6D2] placeholder-slate-500 focus:border-[#C89B3C] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {TYPE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  typeFilter === t.id
                    ? 'bg-[#C89B3C]/24 text-[#FCE7B2] border border-[#C89B3C]/55'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {LEVEL_TABS.map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevelFilter(lv)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  levelFilter === lv
                    ? 'bg-[#0AC8B9]/20 text-[#66F2E5] border border-[#0AC8B9]/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Grid */}
        <section className="lg:col-span-7 hex-card rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
            <span>点击装备查看右侧完整合成树与数值</span>
            <span>
              共 <strong className="font-num text-[#F2CA6E]">{filtered.length}</strong> 件
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 max-h-[68vh] overflow-y-auto pr-1">
            {filtered.map((eq) => {
              const selected = activeEquip?.equipId === eq.equipId;
              return (
                <button
                  key={eq.equipId}
                  type="button"
                  onClick={() => setSelectedId(eq.equipId)}
                  className={`group flex flex-col items-center rounded-xl border p-2.5 text-center transition-all cursor-pointer ${
                    selected
                      ? 'border-[#C89B3C] bg-[#C89B3C]/16 shadow-[0_0_18px_rgba(200,155,60,0.22)]'
                      : 'border-slate-800/80 bg-[#080F1B]/80 hover:border-[#C89B3C]/45 hover:bg-[#111D30]'
                  }`}
                >
                  <div className="h-12 w-12 overflow-hidden rounded-xl border border-[#C89B3C]/40 bg-[#070B12]">
                    <EquipImage
                      equip={eq}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="mt-2 w-full truncate text-xs font-semibold text-[#EFE5CF]">
                    {eq.name}
                  </span>
                  <span className="font-num text-[11px] font-bold text-[#C89B3C]">
                    {formatGold(eq.price)}g
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Detail Inspector */}
        <section className="lg:col-span-5 hex-card rounded-2xl p-5 lg:sticky lg:top-20">
          {activeEquip ? (
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-[#C89B3C]/70 bg-[#070B12] shadow-lg">
                  <EquipImage equip={activeEquip} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-[#FCF4E3]">{activeEquip.name}</h2>
                    <span className="rounded-md border border-[#C89B3C]/35 bg-[#C89B3C]/12 px-2 py-0.5 text-[11px] text-[#EBC872]">
                      {EQUIP_TYPE_LABEL[activeEquip.type] || activeEquip.type} · {activeEquip.level}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 font-num text-base font-bold text-[#F5CB69]">
                    <Coins className="h-4 w-4" />
                    <span>{formatGold(activeEquip.price)} 金币</span>
                  </div>
                </div>
              </div>

              {/* Stat chips */}
              <div className="flex flex-wrap gap-1.5">
                {extractStatTags(activeEquip).map((t) => (
                  <span key={t.label} className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${t.color}`}>
                    {t.label}
                  </span>
                ))}
              </div>

              {/* Description */}
              <div className="rounded-xl border border-slate-800 bg-[#080E18] p-4 text-xs sm:text-sm leading-relaxed text-slate-200 whitespace-pre-line max-h-60 overflow-y-auto">
                {cleanOfficialDesc((activeEquip.description || []).join('\n'))}
              </div>

              {/* From tree */}
              {fromEquips.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#C89B3C]">
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>合成配方</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 rounded-xl border border-slate-800 bg-[#0A1220] p-3">
                    {fromEquips.map((sub, idx) => (
                      <EquipIcon
                        key={`${sub.equipId}-${idx}`}
                        equip={sub}
                        size="sm"
                        showName
                        showPrice
                        onInspect={(e) => setSelectedId(e.equipId)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Into tree */}
              {intoEquips.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#0AC8B9]">
                    <ArrowRight className="h-3.5 w-3.5" />
                    <span>可合成目标 ({intoEquips.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-3 rounded-xl border border-slate-800 bg-[#0A1220] p-3">
                    {intoEquips.map((up) => (
                      <EquipIcon
                        key={up.equipId}
                        equip={up}
                        size="sm"
                        showName
                        showPrice
                        onInspect={(e) => setSelectedId(e.equipId)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-slate-500">请选择一件装备查看详情</div>
          )}
        </section>
      </div>
    </div>
  );
};
