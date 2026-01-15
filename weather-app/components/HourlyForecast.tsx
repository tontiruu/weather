'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import WeatherIcon from './WeatherIcon';
import type { HourlyForecast as HourlyForecastType } from '../types/weather';

interface HourlyForecastProps {
  hourlyData: HourlyForecastType[];
  className?: string;
}

// スクロール量（アイテム3.5個分）
const SCROLL_AMOUNT = 308;

// 温度に応じた色を計算 (ForecastBarと同じロジック)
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

// 現在時刻かどうか判定
const isCurrentHour = (timeString: string): boolean => {
  const now = new Date();
  const currentHour = now.getHours().toString().padStart(2, '0');
  return timeString.startsWith(currentHour);
};

export default function HourlyForecast({
  hourlyData,
  className = '',
}: HourlyForecastProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // スクロール状態の更新
  const updateScrollState = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
    }
  }, []);

  // 初回マウント時にNowが左から3〜4番目になる位置にスクロール
  useEffect(() => {
    if (scrollRef.current && hourlyData.length > 0) {
      const currentIndex = hourlyData.findIndex(h => isCurrentHour(h.time));
      if (currentIndex >= 0) {
        const itemWidth = 88; // 各アイテムの幅 + gap
        // Nowを左から3番目（index 2）に表示するため、currentIndex - 2 の位置にスクロール
        const targetScrollLeft = Math.max(0, (currentIndex - 2) * itemWidth);
        scrollRef.current.scrollLeft = targetScrollLeft;
      }
      // 少し遅延してスクロール状態を更新
      setTimeout(updateScrollState, 100);
    }
  }, [hourlyData, updateScrollState]);

  // スクロールボタンハンドラ
  const scroll = useCallback((direction: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -SCROLL_AMOUNT : SCROLL_AMOUNT,
        behavior: 'smooth',
      });
    }
  }, []);

  // マウスホイールで横スクロール
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (scrollRef.current) {
      // 縦スクロールを横スクロールに変換
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        scrollRef.current.scrollBy({
          left: e.deltaY,
          behavior: 'auto',
        });
      }
    }
  }, []);

  if (hourlyData.length === 0) {
    return (
      <div className={`text-center py-8 text-white/40 ${className}`}>
        時間ごとの予報データを読み込み中...
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* セクションタイトル */}
      <div className="flex items-center gap-4 mb-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
        <h3 className="text-xs font-medium tracking-[0.3em] uppercase text-white/50 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          24-HOUR FORECAST
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
        </h3>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
      </div>

      {/* スクロールコンテナ - ボタン用のpadding確保 */}
      <div className="relative group px-6">
        {/* 左スクロールボタン - サイバーパンク風 - z-30 + pointer-events-auto */}
        <button
          onClick={() => scroll('left')}
          disabled={!canScrollLeft}
          className={`absolute left-0 top-1/2 -translate-y-1/2 z-30 w-10 h-10
            backdrop-blur-xl bg-black/70 border-2 rounded-full
            flex items-center justify-center
            transition-all duration-300 transform-gpu
            shadow-lg pointer-events-auto
            ${canScrollLeft
              ? 'opacity-100 border-cyan-400/60 hover:bg-cyan-500/20 hover:border-cyan-400 hover:scale-110 hover:shadow-cyan-400/30 cursor-pointer'
              : 'opacity-30 border-white/10 cursor-not-allowed'}
          `}
          aria-label="前の時間へスクロール"
          style={{ pointerEvents: 'auto' }}
        >
          <svg className={`w-5 h-5 transition-colors ${canScrollLeft ? 'text-cyan-400' : 'text-white/30'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* 右スクロールボタン - サイバーパンク風 - z-30 + pointer-events-auto */}
        <button
          onClick={() => scroll('right')}
          disabled={!canScrollRight}
          className={`absolute right-0 top-1/2 -translate-y-1/2 z-30 w-10 h-10
            backdrop-blur-xl bg-black/70 border-2 rounded-full
            flex items-center justify-center
            transition-all duration-300 transform-gpu
            shadow-lg pointer-events-auto
            ${canScrollRight
              ? 'opacity-100 border-cyan-400/60 hover:bg-cyan-500/20 hover:border-cyan-400 hover:scale-110 hover:shadow-cyan-400/30 cursor-pointer'
              : 'opacity-30 border-white/10 cursor-not-allowed'}
          `}
          aria-label="次の時間へスクロール"
          style={{ pointerEvents: 'auto' }}
        >
          <svg className={`w-5 h-5 transition-colors ${canScrollRight ? 'text-cyan-400' : 'text-white/30'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* 左右フェードグラデーション - z-indexをボタンより下に */}
        <div className={`absolute left-6 top-0 bottom-0 w-12 bg-gradient-to-r from-slate-900/80 to-transparent pointer-events-none z-10 transition-opacity duration-300 ${canScrollLeft ? 'opacity-100' : 'opacity-50'}`} />
        <div className={`absolute right-6 top-0 bottom-0 w-12 bg-gradient-to-l from-slate-900/80 to-transparent pointer-events-none z-10 transition-opacity duration-300 ${canScrollRight ? 'opacity-100' : 'opacity-50'}`} />

        {/* スクロールエリア - マウスホイール対応 + カスタムスクロールバー */}
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          onWheel={handleWheel}
          className="flex gap-2 overflow-x-auto px-10 py-2 snap-x snap-mandatory cyber-scrollbar"
        >
          {hourlyData.map((hour, index) => {
            const isCurrent = isCurrentHour(hour.time);

            return (
              <div
                key={`${hour.time}-${index}`}
                className={`
                  relative flex-shrink-0 flex flex-col items-center
                  w-20 p-3 rounded-xl snap-start
                  backdrop-blur-md border transition-all duration-300
                  transform-gpu hover:scale-105
                  ${isCurrent
                    ? 'bg-cyan-500/20 border-cyan-400/50 ring-1 ring-cyan-400/30 shadow-lg shadow-cyan-400/20'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }
                `}
                style={{ willChange: 'transform' }}
              >
                {/* 現在時刻バッジ */}
                {isCurrent && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-cyan-500 rounded-full">
                    <span className="text-[8px] font-bold text-white tracking-wider">NOW</span>
                  </div>
                )}

                {/* 時刻 */}
                <div className={`text-xs font-mono mb-2 ${isCurrent ? 'text-cyan-300 font-semibold' : 'text-white/60'}`}>
                  {hour.time}
                </div>

                {/* 天気アイコン */}
                <div className="mb-2 relative">
                  {isCurrent && (
                    <div className="absolute inset-0 blur-xl bg-cyan-400/30 rounded-full scale-150" />
                  )}
                  <WeatherIcon code={hour.weatherCode} size={32} animated={isCurrent} />
                </div>

                {/* 気温 */}
                <div
                  className="text-lg font-bold mb-1 tabular-nums"
                  style={{ color: getTempColor(hour.temperature) }}
                >
                  {hour.temperature}°
                </div>

                {/* 降水確率 */}
                <div className={`text-[10px] flex items-center gap-1 ${getPrecipColor(hour.precipitation)}`}>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z" />
                  </svg>
                  <span className="tabular-nums">{hour.precipitation}%</span>
                </div>

                {/* ホバーグロー */}
                <div
                  className="absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at center, ${getTempColor(hour.temperature)}15 0%, transparent 70%)`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* タイムライン */}
      <div className="relative h-1 mt-4 mx-8 bg-white/10 rounded-full overflow-hidden">
        {/* 進行バー */}
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full"
          style={{
            width: `${((hourlyData.findIndex(h => isCurrentHour(h.time)) + 1) / hourlyData.length) * 100}%`,
          }}
        />
        {/* グロー効果 */}
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full blur-sm opacity-60"
          style={{
            width: `${((hourlyData.findIndex(h => isCurrentHour(h.time)) + 1) / hourlyData.length) * 100}%`,
          }}
        />
      </div>

      {/* カスタムスクロールバー + スタイル */}
      <style jsx>{`
        /* サイバーパンク風カスタムスクロールバー */
        .cyber-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(34, 211, 238, 0.5) rgba(255, 255, 255, 0.1);
        }

        .cyber-scrollbar::-webkit-scrollbar {
          height: 6px;
        }

        .cyber-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
          margin: 0 40px;
        }

        .cyber-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(90deg, rgba(34, 211, 238, 0.6), rgba(168, 85, 247, 0.6));
          border-radius: 3px;
          box-shadow: 0 0 8px rgba(34, 211, 238, 0.4);
        }

        .cyber-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(90deg, rgba(34, 211, 238, 0.8), rgba(168, 85, 247, 0.8));
          box-shadow: 0 0 12px rgba(34, 211, 238, 0.6);
        }

        /* スムーズスクロール */
        .cyber-scrollbar {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  );
}
