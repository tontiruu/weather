'use client';

import React, { useMemo } from 'react';
import { WeatherCode, getAnimatedBackgroundColors } from '../lib/constants';
import { noiseTexture } from '../lib/textures';

interface AnimatedBackgroundProps {
  weatherCode?: WeatherCode | string;
  isNight?: boolean;  // 夜モード対応
  children?: React.ReactNode;
}

// パーティクル/星生成（夜は星を多めに）- パフォーマンス最適化版
const generateParticles = (count: number, isNight: boolean = false) => {
  // 夜は星の数を1.3倍に（1.5→1.3に削減）
  const actualCount = isNight ? Math.floor(count * 1.3) : count;

  return Array.from({ length: actualCount }, (_, i) => ({
    id: i,
    // 夜は星のサイズをより小さく、より多様に
    size: isNight ? Math.random() * 2 + 0.5 : Math.random() * 3 + 1,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 5,
    // 夜の星は瞬きを強調
    isBright: isNight && Math.random() > 0.7,
  }));
};

// グリッドライン生成 (perspective効果用) - 超軽量版
const generateGridLines = () => {
  // さらに削減: 8→5, 12→6
  const horizontal = Array.from({ length: 5 }, (_, i) => ({
    y: 45 + i * 10,
    opacity: 0.15,
    scale: 1 - (i / 10),
  }));
  const vertical = Array.from({ length: 6 }, (_, i) => ({
    x: i * 16.6,
    opacity: 0.12,
  }));
  return { horizontal, vertical };
};

export default function AnimatedBackground({
  weatherCode = 'clear',
  isNight = false,
  children
}: AnimatedBackgroundProps) {
  // 昼夜に応じた色を取得
  const colors = getAnimatedBackgroundColors(weatherCode as WeatherCode, isNight);
  // 超軽量化：20→10に削減
  const particles = useMemo(() => generateParticles(10, isNight), [isNight]);
  const gridLines = useMemo(() => generateGridLines(), []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      {/* ベースグラデーション */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `linear-gradient(135deg, ${colors.primary[0]} 0%, ${colors.primary[1]} 50%, ${colors.primary[2]} 100%)`,
        }}
      />

      {/* オーロラレイヤー1 - メイン（超軽量化: アニメーション時間延長） */}
      <div
        className="absolute inset-0 opacity-50 animate-aurora-wave-1 transform-gpu"
        style={{
          background: `linear-gradient(180deg,
            ${colors.secondary[0]}40 0%,
            ${colors.secondary[1]}25 40%,
            transparent 70%)`,
          willChange: 'transform',
        }}
      />

      {/* オーロラレイヤー2 - サブ（3層→2層に削減） */}
      <div
        className="absolute inset-0 opacity-35 animate-aurora-wave-2 transform-gpu"
        style={{
          background: `radial-gradient(ellipse 100% 50% at 70% 25%,
            ${colors.secondary[1]}30 0%,
            ${colors.accent}15 40%,
            transparent 70%)`,
          willChange: 'transform',
        }}
      />

      {/* 軽量グローエフェクト（blur-3xl削除、opacity使用） */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full animate-float-slow opacity-20 transform-gpu"
        style={{
          background: `radial-gradient(circle, ${colors.accent}30 0%, transparent 60%)`,
          top: '-15%',
          left: '-5%',
          willChange: 'transform',
        }}
      />

      {/* サイバーパンク風グリッドライン (perspective効果) */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          perspective: '500px',
          perspectiveOrigin: '50% 30%',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: 'rotateX(60deg)',
            transformOrigin: 'center top',
          }}
        >
          {/* 水平線 (奥行き感) */}
          {gridLines.horizontal.map((line, i) => (
            <div
              key={`h-${i}`}
              className="absolute left-0 right-0 h-px animate-grid-pulse"
              style={{
                top: `${line.y}%`,
                opacity: line.opacity,
                background: `linear-gradient(90deg, transparent, ${colors.accent}50, transparent)`,
                animationDelay: `${i * 0.15}s`,
                transform: `scaleY(${line.scale})`,
              }}
            />
          ))}
          {/* 垂直線 */}
          {gridLines.vertical.map((line, i) => (
            <div
              key={`v-${i}`}
              className="absolute top-0 bottom-0 w-px animate-grid-pulse"
              style={{
                left: `${line.x}%`,
                opacity: line.opacity,
                background: `linear-gradient(180deg, transparent 0%, ${colors.accent}30 50%, transparent 100%)`,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* 浮遊パーティクル/星 (20個に削減、box-shadow削除で軽量化) */}
      <div className="absolute inset-0" style={{ contain: 'layout style paint' }}>
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full animate-twinkle transform-gpu"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              backgroundColor: colors.particleColor,
              animationDuration: `${particle.duration}s`,
              animationDelay: `${particle.delay}s`,
              willChange: 'transform, opacity',
            }}
          />
        ))}
      </div>

      {/* グローアクセント（blur削除で軽量化） */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full animate-pulse-slow opacity-15 transform-gpu"
        style={{
          background: `radial-gradient(circle, ${colors.accent}40 0%, transparent 60%)`,
          willChange: 'transform, opacity',
        }}
      />

      {/* ノイズテクスチャオーバーレイ */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: noiseTexture,
        }}
      />

      {/* ビネット効果 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)',
        }}
      />

      {/* コンテンツ */}
      {children && (
        <div className="relative z-10 h-full">
          {children}
        </div>
      )}

      {/* カスタムアニメーション用スタイル */}
      <style jsx>{`
        @keyframes aurora-1 {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          25% {
            transform: translate(5%, 3%) scale(1.05);
          }
          50% {
            transform: translate(-3%, 5%) scale(0.95);
          }
          75% {
            transform: translate(-5%, -3%) scale(1.02);
          }
        }

        @keyframes aurora-2 {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(-4%, 4%) scale(1.03);
          }
          66% {
            transform: translate(4%, -4%) scale(0.97);
          }
        }

        @keyframes aurora-3 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          50% {
            transform: translate(3%, -3%) rotate(2deg);
          }
        }

        @keyframes float-slow {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(5%, 5%) scale(1.1);
          }
        }

        @keyframes float-slow-reverse {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(-5%, -5%) scale(1.1);
          }
        }

        @keyframes twinkle {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        @keyframes grid-pulse {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.8;
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.2;
            transform: translate(-50%, 0) scale(1);
          }
          50% {
            opacity: 0.4;
            transform: translate(-50%, 0) scale(1.2);
          }
        }

        /* 強化オーロラウェーブアニメーション */
        @keyframes aurora-wave-1 {
          0%, 100% {
            transform: translateX(0) scaleY(1) skewX(0deg);
            opacity: 0.7;
          }
          25% {
            transform: translateX(5%) scaleY(1.1) skewX(2deg);
            opacity: 0.8;
          }
          50% {
            transform: translateX(-3%) scaleY(0.9) skewX(-1deg);
            opacity: 0.6;
          }
          75% {
            transform: translateX(2%) scaleY(1.05) skewX(1deg);
            opacity: 0.75;
          }
        }

        @keyframes aurora-wave-2 {
          0%, 100% {
            transform: translateX(0) translateY(0) rotate(0deg);
          }
          33% {
            transform: translateX(-8%) translateY(3%) rotate(-2deg);
          }
          66% {
            transform: translateX(5%) translateY(-2%) rotate(1deg);
          }
        }

        @keyframes aurora-wave-3 {
          0%, 100% {
            transform: translateX(0) scale(1);
            opacity: 0.45;
          }
          50% {
            transform: translateX(-10%) scale(1.15);
            opacity: 0.55;
          }
        }

        @keyframes aurora-wave-4 {
          0%, 100% {
            transform: translateY(0) scaleX(1);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-5%) scaleX(1.1);
            opacity: 0.4;
          }
        }

        @keyframes aurora-ribbon {
          0% {
            transform: translateX(-100%) translateY(-20%) rotate(-5deg);
          }
          100% {
            transform: translateX(100%) translateY(20%) rotate(5deg);
          }
        }

        /* アニメーション時間を延長してCPU負荷軽減 */
        .animate-aurora-wave-1 {
          animation: aurora-wave-1 25s ease-in-out infinite;
        }

        .animate-aurora-wave-2 {
          animation: aurora-wave-2 30s ease-in-out infinite;
        }

        .animate-aurora-wave-3 {
          animation: aurora-wave-3 28s ease-in-out infinite;
        }

        .animate-aurora-wave-4 {
          animation: aurora-wave-4 22s ease-in-out infinite;
        }

        .animate-aurora-ribbon {
          animation: aurora-ribbon 45s linear infinite;
        }

        .animate-aurora-1 {
          animation: aurora-1 35s ease-in-out infinite;
        }

        .animate-aurora-2 {
          animation: aurora-2 40s ease-in-out infinite;
        }

        .animate-aurora-3 {
          animation: aurora-3 45s ease-in-out infinite;
        }

        .animate-float-slow {
          animation: float-slow 40s ease-in-out infinite;
        }

        .animate-float-slow-reverse {
          animation: float-slow-reverse 45s ease-in-out infinite;
        }

        .animate-twinkle {
          animation: twinkle 8s ease-in-out infinite;
        }

        .animate-grid-pulse {
          animation: grid-pulse 6s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 12s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
