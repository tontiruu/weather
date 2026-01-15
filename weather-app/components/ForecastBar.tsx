'use client';

import React from 'react';
import WeatherIcon from './WeatherIcon';

interface ForecastBarProps {
  day: string;
  high: number;
  low: number;
  weatherCode: string;
  precipitation: number;
  isToday?: boolean;
}

// 温度に応じた色を計算 (赤〜青グラデーション)
const getTempColor = (temp: number): string => {
  if (temp >= 35) return '#EF4444'; // 猛暑 - 赤
  if (temp >= 30) return '#F97316'; // 暑い - オレンジ
  if (temp >= 25) return '#FACC15'; // 暖かい - 黄色
  if (temp >= 20) return '#84CC16'; // 快適 - 黄緑
  if (temp >= 15) return '#22D3EE'; // 涼しい - シアン
  if (temp >= 10) return '#3B82F6'; // 寒い - 青
  if (temp >= 0) return '#6366F1';  // かなり寒い - インディゴ
  return '#8B5CF6'; // 極寒 - パープル
};

// 降水確率に応じた色
const getPrecipColor = (precip: number): string => {
  if (precip >= 80) return 'text-blue-400';
  if (precip >= 50) return 'text-blue-300';
  if (precip >= 30) return 'text-cyan-300';
  return 'text-white/40';
};

export default function ForecastBar({
  day,
  high,
  low,
  weatherCode,
  precipitation,
  isToday = false,
}: ForecastBarProps) {
  return (
    <div
      className={`
        relative flex flex-col items-center p-3 rounded-xl
        transition-transform duration-300 ease-out cursor-pointer transform-gpu
        hover:scale-105 hover:bg-white/10
        ${isToday ? 'bg-white/10 ring-1 ring-cyan-400/30' : 'bg-transparent'}
      `}
      style={{ willChange: 'transform' }}
    >
      {/* 今日バッジ */}
      {isToday && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-cyan-500/80 rounded-full">
          <span className="text-[10px] font-bold text-white tracking-wider">TODAY</span>
        </div>
      )}

      {/* 曜日/日付 */}
      <div className={`text-sm font-medium mb-2 ${isToday ? 'text-cyan-300' : 'text-white/60'}`}>
        {day}
      </div>

      {/* 天気アイコン */}
      <div className="mb-2">
        <WeatherIcon code={weatherCode} size={36} animated={true} />
      </div>

      {/* 最高気温 */}
      <div
        className="text-lg font-bold mb-1"
        style={{ color: getTempColor(high) }}
      >
        {high}°
      </div>

      {/* 温度バー */}
      <div className="w-1 h-8 rounded-full bg-white/10 overflow-hidden mb-1">
        <div
          className="w-full rounded-full transition-all duration-500"
          style={{
            height: `${Math.max(20, ((high - low) / 20) * 100)}%`,
            background: `linear-gradient(to bottom, ${getTempColor(high)}, ${getTempColor(low)})`,
            boxShadow: `0 0 8px ${getTempColor(high)}40`,
          }}
        />
      </div>

      {/* 最低気温 */}
      <div
        className="text-sm text-white/50 mb-2"
        style={{ color: getTempColor(low) }}
      >
        {low}°
      </div>

      {/* 降水確率 */}
      <div className={`text-xs ${getPrecipColor(precipitation)}`}>
        {precipitation}%
      </div>

      {/* ホバー時のグロー効果 */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, ${getTempColor(high)}10 0%, transparent 70%)`,
        }}
      />
    </div>
  );
}
