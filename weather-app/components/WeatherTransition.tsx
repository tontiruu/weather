'use client';

import { useState, useEffect, useRef } from 'react';
import { WeatherCode, weatherTransitionColors, weatherEmoji } from '../lib/constants';
import { noiseTexture } from '../lib/textures';

interface WeatherTransitionProps {
  isActive: boolean;
  fromWeather: string;
  toWeather: string;
  onComplete?: () => void;
}

// トランジションタイプ
type TransitionType = 'wipe' | 'dissolve' | 'glitch' | 'zoom';

// 天気アイコン（簡易版）- 共通定数を使用
const TransitionWeatherIcon = ({ weatherCode, className = '' }: { weatherCode: string; className?: string }) => {
  return (
    <span className={`${className}`} role="img" aria-label={weatherCode}>
      {weatherEmoji[weatherCode as WeatherCode] || '🌤️'}
    </span>
  );
};

export default function WeatherTransition({
  isActive,
  fromWeather,
  toWeather,
  onComplete,
}: WeatherTransitionProps) {
  const [phase, setPhase] = useState<'idle' | 'entering' | 'active' | 'exiting'>('idle');
  const [transitionType, setTransitionType] = useState<TransitionType>('dissolve');
  const [showIcon, setShowIcon] = useState(false);

  // コールバックをrefで保持（依存配列からonCompleteを除外するため）
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // トランジションをランダムに選択
  useEffect(() => {
    if (isActive) {
      const types: TransitionType[] = ['wipe', 'dissolve', 'glitch', 'zoom'];
      setTransitionType(types[Math.floor(Math.random() * types.length)]);
      setPhase('entering');

      // フェーズ進行
      const enterTimer = setTimeout(() => {
        setPhase('active');
        setShowIcon(true);
      }, 200);

      const exitTimer = setTimeout(() => {
        setPhase('exiting');
        setShowIcon(false);
      }, 600);

      const completeTimer = setTimeout(() => {
        setPhase('idle');
        onCompleteRef.current?.();
      }, 1000);

      return () => {
        clearTimeout(enterTimer);
        clearTimeout(exitTimer);
        clearTimeout(completeTimer);
      };
    }
  }, [isActive]); // onCompleteを依存配列から除外

  if (phase === 'idle') return null;

  const toColors = weatherTransitionColors[toWeather as WeatherCode] || weatherTransitionColors.sunny;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden">
      {/* ワイプトランジション */}
      {transitionType === 'wipe' && (
        <>
          <div
            className={`
              absolute inset-y-0 left-0 w-full bg-gradient-to-r ${toColors.primary}
              transform transition-transform duration-700 ease-in-out
              ${phase === 'entering' ? '-translate-x-full' : ''}
              ${phase === 'active' ? 'translate-x-0' : ''}
              ${phase === 'exiting' ? 'translate-x-full' : ''}
            `}
            style={{ opacity: 0.9 }}
          />
          {/* エッジグロー */}
          <div
            className={`
              absolute inset-y-0 w-32 bg-gradient-to-r from-transparent to-white/50
              transform transition-all duration-700 ease-in-out
              ${phase === 'entering' ? 'left-0 -translate-x-full' : ''}
              ${phase === 'active' ? 'left-1/2 -translate-x-1/2' : ''}
              ${phase === 'exiting' ? 'right-0 translate-x-full' : ''}
            `}
            style={{
              filter: `blur(20px) drop-shadow(0 0 40px ${toColors.glow})`,
            }}
          />
        </>
      )}

      {/* ディゾルブトランジション */}
      {transitionType === 'dissolve' && (
        <div
          className={`
            absolute inset-0 bg-gradient-radial ${toColors.secondary}
            transition-opacity duration-700 ease-in-out
            ${phase === 'entering' ? 'opacity-0' : ''}
            ${phase === 'active' ? 'opacity-80' : ''}
            ${phase === 'exiting' ? 'opacity-0' : ''}
          `}
          style={{
            background: `radial-gradient(circle at center, ${toColors.glow} 0%, transparent 70%)`,
            filter: 'blur(60px)',
          }}
        />
      )}

      {/* グリッチトランジション */}
      {transitionType === 'glitch' && (
        <>
          {/* グリッチスライス */}
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className={`
                absolute left-0 right-0 bg-gradient-to-r ${toColors.primary}
                transition-all duration-100
                ${phase === 'active' ? 'opacity-80' : 'opacity-0'}
              `}
              style={{
                top: `${i * 10}%`,
                height: '10%',
                transform: phase === 'active'
                  ? `translateX(${(Math.random() - 0.5) * 100}px)`
                  : 'translateX(0)',
                animationDelay: `${i * 0.02}s`,
              }}
            />
          ))}

          {/* ノイズオーバーレイ */}
          <div
            className={`
              absolute inset-0 mix-blend-overlay
              transition-opacity duration-300
              ${phase === 'active' ? 'opacity-30' : 'opacity-0'}
            `}
            style={{
              backgroundImage: noiseTexture,
            }}
          />

          {/* 走査線 */}
          <div
            className={`
              absolute inset-0 pointer-events-none
              ${phase === 'active' ? 'animate-glitch-scan' : ''}
            `}
            style={{
              background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
            }}
          />
        </>
      )}

      {/* ズームトランジション */}
      {transitionType === 'zoom' && (
        <div
          className={`
            absolute inset-0 flex items-center justify-center
            transition-all duration-700 ease-out
          `}
        >
          {/* 放射状グロー */}
          <div
            className={`
              absolute w-[200vmax] h-[200vmax] rounded-full
              bg-gradient-radial ${toColors.secondary}
              transition-all duration-700 ease-out
              ${phase === 'entering' ? 'scale-0 opacity-0' : ''}
              ${phase === 'active' ? 'scale-100 opacity-60' : ''}
              ${phase === 'exiting' ? 'scale-150 opacity-0' : ''}
            `}
            style={{
              background: `radial-gradient(circle, ${toColors.glow} 0%, transparent 50%)`,
            }}
          />

          {/* 中心リング */}
          {[1, 2, 3].map((ring) => (
            <div
              key={ring}
              className={`
                absolute rounded-full border-2
                transition-all duration-700 ease-out
                ${phase === 'entering' ? 'scale-0 opacity-0' : ''}
                ${phase === 'active' ? 'scale-100 opacity-60' : ''}
                ${phase === 'exiting' ? 'scale-[2] opacity-0' : ''}
              `}
              style={{
                width: `${ring * 100}px`,
                height: `${ring * 100}px`,
                borderColor: toColors.glow,
                transitionDelay: `${ring * 0.1}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* 天気アイコン - すべてのトランジションで表示 */}
      <div
        className={`
          absolute inset-0 flex items-center justify-center
          transition-all duration-500 ease-out
          ${showIcon ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}
        `}
      >
        <div className="relative">
          {/* アイコングロー */}
          <div
            className="absolute inset-0 blur-3xl animate-pulse"
            style={{
              background: toColors.glow,
              transform: 'scale(3)',
            }}
          />

          {/* メインアイコン */}
          <TransitionWeatherIcon
            weatherCode={toWeather}
            className={`
              relative text-[120px] md:text-[160px]
              filter drop-shadow-2xl
              animate-bounce-in
            `}
          />
        </div>
      </div>

      {/* スタイル */}
      <style jsx>{`
        @keyframes glitch-scan {
          0%, 100% { transform: translateY(0); }
          10% { transform: translateY(-5%); }
          20% { transform: translateY(5%); }
          30% { transform: translateY(-3%); }
          40% { transform: translateY(3%); }
          50% { transform: translateY(-2%); }
          60% { transform: translateY(2%); }
          70% { transform: translateY(-1%); }
          80% { transform: translateY(1%); }
          90% { transform: translateY(0); }
        }

        @keyframes bounce-in {
          0% {
            transform: scale(0.3);
            opacity: 0;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .animate-glitch-scan {
          animation: glitch-scan 0.3s ease-in-out infinite;
        }

        .animate-bounce-in {
          animation: bounce-in 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
