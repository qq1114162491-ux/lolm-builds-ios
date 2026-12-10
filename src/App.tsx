import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import type {
  ActiveTab,
  BootstrapData,
  BuildPlan,
  CustomBuildRecord,
  ElectronEnvApi,
  Equip,
  Hero,
  SavedShareCode,
} from './types/lolm';
import {
  loadCustomBuilds,
  loadFavorites,
  loadShareCodes,
  saveCustomBuilds,
  saveFavorites,
  saveShareCodes,
} from './utils/storage';
import { loadBootstrapPayload } from './utils/officialClient';
import { Navbar } from './components/Navbar';
import { HeroGridView } from './components/HeroGridView';
import { RuneAramView } from './components/RuneAramView';
import { GameOverlayView } from './components/GameOverlayView';
import { HeroDetailModal } from './components/HeroDetailModal';
import { TierListView } from './components/TierListView';
import { ItemCodexView } from './components/ItemCodexView';
import { BuildBuilderView } from './components/BuildBuilderView';
import { EquipInspectModal } from './components/EquipPopover';
import { IosConnectModal } from './components/IosConnectModal';

export function App() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('heroes');
  const [selectedDan, setSelectedDan] = useState<string>('1'); // 1: 钻石以上
  const [selectedHero, setSelectedHero] = useState<Hero | null>(null);
  const [heroModalMode, setHeroModalMode] = useState<'rift' | 'aram'>('rift');
  const [inspectedEquip, setInspectedEquip] = useState<Equip | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [customBuilds, setCustomBuilds] = useState<CustomBuildRecord[]>(() => loadCustomBuilds());
  const [shareCodes, setShareCodes] = useState<SavedShareCode[]>(() => loadShareCodes());

  // Companion & Desktop overlay state
  const [isOverlayWindow, setIsOverlayWindow] = useState(false);
  const [companionSeed, setCompanionSeed] = useState<{ heroId: string; mode: 'rift' | 'aram' } | null>(null);
  const [iosModalOpen, setIosModalOpen] = useState(false);

  // Builder handoff state
  const [builderSeed, setBuilderSeed] = useState<{ hero: Hero; plan: BuildPlan } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const fetchBootstrap = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) setSyncing(true);
        else setLoading(true);
        setError(null);

        const payload = await loadBootstrapPayload(refresh);
        setData(payload);

        if (refresh) {
          showToast(
            `已同步官方 Patch ${payload.meta.version}（${payload.heroes.length} 英雄 · ${payload.equips.length} 装备 · 榜单 ${payload.meta.rankDate || '实时'}）`
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载官方数据失败');
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchBootstrap(false);
  }, [fetchBootstrap]);

  // Listen to Electron Alt+Q / Alt+W overlay mode broadcasts
  useEffect(() => {
    const env = (window as unknown as { electronEnv?: ElectronEnvApi }).electronEnv;
    if (!env?.onOverlayChanged) return;
    return env.onOverlayChanged((state) => {
      setIsOverlayWindow(Boolean(state.overlay));
      if (state.overlay) {
        setSelectedHero(null);
        setActiveTab('companion');
      }
    });
  }, []);

  const equipMap = useMemo(
    () => new Map((data?.equips || []).map((e) => [e.equipId, e])),
    [data?.equips]
  );
  const runeMap = useMemo(
    () => new Map((data?.runes || []).map((r) => [r.runeId, r])),
    [data?.runes]
  );
  const skillMap = useMemo(
    () => new Map((data?.skills || []).map((s) => [s.skillId, s])),
    [data?.skills]
  );

  const handleToggleFavorite = (heroId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(heroId)
        ? prev.filter((id) => id !== heroId)
        : [...prev, heroId];
      saveFavorites(next);
      return next;
    });
  };

  const handleSaveCustomBuild = (record: CustomBuildRecord) => {
    setCustomBuilds((prev) => {
      const next = [record, ...prev.filter((r) => r.id !== record.id)];
      saveCustomBuilds(next);
      return next;
    });
    showToast(`已保存自定义方案「${record.title}」`);
  };

  const handleDeleteCustomBuild = (id: string) => {
    setCustomBuilds((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveCustomBuilds(next);
      return next;
    });
    showToast('已删除自定义方案');
  };

  const handleOpenInBuilder = (hero: Hero, plan: BuildPlan) => {
    setBuilderSeed({ hero, plan });
    setSelectedHero(null);
    setActiveTab('builder');
  };

  const handleToggleOverlayWindow = async (enabled: boolean) => {
    const env = (window as unknown as { electronEnv?: ElectronEnvApi }).electronEnv;
    if (env?.setOverlayMode) {
      await env.setOverlayMode(enabled);
    }
    setIsOverlayWindow(enabled);
    if (enabled) setActiveTab('companion');
  };

  const handleOpenInCompanion = async (hero: Hero, mode: 'rift' | 'aram') => {
    setCompanionSeed({ heroId: hero.heroId, mode });
    setSelectedHero(null);
    setActiveTab('companion');
    const env = (window as unknown as { electronEnv?: ElectronEnvApi }).electronEnv;
    if (env?.setOverlayMode) {
      await env.setOverlayMode(true);
      setIsOverlayWindow(true);
    }
  };

  const handleSaveShareCode = (rec: SavedShareCode) => {
    setShareCodes((prev) => {
      const next = [rec, ...prev.filter((r) => r.id !== rec.id)];
      saveShareCodes(next);
      return next;
    });
    showToast(`已存入官方备战分享码「${rec.label}」`);
  };

  const handleDeleteShareCode = (id: string) => {
    setShareCodes((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveShareCodes(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {!isOverlayWindow && (
        <Navbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          meta={data?.meta}
          syncing={syncing}
          onSync={() => fetchBootstrap(true)}
          customCount={customBuilds.length}
          onOpenIosModal={() => setIosModalOpen(true)}
        />
      )}

      <main className={`mx-auto w-full flex-1 ${isOverlayWindow ? 'px-2.5 pt-2.5' : 'max-w-7xl px-4 sm:px-6 pt-5 sm:pt-6'}`}>
        {loading && !data ? (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C89B3C]/45 bg-[#0E182A] shadow-[0_0_30px_rgba(200,155,60,0.2)]">
              <Loader2 className="h-8 w-8 animate-spin text-[#F0C869]" />
            </div>
            <h2 className="mt-5 text-lg font-bold text-[#FBF2DE]">正在直连腾讯 LOLM 官方数据源...</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              同步最新 Patch 7.3 全英雄、装备、符文与国服每日梯度排行
            </p>
          </div>
        ) : error && !data ? (
          <div className="mx-auto max-w-md py-24 text-center">
            <div className="hex-card rounded-2xl p-8">
              <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
              <h2 className="mt-4 text-lg font-bold text-[#FBF2DE]">官方数据加载失败</h2>
              <p className="mt-2 text-xs text-slate-400">{error}</p>
              <button
                type="button"
                onClick={() => fetchBootstrap(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#C89B3C] bg-[#C89B3C]/20 px-4 py-2 text-xs font-bold text-[#FCE3A6] hover:bg-[#C89B3C]/30 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>重新同步</span>
              </button>
            </div>
          </div>
        ) : data ? (
          <>
            {data.meta.warning && (
              <div className="mb-4 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                {data.meta.warning}
              </div>
            )}

            {activeTab === 'heroes' && (
              <HeroGridView
                data={data}
                equipMap={equipMap}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                customBuilds={customBuilds}
                selectedDan={selectedDan}
                onSelectDan={setSelectedDan}
                onSelectHero={(h) => {
                  setHeroModalMode('rift');
                  setSelectedHero(h);
                }}
                onInspectEquip={setInspectedEquip}
              />
            )}

            {activeTab === 'aram' && (
              <RuneAramView
                data={data}
                equipMap={equipMap}
                skillMap={skillMap}
                onSelectHeroAram={(h) => {
                  setHeroModalMode('aram');
                  setSelectedHero(h);
                }}
                onInspectEquip={setInspectedEquip}
              />
            )}

            {activeTab === 'companion' && (
              <GameOverlayView
                key={`${companionSeed?.heroId || 'default'}-${companionSeed?.mode || 'aram'}`}
                data={data}
                equipMap={equipMap}
                runeMap={runeMap}
                skillMap={skillMap}
                customBuilds={customBuilds}
                shareCodes={shareCodes}
                onSaveShareCode={handleSaveShareCode}
                onDeleteShareCode={handleDeleteShareCode}
                initialHeroId={companionSeed?.heroId}
                initialMode={companionSeed?.mode}
                isOverlayWindow={isOverlayWindow}
                onToggleOverlayWindow={handleToggleOverlayWindow}
                onInspectEquip={setInspectedEquip}
              />
            )}

            {activeTab === 'tierlist' && (
              <TierListView
                data={data}
                equipMap={equipMap}
                customBuilds={customBuilds}
                selectedDan={selectedDan}
                onSelectDan={setSelectedDan}
                onSelectHero={(h) => {
                  setHeroModalMode('rift');
                  setSelectedHero(h);
                }}
                onInspectEquip={setInspectedEquip}
              />
            )}

            {activeTab === 'items' && <ItemCodexView data={data} equipMap={equipMap} />}

            {activeTab === 'builder' && (
              <BuildBuilderView
                data={data}
                equipMap={equipMap}
                runeMap={runeMap}
                customBuilds={customBuilds}
                onSaveCustomBuild={handleSaveCustomBuild}
                onDeleteCustomBuild={handleDeleteCustomBuild}
                initialHero={builderSeed?.hero}
                initialPlan={builderSeed?.plan}
              />
            )}
          </>
        ) : null}
      </main>

      {/* Hero Detail Modal */}
      {data && (
        <HeroDetailModal
          hero={selectedHero}
          equipMap={equipMap}
          runeMap={runeMap}
          skillMap={skillMap}
          rankData={data.rankData}
          selectedDan={selectedDan}
          isFavorite={selectedHero ? favorites.includes(selectedHero.heroId) : false}
          onToggleFavorite={handleToggleFavorite}
          customBuilds={customBuilds}
          initialMode={heroModalMode}
          onClose={() => setSelectedHero(null)}
          onInspectEquip={setInspectedEquip}
          onOpenInBuilder={handleOpenInBuilder}
          onOpenInCompanion={handleOpenInCompanion}
        />
      )}

      {/* Equip Detail & Crafting Tree Modal */}
      <EquipInspectModal
        equip={inspectedEquip}
        equipMap={equipMap}
        onClose={() => setInspectedEquip(null)}
        onSelectEquip={setInspectedEquip}
      />

      {/* iOS / Mobile QR Connect Modal */}
      <IosConnectModal open={iosModalOpen} onClose={() => setIosModalOpen(false)} />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex items-center gap-2 rounded-xl border border-[#0AC8B9]/55 bg-[#0A1826]/95 px-4 py-2.5 text-xs font-semibold text-[#85FAF0] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-[#0AC8B9] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
