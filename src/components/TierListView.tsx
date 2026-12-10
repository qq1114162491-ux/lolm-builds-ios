import React, { useMemo, useState } from 'react';
import {
  Trophy,
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
} from 'lucide-react';
import type { BootstrapData, CustomBuildRecord, Equip, Hero, RankEntry } from '../types/lolm';
import { DAN_MAP, POSITION_MAP, tierStyle } from '../utils/format';
import { getHeroBuilds } from '../data/buildEngine';
import { EquipIcon } from './EquipPopover';

interface TierListViewProps {
  data: BootstrapData;
  equipMap: Map<string, Equip>;
  customBuilds: CustomBuildRecord[];
  selectedDan: string;
  onSelectDan: (dan: string) => void;
  onSelectHero: (hero: Hero) => void;
  onInspectEquip: (equip: Equip) => void;
}

type SortKey = 'strength' | 'win' | 'pick' | 'ban';

const POS_ORDER = ['2', '5', '1', '3', '4'];

export const TierListView: React.FC<TierListViewProps> = ({
  data,
  equipMap,
  customBuilds,
  selectedDan,
  onSelectDan,
  onSelectHero,
  onInspectEquip,
}) => {
  const [selectedPos, setSelectedPos] = useState('2');
  const [sortKey, setSortKey] = useState<SortKey>('strength');
  const [sortAsc, setSortAsc] = useState(true);
  const [keyword, setKeyword] = useState('');

  const heroMap = useMemo(() => new Map(data.heroes.map((h) => [h.heroId, h])), [data.heroes]);

  const rows = useMemo(() => {
    const rawList: RankEntry[] = data.rankData[selectedDan]?.[selectedPos] || [];
    const q = keyword.trim().toLowerCase();

    const mapped = rawList
      .map((entry) => {
        const hero = heroMap.get(entry.hero_id);
        if (!hero) return null;
        if (q) {
          const hay = `${hero.name} ${hero.title} ${hero.alias} ${hero.searchkey}`.toLowerCase();
          if (!hay.includes(q)) return null;
        }
        const plan = getHeroBuilds(hero, equipMap, entry, customBuilds)[0];
        return { entry, hero, plan };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    mapped.sort((a, b) => {
      let diff = 0;
      if (sortKey === 'strength') {
        diff = Number(a.entry.strength) - Number(b.entry.strength);
      } else if (sortKey === 'win') {
        diff = Number(b.entry.win_rate) - Number(a.entry.win_rate);
      } else if (sortKey === 'pick') {
        diff = Number(b.entry.appear_rate) - Number(a.entry.appear_rate);
      } else if (sortKey === 'ban') {
        diff = Number(b.entry.forbid_rate) - Number(a.entry.forbid_rate);
      }
      return sortAsc ? diff : -diff;
    });

    return mapped;
  }, [data.rankData, selectedDan, selectedPos, heroMap, keyword, sortKey, sortAsc, equipMap, customBuilds]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const renderFloat = (val: string) => {
    const n = Number(val || 0);
    if (n > 0) {
      return (
        <span className="inline-flex items-center text-[10px] text-emerald-400 ml-1">
          <TrendingUp className="h-3 w-3" />
        </span>
      );
    }
    if (n < 0) {
      return (
        <span className="inline-flex items-center text-[10px] text-rose-400 ml-1">
          <TrendingDown className="h-3 w-3" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-[10px] text-slate-600 ml-1">
        <Minus className="h-2.5 w-2.5" />
      </span>
    );
  };

  return (
    <div className="space-y-5 pb-20 md:pb-10">
      {/* Header Control Card */}
      <section className="hex-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#F5C76B]" />
              <h1 className="text-xl font-extrabold text-[#FCF4E3]">国服实时英雄梯度排行榜</h1>
              <span className="rounded-md border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 font-num text-xs font-bold text-emerald-300">
                数据日期 {data.meta.rankDate || '实时'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              数据实时对接腾讯官方国服排位榜单，包含各分段真实梯队、胜率、登场率、禁用率及 7.3 推荐核心三件套
            </p>
          </div>

          {/* Dan switcher */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#070B12] p-1">
            {Object.entries(DAN_MAP).map(([danId, label]) => (
              <button
                key={danId}
                type="button"
                onClick={() => onSelectDan(danId)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selectedDan === danId
                    ? 'bg-[#C89B3C]/24 text-[#FCE7B2] border border-[#C89B3C]/55'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Lane switcher + Search */}
        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {POS_ORDER.map((pos) => {
              const active = selectedPos === pos;
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setSelectedPos(pos)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0AC8B9]/20 text-[#6BF5E8] border border-[#0AC8B9]/55 shadow-[0_0_15px_rgba(10,200,185,0.18)]'
                      : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {POSITION_MAP[pos]?.label}
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="筛选本路英雄..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B12] py-1.5 pl-9 pr-3 text-sm text-[#F0E6D2] placeholder-slate-500 focus:border-[#C89B3C] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Tier Table */}
      <section className="hex-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#C89B3C]/20 bg-[#0A1322] text-xs font-semibold text-slate-400">
                <th className="py-3.5 pl-4 pr-2 w-14 text-center">排名</th>
                <th className="py-3.5 px-2 w-20 text-center">
                  <button
                    type="button"
                    onClick={() => toggleSort('strength')}
                    className="inline-flex items-center gap-1 hover:text-[#F5D37E] cursor-pointer"
                  >
                    <span>梯队</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3">英雄</th>
                <th className="py-3.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('win')}
                    className="inline-flex items-center gap-1 hover:text-[#F5D37E] cursor-pointer"
                  >
                    <span>胜率</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('pick')}
                    className="inline-flex items-center gap-1 hover:text-[#F5D37E] cursor-pointer"
                  >
                    <span>登场率</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('ban')}
                    className="inline-flex items-center gap-1 hover:text-[#F5D37E] cursor-pointer"
                  >
                    <span>禁用率</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3.5 pl-4 pr-4">7.3 最新核心出装（点击查看）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {rows.map(({ entry, hero, plan }, index) => {
                const tier = tierStyle(entry.strength_level);
                const wr = Number(entry.win_rate_percent);
                return (
                  <tr
                    key={`${entry.hero_id}-${entry.position}`}
                    onClick={() => onSelectHero(hero)}
                    className="group hover:bg-[#14233A]/70 transition-colors cursor-pointer"
                  >
                    <td className="py-3 pl-4 pr-2 text-center font-num font-bold text-slate-400">
                      {index + 1}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span
                        className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 font-num text-xs ${tier.cls}`}
                      >
                        {tier.label}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={hero.avatar}
                          alt={hero.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-10 w-10 rounded-xl border border-[#C89B3C]/45 object-cover"
                        />
                        <div>
                          <div className="font-bold text-[#FBF2DE] group-hover:text-[#F5D37E] transition-colors">
                            {hero.name}
                          </div>
                          <div className="text-[11px] text-slate-400">{hero.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-num font-bold">
                      <span
                        className={
                          wr >= 52
                            ? 'text-emerald-400'
                            : wr >= 50
                              ? 'text-sky-300'
                              : 'text-slate-300'
                        }
                      >
                        {entry.win_rate_percent}%
                      </span>
                      {renderFloat(entry.win_rate_float)}
                    </td>
                    <td className="py-3 px-3 text-right font-num font-semibold text-slate-200">
                      {entry.appear_rate_percent}%
                    </td>
                    <td className="py-3 px-3 text-right font-num font-semibold text-rose-300">
                      {entry.forbid_rate_percent}%
                    </td>
                    <td className="py-3 pl-4 pr-4">
                      {plan && (
                        <div className="flex items-center gap-1.5">
                          {plan.coreItems.slice(0, 3).map((id) => (
                            <EquipIcon
                              key={id}
                              equip={equipMap.get(id)}
                              size="sm"
                              onInspect={onInspectEquip}
                            />
                          ))}
                          <span className="text-slate-600 text-xs mx-0.5">+</span>
                          <EquipIcon
                            equip={equipMap.get(plan.bootUpgrade) || equipMap.get(plan.bootMid)}
                            size="sm"
                            onInspect={onInspectEquip}
                          />
                          <span className="ml-2 hidden xl:inline text-xs text-slate-400 truncate max-w-[140px]">
                            {plan.title}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
