import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Smartphone,
  Copy,
  Check,
  Wifi,
  Share,
  PlusSquare,
  Sparkles,
  Tablet,
  Package,
} from 'lucide-react';

interface LanUrlItem {
  name: string;
  ip: string;
  url: string;
}

interface IosConnectModalProps {
  open: boolean;
  onClose: () => void;
}

export const IosConnectModal: React.FC<IosConnectModalProps> = ({ open, onClose }) => {
  const [urls, setUrls] = useState<LanUrlItem[]>([]);
  const [selectedUrl, setSelectedUrl] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch('/api/lan-info')
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.urls?.length > 0) {
          setUrls(res.urls);
          setSelectedUrl(res.primaryUrl || res.urls[0].url);
        } else {
          const fallback = window.location.origin + '/';
          setUrls([{ name: '当前地址', ip: window.location.hostname, url: fallback }]);
          setSelectedUrl(fallback);
        }
      })
      .catch(() => {
        const fallback = window.location.origin + '/';
        setUrls([{ name: '当前地址', ip: window.location.hostname, url: fallback }]);
        setSelectedUrl(fallback);
      })
      .finally(() => setLoading(false));
  }, [open]);

  useEffect(() => {
    if (!selectedUrl) return;
    QRCode.toDataURL(selectedUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#070B12',
        light: '#F8FAFC',
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [selectedUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!selectedUrl) return;
    try {
      await navigator.clipboard.writeText(selectedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#0AC8B9]/45 bg-gradient-to-b from-[#101D32] to-[#080E18] p-5 sm:p-6 shadow-[0_28px_70px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg border border-slate-700 bg-slate-900/90 p-1.5 text-slate-400 hover:border-[#0AC8B9] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0AC8B9]/55 bg-[#0AC8B9]/15">
            <Smartphone className="h-5 w-5 text-[#6BF5E8]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              iPhone / iPad 安装「峡谷出装圣典」iOS 版
            </h2>
            <p className="text-xs text-slate-400">
              免越狱 · 免签名 · 永不掉签 · 全屏适配灵动岛与 iPad 侧拉悬浮窗
            </p>
          </div>
        </div>

        {/* Main Grid: QR + Steps */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* QR Box */}
          <div className="md:col-span-5 flex flex-col items-center rounded-2xl border border-slate-800 bg-[#080F1B] p-4 text-center">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#66F2E5] mb-3">
              <Wifi className="h-3.5 w-3.5" />
              <span>同 Wi-Fi 手机相机扫码直连</span>
            </div>

            <div className="h-48 w-48 rounded-2xl border-2 border-[#C89B3C]/65 bg-white p-2 shadow-lg flex items-center justify-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="iOS 扫码连接二维码" className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs text-slate-500">{loading ? '生成中...' : '加载中'}</span>
              )}
            </div>

            {urls.length > 1 && (
              <select
                value={selectedUrl}
                onChange={(e) => setSelectedUrl(e.target.value)}
                className="mt-3 w-full rounded-lg border border-slate-700 bg-[#070B12] px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
              >
                {urls.map((item) => (
                  <option key={item.url} value={item.url} className="bg-[#0B1320]">
                    {item.name}: {item.ip}
                  </option>
                ))}
              </select>
            )}

            <div className="mt-2.5 flex w-full items-center gap-1.5 rounded-lg border border-slate-800 bg-[#070B12] px-2.5 py-1.5">
              <span className="flex-1 truncate font-mono text-[11px] text-[#75FAF0]">
                {selectedUrl}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 rounded bg-[#0AC8B9]/20 px-2 py-0.5 text-[10px] font-bold text-[#75FAF0] hover:bg-[#0AC8B9]/30 cursor-pointer flex items-center gap-1"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? '已复制' : '复制'}
              </button>
            </div>
          </div>

          {/* 3-step install guide */}
          <div className="md:col-span-7 space-y-3">
            <div className="rounded-xl border border-[#C89B3C]/30 bg-[#0B1424] p-3.5 space-y-2.5">
              <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>3 步装成 iPhone 桌面原生 App（推荐，立刻可用）</span>
              </div>
              <ol className="space-y-2 text-xs text-slate-200 leading-relaxed">
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/25 font-num font-bold text-[#FCE3A6]">
                    1
                  </span>
                  <span>
                    确保 iPhone 与本电脑连在<strong>同一个 Wi-Fi</strong>，用 iPhone 相机扫左侧二维码并在 <strong>Safari 浏览器</strong>中打开。
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/25 font-num font-bold text-[#FCE3A6]">
                    2
                  </span>
                  <span>
                    点击 Safari 底部正中的 <Share className="inline h-3.5 w-3.5 text-sky-300 mx-0.5" /><strong>「分享」</strong>按钮，上滑找到并点击 <PlusSquare className="inline h-3.5 w-3.5 text-emerald-300 mx-0.5" /><strong>「添加到主屏幕」</strong>。
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/25 font-num font-bold text-[#FCE3A6]">
                    3
                  </span>
                  <span>
                    桌面立刻出现海克斯鎏金图标 <strong>「峡谷出装」</strong>，点击全屏独立启动，无浏览器地址栏，完美适配灵动岛与手势横条！
                  </span>
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 p-3.5 space-y-1.5 text-xs">
              <div className="font-bold text-fuchsia-200 flex items-center gap-1.5">
                <Tablet className="h-3.5 w-3.5" />
                <span>iPhone / iPad 边打 LOLM 边看攻略实战技巧</span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                • <strong>iPad 玩家（最爽悬浮窗）：</strong>在《英雄联盟手游》内从屏幕底部上滑呼出程序坞，长按「峡谷出装」拖到右侧开启 <strong>侧拉（Slide Over）小窗</strong>，打符文大乱斗时一划呼出三选一秒查选卡！
              </p>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                • <strong>iPhone 玩家：</strong>选英雄或升级弹出 3 张符文时，沿底部小黑条横滑 0.3 秒秒切到「峡谷出装」→ 查最优符文/一键复制官方备战码 → 划回游戏粘贴！
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080F1B] p-3 text-[11px] text-slate-400 leading-relaxed flex gap-2">
              <Package className="h-4 w-4 text-[#0AC8B9] shrink-0 mt-0.5" />
              <span>
                <strong>想构建独立离线 .ipa 安装包？</strong>项目已预置 Capacitor 原生 iOS 工程与 GitHub Actions（<code className="text-cyan-300">.github/workflows/build-ios.yml</code>），推送到 GitHub 即可用苹果云端机免费编译出 <code className="text-cyan-300">.ipa</code>（支持 Xcode / AltStore / 巨魔 TrollStore 安装）。
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
