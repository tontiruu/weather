'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { WeatherCode } from '../lib/constants';

interface WeatherParticlesProps {
  weatherCode: WeatherCode | string;
  intensity?: 'light' | 'normal' | 'heavy';
}

// パーティクル数の設定（超軽量版）
const PARTICLE_COUNTS = {
  rain: { light: 15, normal: 25, heavy: 40 },  // 更に50%削減
  snow: { light: 10, normal: 18, heavy: 25 },  // 更に40%削減
};

// 雨粒の生成
interface RainDrop {
  id: number;
  x: number;
  height: number;
  duration: number;
  delay: number;
  opacity: number;
}

const generateRainDrops = (count: number): RainDrop[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    height: Math.random() * 15 + 15, // 15-30px
    duration: Math.random() * 1 + 0.5, // 0.5-1.5s
    delay: Math.random() * 2,
    opacity: Math.random() * 0.4 + 0.4, // 0.4-0.8
  }));
};

// 雪片の生成
interface SnowFlake {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  swayAmount: number;
}

const generateSnowFlakes = (count: number): SnowFlake[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    size: Math.random() * 4 + 2, // 2-6px
    duration: Math.random() * 5 + 3, // 3-8s
    delay: Math.random() * 5,
    opacity: Math.random() * 0.5 + 0.3, // 0.3-0.8
    swayAmount: Math.random() * 30 + 10, // 10-40px sway
  }));
};

// 雨コンポーネント
function RainParticles({ intensity = 'normal' }: { intensity: 'light' | 'normal' | 'heavy' }) {
  const rainDrops = useMemo(
    () => generateRainDrops(PARTICLE_COUNTS.rain[intensity]),
    [intensity]
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ contain: 'layout style paint' }}>
      {rainDrops.map((drop) => (
        <div
          key={drop.id}
          className="absolute transform-gpu"
          style={{
            left: `${drop.x}%`,
            top: '-30px',
            width: '2px',
            height: `${drop.height}px`,
            background: `linear-gradient(transparent, rgba(100, 180, 255, ${drop.opacity}))`,
            animation: `rain-fall ${drop.duration}s linear ${drop.delay}s infinite`,
            willChange: 'transform',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes rain-fall {
          0% {
            transform: translateY(-100px) translateX(0) rotate(15deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) translateX(30px) rotate(15deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

// 雪コンポーネント
function SnowParticles({ intensity = 'normal' }: { intensity: 'light' | 'normal' | 'heavy' }) {
  const snowFlakes = useMemo(
    () => generateSnowFlakes(PARTICLE_COUNTS.snow[intensity]),
    [intensity]
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ contain: 'layout style paint' }}>
      {snowFlakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute rounded-full transform-gpu"
          style={{
            left: `${flake.x}%`,
            top: '-10px',
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            backgroundColor: `rgba(255, 255, 255, ${flake.opacity})`,
            // box-shadow削除でパフォーマンス改善
            animation: `snow-fall ${flake.duration}s ease-in-out ${flake.delay}s infinite`,
            willChange: 'transform',
            ['--sway-amount' as string]: `${flake.swayAmount}px`,
          }}
        />
      ))}
      <style jsx>{`
        /* 簡略化したアニメーション（回転削除で軽量化） */
        @keyframes snow-fall {
          0% {
            transform: translateY(-10px) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          50% {
            transform: translateY(50vh) translateX(var(--sway-amount));
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) translateX(0);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

// 稲妻コンポーネント
function LightningEffect() {
  const [isFlashing, setIsFlashing] = useState(false);
  const [showBolt, setShowBolt] = useState(false);
  const [boltPosition, setBoltPosition] = useState({ x: 50, rotation: 0 });

  const triggerLightning = useCallback(() => {
    // ランダムな位置と角度
    setBoltPosition({
      x: Math.random() * 60 + 20, // 20-80%
      rotation: Math.random() * 20 - 10, // -10 to 10 degrees
    });

    // フラッシュ開始
    setIsFlashing(true);
    setShowBolt(true);

    // フラッシュ終了
    setTimeout(() => setIsFlashing(false), 150);

    // 稲妻を消す
    setTimeout(() => setShowBolt(false), 300);
  }, []);

  useEffect(() => {
    // 8-20秒のランダム間隔で稲妻を発生（頻度削減）
    const scheduleNextLightning = () => {
      const delay = Math.random() * 12000 + 8000; // 8-20秒
      return setTimeout(() => {
        triggerLightning();
        // 次の稲妻をスケジュール
        const timerId = scheduleNextLightning();
        return () => clearTimeout(timerId);
      }, delay);
    };

    // 初回は3-6秒後
    const initialDelay = Math.random() * 3000 + 3000;
    const initialTimer = setTimeout(() => {
      triggerLightning();
    }, initialDelay);

    const recurringTimer = setTimeout(() => {
      scheduleNextLightning();
    }, initialDelay + 500);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(recurringTimer);
    };
  }, [triggerLightning]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* フラッシュ効果 */}
      <div
        className={`absolute inset-0 transition-opacity duration-100 ${
          isFlashing ? 'opacity-30' : 'opacity-0'
        }`}
        style={{
          backgroundColor: 'white',
          willChange: 'opacity',
        }}
      />

      {/* 稲妻SVG */}
      {showBolt && (
        <div
          className="absolute top-0 transform-gpu"
          style={{
            left: `${boltPosition.x}%`,
            transform: `translateX(-50%) rotate(${boltPosition.rotation}deg)`,
            willChange: 'transform, opacity',
            animation: 'bolt-flash 0.3s ease-out forwards',
          }}
        >
          <svg
            width="80"
            height="300"
            viewBox="0 0 80 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M45 0 L30 100 L50 100 L20 180 L45 180 L10 300 L55 160 L35 160 L60 90 L40 90 L60 0 Z"
              fill="url(#lightning-gradient)"
              filter="url(#glow)"
            />
            <defs>
              <linearGradient id="lightning-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 1)" />
                <stop offset="30%" stopColor="rgba(200, 220, 255, 0.9)" />
                <stop offset="70%" stopColor="rgba(100, 150, 255, 0.7)" />
                <stop offset="100%" stopColor="rgba(80, 100, 200, 0.3)" />
              </linearGradient>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
          </svg>
        </div>
      )}

      <style jsx>{`
        @keyframes bolt-flash {
          0% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
          100% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

// メインコンポーネント
export default function WeatherParticles({
  weatherCode,
  intensity = 'normal',
}: WeatherParticlesProps) {
  // 天気コードに応じてパーティクルを表示
  const renderParticles = () => {
    switch (weatherCode) {
      case 'rainy':
        return <RainParticles intensity={intensity} />;
      case 'snowy':
        return <SnowParticles intensity={intensity} />;
      case 'stormy':
        return (
          <>
            <RainParticles intensity="heavy" />
            <LightningEffect />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
      {renderParticles()}
    </div>
  );
}
