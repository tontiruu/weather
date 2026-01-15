'use client';

import { useEffect, useState } from 'react';

interface EdgeScanlineProps {
  interval?: number; // 発生間隔（ミリ秒）
  duration?: number; // アニメーション時間（ミリ秒）
  color?: 'cyan' | 'purple' | 'pink' | 'green';
}

export default function EdgeScanline({
  interval = 7000,
  duration = 2000,
  color = 'cyan'
}: EdgeScanlineProps) {
  const [leftActive, setLeftActive] = useState(false);
  const [rightActive, setRightActive] = useState(false);

  // カラーマッピング
  const getGradientColors = () => {
    switch (color) {
      case 'purple':
        return {
          from: 'rgba(168, 85, 247, 0)',
          via: 'rgba(168, 85, 247, 0.8)',
          to: 'rgba(168, 85, 247, 0)',
          glow: 'rgba(168, 85, 247, 0.5)',
        };
      case 'pink':
        return {
          from: 'rgba(236, 72, 153, 0)',
          via: 'rgba(236, 72, 153, 0.8)',
          to: 'rgba(236, 72, 153, 0)',
          glow: 'rgba(236, 72, 153, 0.5)',
        };
      case 'green':
        return {
          from: 'rgba(0, 255, 135, 0)',
          via: 'rgba(0, 255, 135, 0.8)',
          to: 'rgba(0, 255, 135, 0)',
          glow: 'rgba(0, 255, 135, 0.5)',
        };
      default: // cyan
        return {
          from: 'rgba(0, 245, 255, 0)',
          via: 'rgba(0, 245, 255, 0.8)',
          to: 'rgba(0, 245, 255, 0)',
          glow: 'rgba(0, 245, 255, 0.5)',
        };
    }
  };

  const colors = getGradientColors();

  useEffect(() => {
    // 左側のスキャンライン
    const leftInterval = setInterval(() => {
      setLeftActive(true);
      setTimeout(() => setLeftActive(false), duration);
    }, interval);

    // 右側のスキャンライン（左より少し遅れて発火）
    const rightInterval = setInterval(() => {
      setRightActive(true);
      setTimeout(() => setRightActive(false), duration);
    }, interval + 500);

    // 初回発火（少し遅らせて）
    const initialTimer = setTimeout(() => {
      setLeftActive(true);
      setTimeout(() => setLeftActive(false), duration);
      setTimeout(() => {
        setRightActive(true);
        setTimeout(() => setRightActive(false), duration);
      }, 500);
    }, 2000);

    return () => {
      clearInterval(leftInterval);
      clearInterval(rightInterval);
      clearTimeout(initialTimer);
    };
  }, [interval, duration]);

  return (
    <>
      {/* 左側スキャンライン */}
      <div
        className={`fixed left-0 top-0 w-[2px] h-full pointer-events-none z-40 transition-opacity duration-300 ${
          leftActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, ${colors.from}, ${colors.via} 50%, ${colors.to})`,
            boxShadow: `0 0 20px ${colors.glow}, 0 0 40px ${colors.glow}`,
            animation: leftActive ? `scanline-move ${duration}ms ease-in-out` : 'none',
          }}
        />
        {/* グローエフェクト */}
        <div
          className="absolute inset-0 w-8 -left-4"
          style={{
            background: `linear-gradient(to right, transparent, ${colors.glow}, transparent)`,
            animation: leftActive ? `scanline-move ${duration}ms ease-in-out` : 'none',
          }}
        />
      </div>

      {/* 右側スキャンライン */}
      <div
        className={`fixed right-0 top-0 w-[2px] h-full pointer-events-none z-40 transition-opacity duration-300 ${
          rightActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, ${colors.from}, ${colors.via} 50%, ${colors.to})`,
            boxShadow: `0 0 20px ${colors.glow}, 0 0 40px ${colors.glow}`,
            animation: rightActive ? `scanline-move ${duration}ms ease-in-out` : 'none',
          }}
        />
        {/* グローエフェクト */}
        <div
          className="absolute inset-0 w-8 -right-4"
          style={{
            background: `linear-gradient(to left, transparent, ${colors.glow}, transparent)`,
            animation: rightActive ? `scanline-move ${duration}ms ease-in-out` : 'none',
          }}
        />
      </div>

      <style jsx>{`
        @keyframes scanline-move {
          0% {
            transform: translateY(-100%);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(100%);
            opacity: 0;
          }
        }
      `}</style>
    </>
  );
}
