'use client';

import React, { useMemo, memo } from 'react';
import WeatherIcon from './WeatherIcon';

interface WeatherCardProps {
  temperature: number;
  feelsLike: number;
  condition: string;
  weatherCode: string;
  humidity: number;
  windSpeed: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
}

// パーティクル数を削減（12→6）、アニメーションはCSSのみで制御
const PARTICLE_COUNT = 6;

function WeatherCard({
  temperature,
  feelsLike,
  condition,
  weatherCode,
  humidity,
  windSpeed,
}: WeatherCardProps) {
  // パーティクルを静的に生成（アニメーションなし - パフォーマンス最適化）
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
    }));
  }, []);

  return (
    <div className="relative group transform-gpu">
      {/* ネオンボーダーグロー効果 - CSSの:hoverで制御（state不要） */}
      <div
        className="absolute -inset-0.5 rounded-3xl transition-opacity duration-300 ease-out blur-sm transform-gpu
          bg-gradient-to-r from-cyan-400/30 via-blue-500/30 to-purple-600/30 opacity-0
          group-hover:from-cyan-400 group-hover:via-blue-500 group-hover:to-purple-600 group-hover:opacity-75"
      />

      {/* メインカード */}
      <div className="relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 overflow-hidden">
        {/* 静的パーティクル（アニメーションなし - パフォーマンス優先） */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute rounded-full bg-white/20"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
              }}
            />
          ))}
        </div>

        {/* 内部グラデーションオーバーレイ */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-purple-500/5 pointer-events-none" />

        {/* コンテンツ */}
        <div className="relative z-10 flex flex-col items-center gap-6">
          {/* 天気アイコン */}
          <div className="relative">
            <div className="absolute inset-0 blur-2xl bg-cyan-400/30 rounded-full scale-150" />
            <WeatherIcon code={weatherCode} size={120} animated />
          </div>

          {/* 気温表示 */}
          <div className="text-center">
            <div className="text-7xl font-bold bg-gradient-to-r from-white via-cyan-100 to-white bg-clip-text text-transparent drop-shadow-lg">
              {temperature}°
            </div>
            <div className="mt-2 text-white/60 text-sm tracking-wider uppercase">
              体感 {feelsLike}°C
            </div>
          </div>

          {/* 天気状態 */}
          <div className="px-6 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
            <span className="text-white/90 font-medium tracking-wide">
              {condition}
            </span>
          </div>

          {/* ミニ情報バー */}
          <div className="flex gap-8 mt-2">
            <div className="flex items-center gap-2 text-white/70">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z" />
              </svg>
              <span className="text-sm">{humidity}%</span>
            </div>
            <div className="flex items-center gap-2 text-white/70">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.5 17c0 1.65-1.35 3-3 3s-3-1.35-3-3h2c0 .55.45 1 1 1s1-.45 1-1-.45-1-1-1H2v-2h9.5c1.65 0 3 1.35 3 3zM19 6.5C19 4.57 17.43 3 15.5 3S12 4.57 12 6.5h2c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S16.33 8 15.5 8H2v2h13.5c1.93 0 3.5-1.57 3.5-3.5zm-.5 4.5H2v2h16.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5v2c1.93 0 3.5-1.57 3.5-3.5S20.43 11 18.5 11z" />
              </svg>
              <span className="text-sm">{windSpeed} m/s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// React.memoでメモ化（propsが変わらない限り再レンダリングしない）
export default memo(WeatherCard);
