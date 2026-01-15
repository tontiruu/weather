'use client';

import { useState, useEffect } from 'react';

interface LiveClockProps {
  className?: string;
  showDate?: boolean;
  showSeconds?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function LiveClock({
  className = '',
  showDate = true,
  showSeconds = true,
  size = 'md',
}: LiveClockProps) {
  const [time, setTime] = useState<Date | null>(null);
  const [isSecondPulse, setIsSecondPulse] = useState(false);

  useEffect(() => {
    // 初期化
    setTime(new Date());

    const interval = setInterval(() => {
      setTime(new Date());
      setIsSecondPulse(true);
      setTimeout(() => setIsSecondPulse(false), 500);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  const hours = time.getHours().toString().padStart(2, '0');
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');

  const days = ['日', '月', '火', '水', '木', '金', '土'];
  const dayOfWeek = days[time.getDay()];
  const month = time.getMonth() + 1;
  const date = time.getDate();
  const year = time.getFullYear();

  const sizeClasses = {
    sm: {
      time: 'text-2xl',
      seconds: 'text-lg',
      date: 'text-xs',
      gap: 'gap-1',
    },
    md: {
      time: 'text-4xl md:text-5xl',
      seconds: 'text-2xl md:text-3xl',
      date: 'text-sm',
      gap: 'gap-2',
    },
    lg: {
      time: 'text-6xl md:text-8xl',
      seconds: 'text-4xl md:text-5xl',
      date: 'text-lg',
      gap: 'gap-3',
    },
  };

  const s = sizeClasses[size];

  return (
    <div className={`relative ${className}`}>
      {/* ホログラム風背景エフェクト */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5 blur-2xl" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(0, 212, 255, 0.03) 2px,
              rgba(0, 212, 255, 0.03) 4px
            )`,
          }}
        />
      </div>

      {/* メインコンテンツ */}
      <div className="relative backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-4 md:p-6">
        {/* スキャンライン効果 */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
          style={{
            backgroundImage: `linear-gradient(
              transparent 50%,
              rgba(0, 0, 0, 0.1) 50%
            )`,
            backgroundSize: '100% 4px',
          }}
        />

        {/* 時刻表示 */}
        <div className={`flex items-baseline justify-center ${s.gap} font-mono`}>
          {/* 時 */}
          <div className="relative">
            <span
              className={`${s.time} font-bold bg-gradient-to-b from-white via-cyan-100 to-cyan-200 bg-clip-text text-transparent`}
              style={{
                textShadow: '0 0 30px rgba(0, 212, 255, 0.5)',
              }}
            >
              {hours}
            </span>
          </div>

          {/* コロン */}
          <span
            className={`${s.time} font-bold text-white/60 ${isSecondPulse ? 'opacity-100' : 'opacity-40'} transition-opacity duration-200`}
          >
            :
          </span>

          {/* 分 */}
          <div className="relative">
            <span
              className={`${s.time} font-bold bg-gradient-to-b from-white via-purple-100 to-purple-200 bg-clip-text text-transparent`}
              style={{
                textShadow: '0 0 30px rgba(168, 85, 247, 0.5)',
              }}
            >
              {minutes}
            </span>
          </div>

          {/* 秒 */}
          {showSeconds && (
            <>
              <span
                className={`${s.seconds} font-bold text-white/40 ${isSecondPulse ? 'opacity-100' : 'opacity-40'} transition-opacity duration-200`}
              >
                :
              </span>
              <div className="relative">
                {/* 秒のネオングロー */}
                <div
                  className={`absolute inset-0 blur-lg transition-opacity duration-300 ${isSecondPulse ? 'opacity-100' : 'opacity-50'}`}
                  style={{
                    background: 'radial-gradient(circle, rgba(236, 72, 153, 0.6) 0%, transparent 70%)',
                  }}
                />
                <span
                  className={`relative ${s.seconds} font-bold transition-all duration-300 ${
                    isSecondPulse
                      ? 'text-neon-pink scale-110'
                      : 'text-pink-300 scale-100'
                  }`}
                  style={{
                    textShadow: isSecondPulse
                      ? '0 0 20px rgba(236, 72, 153, 1), 0 0 40px rgba(236, 72, 153, 0.8), 0 0 60px rgba(236, 72, 153, 0.5)'
                      : '0 0 10px rgba(236, 72, 153, 0.5)',
                  }}
                >
                  {seconds}
                </span>
              </div>
            </>
          )}
        </div>

        {/* 日付表示 */}
        {showDate && (
          <div className="mt-4 flex items-center justify-center gap-3">
            {/* 日付 */}
            <div className={`${s.date} font-mono text-white/50 tracking-wider`}>
              <span className="text-cyan-400/80">{year}</span>
              <span className="text-white/30 mx-1">/</span>
              <span className="text-purple-400/80">{month.toString().padStart(2, '0')}</span>
              <span className="text-white/30 mx-1">/</span>
              <span className="text-pink-400/80">{date.toString().padStart(2, '0')}</span>
            </div>

            {/* 区切り線 */}
            <div className="w-px h-4 bg-gradient-to-b from-transparent via-white/30 to-transparent" />

            {/* 曜日 */}
            <div
              className={`${s.date} px-3 py-1 rounded-full border font-medium tracking-widest`}
              style={{
                borderColor: 'rgba(0, 212, 255, 0.3)',
                background: 'rgba(0, 212, 255, 0.1)',
                color: '#00d4ff',
                textShadow: '0 0 10px rgba(0, 212, 255, 0.5)',
              }}
            >
              {dayOfWeek}曜日
            </div>
          </div>
        )}

        {/* 装飾コーナー */}
        <div className="absolute top-2 left-2 w-3 h-3 border-l-2 border-t-2 border-cyan-500/50" />
        <div className="absolute top-2 right-2 w-3 h-3 border-r-2 border-t-2 border-purple-500/50" />
        <div className="absolute bottom-2 left-2 w-3 h-3 border-l-2 border-b-2 border-pink-500/50" />
        <div className="absolute bottom-2 right-2 w-3 h-3 border-r-2 border-b-2 border-cyan-500/50" />
      </div>
    </div>
  );
}
