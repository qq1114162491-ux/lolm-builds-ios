import React, { useEffect, useState } from 'react';
import { X, Coins, ArrowRight, GitBranch } from 'lucide-react';
import type { Equip } from '../types/lolm';
import { cleanOfficialDesc, EQUIP_TYPE_LABEL, extractStatTags, formatGold } from '../utils/format';

export const EquipImage: React.FC<{
  equip: Equip;
  className?: string;
}> = ({ equip, className = 'h-full w-full object-cover' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [equip.iconPath, equip.equipId]);

  if (failed || !equip.iconPath) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C2D47] via-[#101C2F] to-[#080E18] px-1 text-center text-[10px] font-extrabold leading-tight text-[#F0D182]">
        {equip.name.slice(0, 2)}
      </div>
    );
  }

  return (
    <img
      src={equip.iconPath}
      alt={equip.name}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface EquipBadgeProps {
  equip?: Equip;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showName?: boolean;
  showPrice?: boolean;
  highlight?: boolean;
  badgeText?: string;
  onInspect?: (equip: Equip) => void;
}

const SIZE_MAP = {
  xs: 'h-7 w-7 rounded-md',
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-12 w-12 rounded-xl',
  lg: 'h-14 w-14 rounded-xl',
};

export const EquipIcon: React.FC<EquipBadgeProps> = ({
  equip,
  size = 'md',
  showName = false,
  showPrice = false,
  highlight = false,
  badgeText,
  onInspect,
}) => {
  if (!equip) {
    return (
      <div
        className={`${SIZE_MAP[size]} border border-dashed border-slate-700/80 bg-slate-900/60 flex items-center justify-center text-[10px] text-slate-600`}
      >
        空
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onInspect?.(equip);
      }}
      className="group relative flex flex-col items-center text-center focus:outline-none cursor-pointer"
      title={`${equip.name} (${equip.price} 金币) - 点击查看属性与合成路径`}
    >
      <div
        className={`relative overflow-hidden border transition-all ${SIZE_MAP[size]} ${
          highlight
            ? 'border-[#0AC8B9] ring-2 ring-[#0AC8B9]/40 shadow-[0_0_16px_rgba(10,200,185,0.4)]'
            : 'border-[#C89B3C]/45 group-hover:border-[#F5D688] group-hover:scale-105 shadow-md'
        } bg-[#0B1220]`}
      >
        <EquipImage equip={equip} className="h-full w-full object-cover" />
        {badgeText && (
          <span className="absolute bottom-0 left-0 right-0 bg-black/75 py-[1px] text-[9px] font-bold text-[#F6D686] leading-tight">
            {badgeText}
          </span>
        )}
      </div>

      {showName && (
        <span className="mt-1.5 max-w-[78px] truncate text-[11px] font-medium text-[#E8DEC8] group-hover:text-[#F8D98A] transition-colors">
          {equip.name}
        </span>
      )}
      {showPrice && (
        <span className="font-num text-[11px] font-semibold text-[#C89B3C]">
          {formatGold(equip.price)}g
        </span>
      )}
    </button>
  );
};

interface EquipInspectModalProps {
  equip: Equip | null;
  equipMap: Map<string, Equip>;
  onClose: () => void;
  onSelectEquip: (equip: Equip) => void;
}

export const EquipInspectModal: React.FC<EquipInspectModalProps> = ({
  equip,
  equipMap,
  onClose,
  onSelectEquip,
}) => {
  if (!equip) return null;

  const statTags = extractStatTags(equip);
  const fromEquips = equip.from.map((id) => equipMap.get(id)).filter((e): e is Equip => Boolean(e));
  const intoEquips = equip.into.map((id) => equipMap.get(id)).filter((e): e is Equip => Boolean(e));
  const descText = cleanOfficialDesc((equip.description || []).join('\n'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#C89B3C]/45 bg-gradient-to-b from-[#132035] to-[#090F1B] p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg border border-slate-700/70 bg-slate-900/80 p-1.5 text-slate-400 hover:border-[#C89B3C]/50 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-4 pr-8">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-[#C89B3C]/65 bg-[#080E18] shadow-[0_0_20px_rgba(200,155,60,0.28)]">
            <EquipImage equip={equip} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-[#FBF2DE]">{equip.name}</h3>
              <span className="rounded-md border border-[#C89B3C]/35 bg-[#C89B3C]/12 px-2 py-0.5 text-[11px] font-medium text-[#EBC872]">
                {EQUIP_TYPE_LABEL[equip.type] || equip.type} · {equip.level}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-[#F2C96B] font-num">
              <Coins className="h-4 w-4" />
              <span>{formatGold(equip.price)} 金币</span>
              <span className="ml-2 text-xs font-normal text-slate-500">ID: {equip.equipId}</span>
            </div>
          </div>
        </div>

        {/* Stat tags */}
        {statTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {statTags.map((tag) => (
              <span
                key={tag.label}
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${tag.color}`}
              >
                {tag.label}
              </span>
            ))}
          </div>
        )}

        {/* Official description */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-[#080E18]/90 p-4 text-sm leading-relaxed text-slate-200 whitespace-pre-line">
          {descText || '暂无详细效果描述'}
        </div>

        {/* Crafting Tree: FROM */}
        {fromEquips.length > 0 && (
          <div className="mt-5">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C89B3C]">
              <GitBranch className="h-3.5 w-3.5" />
              <span>合成配方（点击小件查看）</span>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-[#0A1220]/90 p-3.5">
              <div className="flex flex-wrap items-start justify-center gap-4">
                {fromEquips.map((sub, idx) => {
                  const subChildren = sub.from
                    .map((id) => equipMap.get(id))
                    .filter((e): e is Equip => Boolean(e));
                  return (
                    <div key={`${sub.equipId}-${idx}`} className="flex flex-col items-center">
                      <EquipIcon
                        equip={sub}
                        size="sm"
                        showName
                        showPrice
                        onInspect={onSelectEquip}
                      />
                      {subChildren.length > 0 && (
                        <div className="mt-2 flex items-center gap-2 border-t border-slate-800 pt-2">
                          {subChildren.map((leaf, lIdx) => (
                            <EquipIcon
                              key={`${leaf.equipId}-${lIdx}`}
                              equip={leaf}
                              size="xs"
                              onInspect={onSelectEquip}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Upgrade Tree: INTO */}
        {intoEquips.length > 0 && (
          <div className="mt-5">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0AC8B9]">
              <ArrowRight className="h-3.5 w-3.5" />
              <span>可升级 / 合成装备 ({intoEquips.length})</span>
            </div>
            <div className="flex flex-wrap gap-3 rounded-xl border border-slate-800/90 bg-[#0A1220]/90 p-3.5">
              {intoEquips.map((up) => (
                <EquipIcon
                  key={up.equipId}
                  equip={up}
                  size="sm"
                  showName
                  showPrice
                  onInspect={onSelectEquip}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
