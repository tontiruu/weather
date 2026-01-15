'use client';

import React, { useMemo, memo } from 'react';
import AnimatedNumber from './AnimatedNumber';

// 色配列をコンポーネント外に移動（パフォーマンス最適化）
const DETAIL_COLORS = [
  'from-cyan-500 to-blue-600',
  'from-blue-500 to-indigo-600',
  'from-indigo-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-blue-400 to-cyan-500',
] as const;

interface WeatherDetailsProps {
  humidity: number;
  windSpeed: number;
  pressure: number;
  uvIndex: number;
  visibility: number;
  precipitation: number;
}

interface DetailCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  percentage?: number;
  color: string;
  decimals?: number;
}

function DetailCard({ icon, label, value, unit, percentage, color, decimals = 0 }: DetailCardProps) {
  return (
    <div className="group relative transform-gpu">
      {/* ホバーグロー効果 */}
      <div
        className={`absolute -inset-0.5 rounded-2xl blur-md opacity-0 group-hover:opacity-50 transition-opacity duration-300 ease-out bg-gradient-to-br ${color}`}
      />

      {/* カード本体 - シンプルなtransformのみ（ForecastBar方式） */}
      <div
        className="relative backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-5 transform-gpu transition-transform duration-300 ease-out hover:scale-[1.02]"
        style={{ willChange: 'transform' }}
      >
        {/* 背景グラデーション - ホバー時にopacityで表示 */}
        <div
          className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300 ease-out bg-gradient-to-br ${color}`}
        />

        <div className="relative z-10">
          {/* ヘッダー: アイコン + ラベル */}
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${color} shadow-lg`}>
              {icon}
            </div>
            <span className="text-white/60 text-sm font-medium tracking-wide uppercase">
              {label}
            </span>
          </div>

          {/* 数値表示 - カウントアップアニメーション */}
          <div className="flex items-baseline gap-1 mb-3">
            <AnimatedNumber
              value={value}
              duration={1500}
              decimals={decimals}
              className="text-3xl font-bold text-white"
            />
            <span className="text-white/50 text-sm">{unit}</span>
          </div>

          {/* プログレスバー/ゲージ */}
          {percentage !== undefined && (
            <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${color} transition-all duration-700 ease-out`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
              {/* ゲージのグロー効果 */}
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${color} blur-sm opacity-60`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WeatherDetails({
  humidity,
  windSpeed,
  pressure,
  uvIndex,
  visibility,
  precipitation,
}: WeatherDetailsProps) {
  // useMemoで詳細データをメモ化（不要な再計算を防止）
  const details = useMemo<Omit<DetailCardProps, 'color'>[]>(() => [
    {
      icon: (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zm0 18c-3.35 0-6-2.57-6-6.2 0-2.34 1.95-5.44 6-9.14 4.05 3.7 6 6.79 6 9.14 0 3.63-2.65 6.2-6 6.2z" />
        </svg>
      ),
      label: '湿度',
      value: humidity,
      unit: '%',
      percentage: humidity,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14.5 17c0 1.65-1.35 3-3 3s-3-1.35-3-3h2c0 .55.45 1 1 1s1-.45 1-1-.45-1-1-1H2v-2h9.5c1.65 0 3 1.35 3 3zM19 6.5C19 4.57 17.43 3 15.5 3S12 4.57 12 6.5h2c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S16.33 8 15.5 8H2v2h13.5c1.93 0 3.5-1.57 3.5-3.5zm-.5 4.5H2v2h16.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5v2c1.93 0 3.5-1.57 3.5-3.5S20.43 11 18.5 11z" />
        </svg>
      ),
      label: '風速',
      value: windSpeed,
      unit: 'm/s',
      percentage: Math.min((windSpeed / 20) * 100, 100),
      decimals: 1,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
        </svg>
      ),
      label: '気圧',
      value: pressure,
      unit: 'hPa',
      percentage: ((pressure - 980) / 60) * 100,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z" />
        </svg>
      ),
      label: 'UV指数',
      value: uvIndex,
      unit: '',
      percentage: (uvIndex / 11) * 100,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
        </svg>
      ),
      label: '視界',
      value: visibility,
      unit: 'km',
      percentage: (visibility / 20) * 100,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h.71C7.37 7.69 9.48 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3s-1.34 3-3 3z" />
        </svg>
      ),
      label: '降水確率',
      value: precipitation,
      unit: '%',
      percentage: precipitation,
    },
  ], [humidity, windSpeed, pressure, uvIndex, visibility, precipitation]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {details.map((detail, index) => (
        <DetailCard
          key={detail.label}
          {...detail}
          color={DETAIL_COLORS[index]}
          decimals={detail.decimals || 0}
        />
      ))}
    </div>
  );
}

// React.memoでメモ化（propsが変わらない限り再レンダリングしない）
export default memo(WeatherDetails);
