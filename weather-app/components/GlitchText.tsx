'use client';

import React, { useState, useEffect, useCallback } from 'react';

type GlitchIntensity = 'low' | 'medium' | 'high';

interface GlitchTextProps {
  text: string;
  intensity?: GlitchIntensity;
  className?: string;
}

// グリッチ強度設定
const intensityConfig: Record<GlitchIntensity, {
  glitchInterval: number;
  glitchDuration: number;
  rgbOffset: number;
  noiseFrequency: number;
}> = {
  low: {
    glitchInterval: 5000,
    glitchDuration: 150,
    rgbOffset: 2,
    noiseFrequency: 0.1,
  },
  medium: {
    glitchInterval: 3000,
    glitchDuration: 200,
    rgbOffset: 4,
    noiseFrequency: 0.3,
  },
  high: {
    glitchInterval: 1500,
    glitchDuration: 300,
    rgbOffset: 6,
    noiseFrequency: 0.5,
  },
};

export default function GlitchText({
  text,
  intensity = 'medium',
  className = '',
}: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [noiseOffset, setNoiseOffset] = useState({ x: 0, y: 0 });

  const config = intensityConfig[intensity];
  const activeConfig = isHovered ? intensityConfig.high : config;

  // ランダムグリッチトリガー
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < activeConfig.noiseFrequency) {
        setIsGlitching(true);
        setNoiseOffset({
          x: (Math.random() - 0.5) * activeConfig.rgbOffset * 2,
          y: (Math.random() - 0.5) * 2,
        });

        setTimeout(() => {
          setIsGlitching(false);
          setNoiseOffset({ x: 0, y: 0 });
        }, activeConfig.glitchDuration);
      }
    }, activeConfig.glitchInterval / 3);

    return () => clearInterval(interval);
  }, [activeConfig]);

  // ノイズ文字生成
  const generateNoiseChar = useCallback(() => {
    const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`0123456789';
    return chars[Math.floor(Math.random() * chars.length)];
  }, []);

  // グリッチテキスト生成
  const getGlitchedText = useCallback(() => {
    if (!isGlitching) return text;

    return text.split('').map((char, i) => {
      if (Math.random() < 0.1) {
        return generateNoiseChar();
      }
      return char;
    }).join('');
  }, [text, isGlitching, generateNoiseChar]);

  return (
    <span
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* メインテキスト */}
      <span
        className="relative z-10"
        style={{
          transform: isGlitching ? `translate(${noiseOffset.x}px, ${noiseOffset.y}px)` : 'none',
          transition: isGlitching ? 'none' : 'transform 0.1s',
        }}
      >
        {getGlitchedText()}
      </span>

      {/* 赤チャンネル (左にズレ) */}
      <span
        className="absolute inset-0 z-0 opacity-70"
        style={{
          color: '#ff0000',
          mixBlendMode: 'screen',
          transform: `translate(${isGlitching ? -activeConfig.rgbOffset : -1}px, 0)`,
          clipPath: isGlitching
            ? `polygon(0 ${Math.random() * 100}%, 100% ${Math.random() * 100}%, 100% ${Math.random() * 100}%, 0 ${Math.random() * 100}%)`
            : 'none',
          transition: isGlitching ? 'none' : 'transform 0.3s',
        }}
        aria-hidden="true"
      >
        {text}
      </span>

      {/* 青チャンネル (右にズレ) */}
      <span
        className="absolute inset-0 z-0 opacity-70"
        style={{
          color: '#00ffff',
          mixBlendMode: 'screen',
          transform: `translate(${isGlitching ? activeConfig.rgbOffset : 1}px, 0)`,
          clipPath: isGlitching
            ? `polygon(0 ${Math.random() * 100}%, 100% ${Math.random() * 100}%, 100% ${Math.random() * 100}%, 0 ${Math.random() * 100}%)`
            : 'none',
          transition: isGlitching ? 'none' : 'transform 0.3s',
        }}
        aria-hidden="true"
      >
        {text}
      </span>

      {/* スキャンライン (グリッチ中のみ) */}
      {isGlitching && (
        <span
          className="absolute inset-0 z-20 pointer-events-none overflow-hidden"
          style={{
            background: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(0, 0, 0, 0.3) 2px,
              rgba(0, 0, 0, 0.3) 4px
            )`,
          }}
          aria-hidden="true"
        />
      )}

      {/* ノイズバー (グリッチ中のみ) */}
      {isGlitching && (
        <>
          <span
            className="absolute z-30 left-0 right-0 h-1 bg-white/50"
            style={{
              top: `${Math.random() * 100}%`,
              transform: `translateX(${(Math.random() - 0.5) * 20}px)`,
            }}
            aria-hidden="true"
          />
          <span
            className="absolute z-30 left-0 right-0 h-0.5 bg-cyan-400/80"
            style={{
              top: `${Math.random() * 100}%`,
              width: `${50 + Math.random() * 50}%`,
            }}
            aria-hidden="true"
          />
        </>
      )}

      {/* グリッチアニメーション用スタイル */}
      <style jsx>{`
        @keyframes glitch-skew {
          0%, 100% {
            transform: skew(0deg);
          }
          20% {
            transform: skew(-2deg);
          }
          40% {
            transform: skew(2deg);
          }
          60% {
            transform: skew(-1deg);
          }
          80% {
            transform: skew(1deg);
          }
        }

        @keyframes glitch-jitter {
          0%, 100% {
            transform: translate(0);
          }
          20% {
            transform: translate(-2px, 1px);
          }
          40% {
            transform: translate(2px, -1px);
          }
          60% {
            transform: translate(-1px, -1px);
          }
          80% {
            transform: translate(1px, 1px);
          }
        }

        span:hover {
          animation: glitch-skew 0.5s infinite;
        }
      `}</style>
    </span>
  );
}
