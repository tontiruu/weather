'use client';

import React from 'react';
import { WeatherCode } from '../lib/constants';

interface WeatherIconProps {
  code: WeatherCode | string;
  size?: number;
  animated?: boolean;
  className?: string;
}

// 太陽アイコン - 回転 + パルスグロー
const SunIcon = ({ size, animated }: { size: number; animated: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={animated ? 'animate-spin-slow' : ''}
    style={{ filter: 'drop-shadow(0 0 10px #FFD700) drop-shadow(0 0 20px #FFA500)' }}
  >
    <defs>
      <radialGradient id="sunGradient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFF00" />
        <stop offset="50%" stopColor="#FFD700" />
        <stop offset="100%" stopColor="#FFA500" />
      </radialGradient>
      <filter id="sunGlow">
        <feGaussianBlur stdDeviation="2" result="glow" />
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* 太陽の光線 */}
    <g className={animated ? 'animate-pulse-glow' : ''} filter="url(#sunGlow)">
      {[...Array(8)].map((_, i) => (
        <line
          key={i}
          x1="32"
          y1="8"
          x2="32"
          y2="14"
          stroke="#FFD700"
          strokeWidth="3"
          strokeLinecap="round"
          transform={`rotate(${i * 45} 32 32)`}
        />
      ))}
    </g>

    {/* 太陽本体 */}
    <circle
      cx="32"
      cy="32"
      r="16"
      fill="url(#sunGradient)"
      className={animated ? 'animate-pulse-glow' : ''}
    />
  </svg>
);

// 雲アイコン - ゆっくり左右に揺れる
const CloudIcon = ({ size, animated }: { size: number; animated: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={animated ? 'animate-sway' : ''}
    style={{ filter: 'drop-shadow(0 0 8px rgba(148, 163, 184, 0.6))' }}
  >
    <defs>
      <linearGradient id="cloudGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>

    <g fill="url(#cloudGradient)">
      <circle cx="20" cy="36" r="10" />
      <circle cx="32" cy="30" r="14" />
      <circle cx="46" cy="36" r="10" />
      <rect x="20" y="30" width="26" height="16" />
    </g>
  </svg>
);

// 雨アイコン - 落下するドロップアニメーション
const RainIcon = ({ size, animated }: { size: number; animated: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    style={{ filter: 'drop-shadow(0 0 8px rgba(79, 172, 254, 0.5))' }}
  >
    <defs>
      <linearGradient id="rainCloudGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="rainDropGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#00D9FF" />
        <stop offset="100%" stopColor="#4facfe" />
      </linearGradient>
    </defs>

    {/* 雲 */}
    <g fill="url(#rainCloudGradient)" className={animated ? 'animate-sway-subtle' : ''}>
      <circle cx="18" cy="20" r="8" />
      <circle cx="30" cy="14" r="12" />
      <circle cx="44" cy="20" r="8" />
      <rect x="18" y="14" width="26" height="14" />
    </g>

    {/* 雨粒 */}
    {[
      { x: 20, delay: '0s' },
      { x: 32, delay: '0.3s' },
      { x: 44, delay: '0.6s' },
    ].map((drop, i) => (
      <g key={i} className={animated ? 'animate-rain-fall' : ''} style={{ animationDelay: drop.delay }}>
        <ellipse
          cx={drop.x}
          cy="40"
          rx="2"
          ry="5"
          fill="url(#rainDropGradient)"
          style={{ filter: 'drop-shadow(0 0 4px #00D9FF)' }}
        />
      </g>
    ))}
  </svg>
);

// 雪アイコン - 舞い落ちる結晶
const SnowIcon = ({ size, animated }: { size: number; animated: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    style={{ filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))' }}
  >
    <defs>
      <linearGradient id="snowCloudGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
    </defs>

    {/* 雲 */}
    <g fill="url(#snowCloudGradient)" className={animated ? 'animate-sway-subtle' : ''}>
      <circle cx="18" cy="18" r="8" />
      <circle cx="30" cy="12" r="12" />
      <circle cx="44" cy="18" r="8" />
      <rect x="18" y="12" width="26" height="14" />
    </g>

    {/* 雪の結晶 */}
    {[
      { x: 18, delay: '0s', scale: 1 },
      { x: 32, delay: '0.5s', scale: 1.2 },
      { x: 46, delay: '1s', scale: 0.8 },
    ].map((flake, i) => (
      <g
        key={i}
        className={animated ? 'animate-snow-fall' : ''}
        style={{ animationDelay: flake.delay }}
        transform={`translate(${flake.x}, 42) scale(${flake.scale})`}
      >
        {/* 雪の結晶形状 */}
        {[0, 60, 120].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="-2" y1="-3" x2="0" y2="-5" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
            <line x1="2" y1="-3" x2="0" y2="-5" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
          </g>
        ))}
      </g>
    ))}
  </svg>
);

// 雷アイコン - フラッシュエフェクト
const StormIcon = ({ size, animated }: { size: number; animated: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
  >
    <defs>
      <linearGradient id="stormCloudGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#374151" />
        <stop offset="100%" stopColor="#1F2937" />
      </linearGradient>
      <linearGradient id="lightningGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
      <filter id="lightningGlow">
        <feGaussianBlur stdDeviation="2" result="glow" />
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* 暗い雲 */}
    <g fill="url(#stormCloudGradient)">
      <circle cx="18" cy="18" r="8" />
      <circle cx="30" cy="12" r="12" />
      <circle cx="44" cy="18" r="8" />
      <rect x="18" y="12" width="26" height="14" />
    </g>

    {/* 雷 */}
    <g className={animated ? 'animate-lightning' : ''} filter="url(#lightningGlow)">
      <polygon
        points="36,24 28,38 34,38 26,56 42,34 36,34 42,24"
        fill="url(#lightningGradient)"
        style={{ filter: 'drop-shadow(0 0 10px #FACC15)' }}
      />
    </g>
  </svg>
);

// 晴れ時々曇り
const PartlyCloudyIcon = ({ size, animated }: { size: number; animated: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
  >
    <defs>
      <radialGradient id="partlySunGradient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFF00" />
        <stop offset="50%" stopColor="#FFD700" />
        <stop offset="100%" stopColor="#FFA500" />
      </radialGradient>
      <linearGradient id="partlyCloudGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
    </defs>

    {/* 太陽（後ろ） */}
    <g style={{ filter: 'drop-shadow(0 0 8px #FFD700)' }}>
      <circle
        cx="44"
        cy="18"
        r="10"
        fill="url(#partlySunGradient)"
        className={animated ? 'animate-pulse-glow' : ''}
      />
      {/* 光線 */}
      {[...Array(6)].map((_, i) => (
        <line
          key={i}
          x1="44"
          y1="6"
          x2="44"
          y2="9"
          stroke="#FFD700"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${i * 60} 44 18)`}
        />
      ))}
    </g>

    {/* 雲（前） */}
    <g
      fill="url(#partlyCloudGradient)"
      className={animated ? 'animate-sway' : ''}
      style={{ filter: 'drop-shadow(0 0 6px rgba(148, 163, 184, 0.4))' }}
    >
      <circle cx="16" cy="40" r="10" />
      <circle cx="28" cy="34" r="12" />
      <circle cx="42" cy="40" r="10" />
      <rect x="16" y="34" width="26" height="14" />
    </g>
  </svg>
);

const iconComponents: Record<string, React.FC<{ size: number; animated: boolean }>> = {
  sunny: SunIcon,
  clear: SunIcon,
  cloudy: CloudIcon,
  rainy: RainIcon,
  snowy: SnowIcon,
  stormy: StormIcon,
  partly_cloudy: PartlyCloudyIcon,
};

// 天気コードの日本語名
const weatherNames: Record<string, string> = {
  sunny: '晴れ',
  clear: '快晴',
  cloudy: '曇り',
  rainy: '雨',
  snowy: '雪',
  stormy: '雷雨',
  partly_cloudy: '曇りがち',
};

export default function WeatherIcon({
  code,
  size = 48,
  animated = true,
  className = ''
}: WeatherIconProps) {
  const IconComponent = iconComponents[code] || iconComponents.cloudy;
  const weatherName = weatherNames[code] || '不明';

  return (
    <div className={`inline-flex items-center justify-center ${className} group [perspective:1000px]`}>
      {/* 3D回転コンテナ */}
      <div
        className="relative transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]"
        style={{ width: size, height: size }}
      >
        {/* 表面: アイコン */}
        <div className="absolute inset-0 [backface-visibility:hidden] flex items-center justify-center">
          <IconComponent size={size} animated={animated} />
        </div>

        {/* 裏面: 天気情報 */}
        <div
          className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] flex items-center justify-center"
        >
          <div
            className="w-full h-full rounded-full flex items-center justify-center backdrop-blur-md"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.3), rgba(168, 85, 247, 0.3))',
              boxShadow: '0 0 20px rgba(0, 212, 255, 0.4), inset 0 0 20px rgba(168, 85, 247, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <span
              className="text-white font-bold text-center leading-tight"
              style={{
                fontSize: Math.max(size / 5, 10),
                textShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
              }}
            >
              {weatherName}
            </span>
          </div>
        </div>
      </div>

      {/* カスタムアニメーション用スタイル */}
      <style jsx global>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            opacity: 1;
            filter: brightness(1);
          }
          50% {
            opacity: 0.8;
            filter: brightness(1.3);
          }
        }

        @keyframes sway {
          0%, 100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(4px);
          }
        }

        @keyframes sway-subtle {
          0%, 100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(2px);
          }
        }

        @keyframes rain-fall {
          0% {
            transform: translateY(0);
            opacity: 1;
          }
          100% {
            transform: translateY(18px);
            opacity: 0;
          }
        }

        @keyframes snow-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(16px) rotate(180deg);
            opacity: 0;
          }
        }

        @keyframes lightning {
          0%, 90%, 100% {
            opacity: 0;
          }
          92%, 94%, 96% {
            opacity: 1;
          }
          93%, 95% {
            opacity: 0.3;
          }
        }

        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }

        .animate-pulse-glow {
          animation: pulse-glow 3s ease-in-out infinite;
        }

        .animate-sway {
          animation: sway 4s ease-in-out infinite;
        }

        .animate-sway-subtle {
          animation: sway-subtle 5s ease-in-out infinite;
        }

        .animate-rain-fall {
          animation: rain-fall 1s linear infinite;
        }

        .animate-snow-fall {
          animation: snow-fall 2.5s ease-in-out infinite;
        }

        .animate-lightning {
          animation: lightning 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
