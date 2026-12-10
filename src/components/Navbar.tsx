import React from 'react';
import {
  Compass,
  Snowflake,
  Crosshair,
  Trophy,
  BookOpen,
  Hammer,
  RefreshCw,
  Sparkles,
  Wifi,
  WifiOff,
  Monitor,
  Smartphone,
} from 'lucide-react';
import type { ActiveTab, OfficialMeta } from '../types/lolm';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  meta?: OfficialMeta;
  syncing: boolean;
  onSync: () => void;
  customCount: number;
  onOpenIosModal: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; accent?: 'aram' | 'companion' }[] = [
  { id: 'heroes', label: '英雄出装', icon: Compass },
  { id: 'aram', label: '符文大乱斗', icon: Snowflake, accent: 'aram' },
  { id: 'companion', label: '局内伴侣', icon: Crosshair, accent: 'companion' },
  { id: 'tierlist', label: '梯度榜', icon: Trophy },
  { id: 'items', label: '装备图鉴', icon: BookOpen },
  { id: 'builder', label: '工坊', icon: Hammer },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  meta,
  syncing,
  onSync,
  customCount,
  onOpenIosModal,
}) => {
  const isDesktop =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { electronEnv?: { isDesktop?: boolean } }).electronEnv?.isDesktop);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#C89B3C]/20 bg-[#070B12]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('heroes')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[#C89B3C]/50 bg-gradient-to-br from-[#1C2C46] via-[#0E1829] to-[#0A101D] shadow-[0_0_18px_rgba(200,155,60,0.22)] group-hover:border-[#F0D58C] transition-colors">
              <Sparkles className="h-5 w-5 text-[#F0D58C]" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#0AC8B9] ring-2 ring-[#070B12]" />
            </div>
            <div className="whitespace-nowrap">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-extrabold tracking-wide bg-gradient-to-r from-[#FCE7B2] via-[#E5BE6C] to-[#C89B3C] bg-clip-text text-transparent">
                  峡谷出装圣典
                </span>
                <span className="hidden sm:inline-flex items-center rounded-md border border-[#0AC8B9]/40 bg-[#0AC8B9]/12 px-1.5 py-0.5 font-num text-[11px] font-bold tracking-wider text-[#5CEEE0]">
                  LOLM {meta?.version ? `v${meta.version}` : 'v7.3'}
                </span>
                {isDesktop && (
                  <span className="hidden xl:inline-flex items-center gap-1 rounded-md border border-fuchsia-400/40 bg-fuchsia-500/15 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                    <Monitor className="h-3 w-3" />
                    桌面版
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 hidden xl:block">
                英雄联盟手游 · 官方实时数据与最新版本出装攻略
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 rounded-xl border border-slate-800/80 bg-[#0C1422]/85 p-1 shrink-0">
            {NAV_ITEMS.map(({ id, label, icon: Icon, accent }) => {
              const active = activeTab === id;
              const isAram = accent === 'aram';
              const isComp = accent === 'companion';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 lg:px-3 py-2 text-xs lg:text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? isAram
                        ? 'bg-gradient-to-r from-fuchsia-500/30 to-cyan-500/20 text-white border border-fuchsia-400/60 shadow-[0_0_16px_rgba(192,132,252,0.28)]'
                        : isComp
                          ? 'bg-gradient-to-r from-[#0AC8B9]/30 to-emerald-500/20 text-[#8BFFF3] border border-[#0AC8B9]/65 shadow-[0_0_16px_rgba(10,200,185,0.28)]'
                          : 'bg-gradient-to-b from-[#C89B3C]/25 to-[#C89B3C]/10 text-[#F8E7BE] border border-[#C89B3C]/45 shadow-[0_0_15px_rgba(200,155,60,0.16)]'
                      : 'text-slate-400 hover:text-[#F0E6D2] hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? isAram
                          ? 'text-fuchsia-300'
                          : isComp
                            ? 'text-[#6BF5E8]'
                            : 'text-[#F0C869]'
                        : isAram
                          ? 'text-fuchsia-300/80'
                          : isComp
                            ? 'text-[#0AC8B9]/85'
                            : ''
                    }`}
                  />
                  <span>{label}</span>
                  {id === 'builder' && customCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-[#0AC8B9]/20 px-1.5 py-0.2 font-num text-[11px] font-bold text-[#5CEEE0]">
                      {customCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Status & Sync */}
          <div className="flex items-center gap-2 shrink-0">
            {meta && (
              <div
                className="hidden xl:flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-800 bg-[#0C1422]/90 px-3 py-1.5 text-xs text-slate-400"
                title={`官方资源更新时间：${meta.fileTime || '最新'} | 榜单日期：${meta.rankDate || '最新'}`}
              >
                {meta.source === 'live' ? (
                  <Wifi className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                )}
                <span>国服榜单</span>
                <span className="font-num font-bold text-[#E6D5B3]">{meta.rankDate || '实时'}</span>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenIosModal}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0AC8B9]/45 bg-[#0AC8B9]/12 px-2.5 py-1.5 text-xs font-semibold text-[#75FAF0] hover:bg-[#0AC8B9]/22 transition-all cursor-pointer"
              title="用 iPhone / iPad 扫码安装到 iOS 主屏幕"
            >
              <Smartphone className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">iOS 手机版</span>
            </button>

            <button
              type="button"
              onClick={onSync}
              disabled={syncing}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C89B3C]/40 bg-[#C89B3C]/12 px-3 py-1.5 text-xs font-semibold text-[#F4D996] hover:bg-[#C89B3C]/22 hover:border-[#F0D58C] disabled:opacity-50 transition-all cursor-pointer"
              title="强制从腾讯 LOLM 官方接口拉取最新英雄、装备与国服梯度数据"
            >
              <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? '同步中...' : '同步最新'}</span>
            </button>
          </div>
        </div>
        <div className="h-[1px] w-full hex-gold-line opacity-60" />
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-[#C89B3C]/25 bg-[#080D16]/95 backdrop-blur-xl px-1 pt-1.5 pb-safe">
        <div className="grid grid-cols-6 gap-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-[#F3CE74] bg-[#C89B3C]/15' : 'text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
