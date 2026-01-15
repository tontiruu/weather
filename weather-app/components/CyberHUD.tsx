'use client';

import { useState, useEffect, useMemo } from 'react';
import { getPerformanceConfig } from '../lib/performanceMode';

interface CyberHUDProps {
  city?: string;
  coordinates?: { lat: number; lon: number };
  isActive?: boolean;
}

// 偽のIPアドレス生成
const generateFakeIP = () => {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
};

// コーナーブラケットコンポーネント（軽量化版）
function CornerBracket({ position }: { position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }) {
  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
  };

  const rotationClasses = {
    'top-left': 'rotate-0',
    'top-right': 'rotate-90',
    'bottom-left': '-rotate-90',
    'bottom-right': 'rotate-180',
  };

  return (
    <div className={`absolute ${positionClasses[position]} pointer-events-none`} style={{ contain: 'layout' }}>
      <div className={`relative w-16 h-16 ${rotationClasses[position]}`}>
        {/* L字型ブラケット - シンプル化 */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#00d4ff] to-transparent opacity-70" />
        <div className="absolute top-0 left-0 h-full w-[2px] bg-gradient-to-b from-[#00d4ff] to-transparent opacity-70" />
      </div>
    </div>
  );
}

// ターゲティングサークル（パフォーマンスモード対応）
function TargetingCircle({ side, enableAnimations }: { side: 'left' | 'right'; enableAnimations: boolean }) {
  return (
    <div
      className={`absolute ${side === 'left' ? 'left-8' : 'right-8'} top-1/2 -translate-y-1/2 pointer-events-none opacity-30`}
      style={{ contain: 'layout' }}
    >
      <div className="relative w-24 h-24">
        {/* 外円 - アニメーション条件付き */}
        <div className={`absolute inset-0 border border-[#00d4ff]/40 rounded-full ${enableAnimations ? 'animate-spin-slow' : ''}`} />
        {/* 中円 - 静的 */}
        <div className="absolute inset-4 border border-[#00ff87]/30 rounded-full" />
        {/* クロスヘア */}
        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#00d4ff]/20" />
        <div className="absolute left-1/2 top-0 h-full w-[1px] bg-[#00d4ff]/20" />
        {/* 中心点 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-[#00ff87]/60 rounded-full" />
      </div>
    </div>
  );
}

// 縦データストリーム（軽量化版 - 要素数削減、アニメーション簡略化）
function VerticalDataStream({ side }: { side: 'left' | 'right' }) {
  const characters = useMemo(() => {
    // 20→10に削減
    return Array.from({ length: 10 }, () =>
      Math.random() > 0.5 ? String.fromCharCode(0x30A0 + Math.random() * 96) : Math.floor(Math.random() * 10).toString()
    );
  }, []);

  return (
    <div
      className={`absolute ${side === 'left' ? 'left-2' : 'right-2'} top-1/4 h-1/2 pointer-events-none opacity-20`}
      style={{ contain: 'layout' }}
    >
      <div className="flex flex-col text-[10px] font-mono text-[#00ff87] leading-tight">
        {characters.map((char, i) => (
          <span key={i} style={{ opacity: 0.5 + (i % 3) * 0.2 }}>
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function CyberHUD({
  city = 'UNKNOWN',
  coordinates,
  isActive = true,
}: CyberHUDProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [fakeIP, setFakeIP] = useState('192.168.1.1');
  const [connectionStatus, setConnectionStatus] = useState('ACTIVE');

  // パフォーマンス設定を取得
  const perfConfig = useMemo(() => getPerformanceConfig(), []);
  const { enableAnimations, enableIntervals } = perfConfig;

  // prefers-reduced-motion チェック
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mediaQuery.matches);
      const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  const shouldAnimate = enableAnimations && !reducedMotion;
  const shouldUseIntervals = enableIntervals && !reducedMotion;

  // 時刻更新（パフォーマンスモードで条件付き）
  useEffect(() => {
    if (!shouldUseIntervals) return;
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [shouldUseIntervals]);

  // 偽IP定期更新（パフォーマンスモードで無効化可能）
  useEffect(() => {
    if (!shouldUseIntervals) return;
    const timer = setInterval(() => {
      setFakeIP(generateFakeIP());
    }, 8000); // 5000→8000msに頻度下げ
    return () => clearInterval(timer);
  }, [shouldUseIntervals]);

  // 接続ステータスの点滅（パフォーマンスモードで無効化可能）
  useEffect(() => {
    if (!shouldUseIntervals) return;
    const timer = setInterval(() => {
      setConnectionStatus(prev => prev === 'ACTIVE' ? 'SYNCING' : 'ACTIVE');
    }, 5000); // 3000→5000msに頻度下げ
    return () => clearInterval(timer);
  }, [shouldUseIntervals]);

  if (!isActive) return null;

  const formattedTime = currentTime.toLocaleTimeString('ja-JP', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const formattedDate = currentTime.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).toUpperCase();

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {/* 四隅のコーナーブラケット */}
      <CornerBracket position="top-left" />
      <CornerBracket position="top-right" />
      <CornerBracket position="bottom-left" />
      <CornerBracket position="bottom-right" />

      {/* 上部ステータスバー */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-8 text-[10px] font-mono tracking-wider opacity-70">
        {/* 日付・時刻 */}
        <div className="flex items-center gap-2">
          <span className="text-[#00ff87]">[TIME]</span>
          <span className="text-[#00d4ff] tabular-nums">{formattedTime}</span>
          <span className="text-white/40">|</span>
          <span className="text-[#00d4ff]/60">{formattedDate}</span>
        </div>

        {/* 座標表示 */}
        {coordinates && (
          <div className="flex items-center gap-2">
            <span className="text-[#00ff87]">[COORD]</span>
            <span className="text-[#00d4ff] tabular-nums">
              LAT: {coordinates.lat.toFixed(4)}
            </span>
            <span className="text-white/40">/</span>
            <span className="text-[#00d4ff] tabular-nums">
              LON: {coordinates.lon.toFixed(4)}
            </span>
          </div>
        )}

        {/* 接続ステータス */}
        <div className="flex items-center gap-2">
          <span className="text-[#00ff87]">[LINK]</span>
          <span className={`${connectionStatus === 'ACTIVE' ? 'text-[#00ff87]' : 'text-amber-400'} ${shouldAnimate ? 'animate-pulse' : ''}`}>
            {connectionStatus}
          </span>
          <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus === 'ACTIVE' ? 'bg-[#00ff87]' : 'bg-amber-400'} ${shouldAnimate ? 'animate-pulse' : ''}`} />
        </div>
      </div>

      {/* 左サイド装飾 */}
      <VerticalDataStream side="left" />
      <TargetingCircle side="left" enableAnimations={shouldAnimate} />

      {/* 右サイド装飾 */}
      <VerticalDataStream side="right" />
      <TargetingCircle side="right" enableAnimations={shouldAnimate} />

      {/* 左サイド情報パネル */}
      <div className="absolute left-4 top-1/3 text-[9px] font-mono opacity-50 space-y-1">
        <div className="text-[#00d4ff]">// SECTOR: {city.slice(0, 3).toUpperCase()}-{Math.floor(Math.random() * 999).toString().padStart(3, '0')}</div>
        <div className="text-[#00ff87]">// THREAT: NONE</div>
        <div className="text-white/40">// SCAN: CONTINUOUS</div>
      </div>

      {/* 右サイド情報パネル */}
      <div className="absolute right-4 top-1/3 text-[9px] font-mono opacity-50 space-y-1 text-right">
        <div className="text-[#00d4ff]">WEATHER.SYS v2.4.1 //</div>
        <div className="text-[#00ff87]">NEURAL.NET: OK //</div>
        <div className="text-white/40">UPLINK: STABLE //</div>
      </div>

      {/* 下部情報バー */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-6 text-[10px] font-mono tracking-wider opacity-60">
        {/* システムステータス */}
        <div className="flex items-center gap-2">
          <span className="text-[#00ff87]">[SYS]</span>
          <span className="text-[#00d4ff]">ONLINE</span>
          <div className="w-1.5 h-1.5 rounded-full bg-[#00ff87] animate-pulse" />
        </div>

        {/* データストリーム - 静的表示に変更 */}
        <div className="flex items-center gap-2">
          <span className="text-[#00ff87]">[STREAM]</span>
          <span className="text-[#00d4ff]">ACTIVE</span>
          <div className="flex gap-0.5 items-end">
            {[4, 8, 6, 10, 5].map((h, i) => (
              <div
                key={i}
                className="w-1 bg-[#00d4ff]/70"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>

        {/* 偽IPアドレス */}
        <div className="flex items-center gap-2">
          <span className="text-[#00ff87]">[NODE]</span>
          <span className="text-[#00d4ff] tabular-nums animate-pulse">{fakeIP}</span>
        </div>

        {/* フレームレート風 */}
        <div className="flex items-center gap-2">
          <span className="text-[#00ff87]">[FPS]</span>
          <span className="text-[#00d4ff] tabular-nums">{58 + Math.floor(Math.random() * 4)}</span>
        </div>
      </div>

      {/* 水平スキャンライン */}
      <div className="absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00d4ff]/20 to-transparent animate-scan-line-h" />

      {/* CSSアニメーション */}
      <style jsx>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }

        @keyframes scan-horizontal {
          0% { opacity: 0; transform: translateX(-100%); }
          50% { opacity: 0.8; }
          100% { opacity: 0; transform: translateX(100%); }
        }

        @keyframes scan-vertical {
          0% { opacity: 0; transform: translateY(-100%); }
          50% { opacity: 0.8; }
          100% { opacity: 0; transform: translateY(100%); }
        }

        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        @keyframes data-flow {
          0% { transform: translateY(-10px); opacity: 0.3; }
          50% { opacity: 0.5; }
          100% { transform: translateY(10px); opacity: 0.3; }
        }

        @keyframes flicker {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }

        @keyframes scan-line-h {
          0% { top: 10%; opacity: 0; }
          10% { opacity: 0.5; }
          90% { opacity: 0.5; }
          100% { top: 90%; opacity: 0; }
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }

        .animate-scan-horizontal {
          animation: scan-horizontal 3s ease-in-out infinite;
        }

        .animate-scan-vertical {
          animation: scan-vertical 3s ease-in-out infinite;
          animation-delay: 1.5s;
        }

        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }

        .animate-spin-reverse {
          animation: spin-reverse 15s linear infinite;
        }

        .animate-data-flow {
          animation: data-flow 4s ease-in-out infinite;
        }

        .animate-flicker {
          animation: flicker 1s ease-in-out infinite;
        }

        .animate-scan-line-h {
          animation: scan-line-h 8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
