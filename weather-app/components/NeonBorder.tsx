'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { getPerformanceConfig } from '../lib/performanceMode';

type NeonColor = 'cyan' | 'purple' | 'rainbow' | 'pink' | 'green' | 'orange';

interface NeonBorderProps {
  children: React.ReactNode;
  color?: NeonColor;
  animated?: boolean;
  className?: string;
  borderWidth?: number;
  glowIntensity?: 'low' | 'medium' | 'high';
}

// カラー設定（軽量化版 - box-shadow削減）
const colorConfigs: Record<NeonColor, {
  gradient: string;
  glow: string;
  pulseGlow: string;
}> = {
  cyan: {
    gradient: 'linear-gradient(90deg, #00ffff, #0099ff, #00ffff)',
    glow: '0 0 8px #00ffff',
    pulseGlow: '0 0 12px #00ffff, 0 0 20px #0099ff',
  },
  purple: {
    gradient: 'linear-gradient(90deg, #8b5cf6, #a855f7, #d946ef, #8b5cf6)',
    glow: '0 0 8px #a855f7',
    pulseGlow: '0 0 12px #a855f7, 0 0 20px #8b5cf6',
  },
  rainbow: {
    gradient: 'linear-gradient(90deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #8b00ff, #ff0000)',
    glow: '0 0 8px #ff00ff',
    pulseGlow: '0 0 12px #ff0000, 0 0 20px #0000ff',
  },
  pink: {
    gradient: 'linear-gradient(90deg, #ff69b4, #ff1493, #ff69b4)',
    glow: '0 0 8px #ff69b4',
    pulseGlow: '0 0 12px #ff69b4, 0 0 20px #ff1493',
  },
  green: {
    gradient: 'linear-gradient(90deg, #00ff00, #32cd32, #00ff00)',
    glow: '0 0 8px #00ff00',
    pulseGlow: '0 0 12px #00ff00, 0 0 20px #32cd32',
  },
  orange: {
    gradient: 'linear-gradient(90deg, #ff6600, #ff9900, #ff6600)',
    glow: '0 0 8px #ff6600',
    pulseGlow: '0 0 12px #ff6600, 0 0 20px #ff9900',
  },
};

const glowIntensityMultiplier = {
  low: 0.5,
  medium: 1,
  high: 1.5,
};

export default function NeonBorder({
  children,
  color = 'cyan',
  animated = true,
  className = '',
  borderWidth = 2,
  glowIntensity = 'medium',
}: NeonBorderProps) {
  const [isHovered, setIsHovered] = useState(false);
  const config = colorConfigs[color];
  const intensityMult = glowIntensityMultiplier[glowIntensity];

  // パフォーマンス設定を取得
  const perfConfig = useMemo(() => getPerformanceConfig(), []);
  const { enableAnimations, enableGlow } = perfConfig;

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

  const shouldAnimate = animated && enableAnimations && !reducedMotion;
  const shouldGlow = enableGlow && !reducedMotion;

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 流れるボーダー - 上 */}
      <div
        className={`absolute top-0 left-0 right-0 ${shouldAnimate ? 'animate-neon-flow-right' : ''}`}
        style={{
          height: `${borderWidth}px`,
          background: config.gradient,
          backgroundSize: '200% 100%',
          boxShadow: shouldGlow ? (isHovered ? config.pulseGlow : config.glow) : 'none',
          opacity: intensityMult,
        }}
      />

      {/* 流れるボーダー - 右 */}
      <div
        className={`absolute top-0 right-0 bottom-0 ${shouldAnimate ? 'animate-neon-flow-down' : ''}`}
        style={{
          width: `${borderWidth}px`,
          background: config.gradient.replace('90deg', '180deg'),
          backgroundSize: '100% 200%',
          boxShadow: shouldGlow ? (isHovered ? config.pulseGlow : config.glow) : 'none',
          opacity: intensityMult,
        }}
      />

      {/* 流れるボーダー - 下 */}
      <div
        className={`absolute bottom-0 left-0 right-0 ${shouldAnimate ? 'animate-neon-flow-left' : ''}`}
        style={{
          height: `${borderWidth}px`,
          background: config.gradient,
          backgroundSize: '200% 100%',
          boxShadow: shouldGlow ? (isHovered ? config.pulseGlow : config.glow) : 'none',
          opacity: intensityMult,
        }}
      />

      {/* 流れるボーダー - 左 */}
      <div
        className={`absolute top-0 left-0 bottom-0 ${shouldAnimate ? 'animate-neon-flow-up' : ''}`}
        style={{
          width: `${borderWidth}px`,
          background: config.gradient.replace('90deg', '180deg'),
          backgroundSize: '100% 200%',
          boxShadow: shouldGlow ? (isHovered ? config.pulseGlow : config.glow) : 'none',
          opacity: intensityMult,
        }}
      />

      {/* パルスグローオーバーレイ - パフォーマンスモード対応 */}
      {shouldGlow && (
        <div
          className="absolute inset-0 pointer-events-none rounded-inherit"
          style={{
            boxShadow: `inset 0 0 10px ${color === 'rainbow' ? 'rgba(255,255,255,0.05)' : config.gradient.split(',')[1]}10`,
            opacity: isHovered ? 0.4 : 0.2,
            transition: 'opacity 0.3s',
          }}
        />
      )}

      {/* コンテンツ */}
      <div className="relative z-10" style={{ margin: borderWidth }}>
        {children}
      </div>

      {/* アニメーション用スタイル */}
      <style jsx>{`
        @keyframes neon-flow-right {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: 200% 50%;
          }
        }

        @keyframes neon-flow-left {
          0% {
            background-position: 200% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes neon-flow-down {
          0% {
            background-position: 50% 0%;
          }
          100% {
            background-position: 50% 200%;
          }
        }

        @keyframes neon-flow-up {
          0% {
            background-position: 50% 200%;
          }
          100% {
            background-position: 50% 0%;
          }
        }

        @keyframes corner-pulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.5);
          }
        }

        @keyframes neon-pulse {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.6;
          }
        }

        .animate-neon-flow-right {
          animation: neon-flow-right 3s linear infinite;
        }

        .animate-neon-flow-left {
          animation: neon-flow-left 3s linear infinite;
        }

        .animate-neon-flow-down {
          animation: neon-flow-down 3s linear infinite;
        }

        .animate-neon-flow-up {
          animation: neon-flow-up 3s linear infinite;
        }

        .animate-corner-pulse {
          animation: corner-pulse 2s ease-in-out infinite;
        }

        .animate-neon-pulse {
          animation: neon-pulse 3s ease-in-out infinite;
        }

        .rounded-inherit {
          border-radius: inherit;
        }
      `}</style>
    </div>
  );
}

// シンプルなネオンテキスト用ラッパー
interface NeonTextProps {
  children: React.ReactNode;
  color?: NeonColor;
  className?: string;
}

export function NeonText({ children, color = 'cyan', className = '' }: NeonTextProps) {
  const config = colorConfigs[color];

  return (
    <span
      className={`relative inline-block ${className}`}
      style={{
        textShadow: config.glow,
        color: config.gradient.split(',')[1]?.trim() || '#00ffff',
      }}
    >
      {children}
    </span>
  );
}
