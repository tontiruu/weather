'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface EpicTransitionProps {
  isActive: boolean;
  onComplete?: () => void;
  duration?: number;
}

// 粒子の型定義
interface Particle {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  size: number;
  color: string;
  delay: number;
  speed: number;
  type: 'normal' | 'spark' | 'glow';
}

// 稲妻の型定義
interface Lightning {
  id: number;
  path: string;
  delay: number;
  duration: number;
  color: string;
  width: number;
}

// エネルギーリングの型定義
interface EnergyRing {
  id: number;
  delay: number;
  scale: number;
  color: string;
}

// 爆発パーティクルの型定義
interface ExplosionParticle {
  id: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
  speed: number;
}

// シャードの型定義
interface Shard {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
}

export default function EpicTransition({
  isActive,
  onComplete,
  duration = 3000,
}: EpicTransitionProps) {
  const [phase, setPhase] = useState<'idle' | 'converge' | 'explode' | 'warp' | 'reveal'>('idle');
  const [particles, setParticles] = useState<Particle[]>([]);
  const [lightnings, setLightnings] = useState<Lightning[]>([]);
  const [energyRings, setEnergyRings] = useState<EnergyRing[]>([]);
  const [screenFlash, setScreenFlash] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // ランダムな稲妻パスを生成
  const generateLightningPath = useCallback(() => {
    const startX = 50 + (Math.random() - 0.5) * 20;
    const startY = 50 + (Math.random() - 0.5) * 20;
    let path = `M ${startX} ${startY}`;
    let currentX = startX;
    let currentY = startY;

    const segments = 8 + Math.floor(Math.random() * 6);
    const direction = Math.random() * Math.PI * 2;

    for (let i = 0; i < segments; i++) {
      const length = 10 + Math.random() * 20;
      const angle = direction + (Math.random() - 0.5) * 1.5;
      currentX += Math.cos(angle) * length;
      currentY += Math.sin(angle) * length;
      path += ` L ${currentX} ${currentY}`;
    }

    return path;
  }, []);

  // 粒子を生成（250個に増加 + タイプ別）
  const generateParticles = useCallback(() => {
    const colors = ['#00d4ff', '#a855f7', '#ec4899', '#00ff87', '#fbbf24', '#ff6b6b', '#4ecdc4'];
    const types: Array<'normal' | 'spark' | 'glow'> = ['normal', 'spark', 'glow'];
    const newParticles: Particle[] = [];

    for (let i = 0; i < 250; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 120;
      const type = types[Math.floor(Math.random() * types.length)];
      newParticles.push({
        id: i,
        x: 50 + Math.cos(angle) * distance,
        y: 50 + Math.sin(angle) * distance,
        targetX: 50 + (Math.random() - 0.5) * 8,
        targetY: 50 + (Math.random() - 0.5) * 8,
        size: type === 'glow' ? 4 + Math.random() * 8 : type === 'spark' ? 1 + Math.random() * 3 : 2 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.6,
        speed: 0.4 + Math.random() * 0.6,
        type,
      });
    }

    return newParticles;
  }, []);

  // 稲妻を生成（15本に増加 + カラーバリエーション）
  const generateLightnings = useCallback(() => {
    const lightningColors = ['#00d4ff', '#a855f7', '#00ff87', '#ffffff', '#ec4899'];
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      path: generateLightningPath(),
      delay: i * 0.06,
      duration: 0.12 + Math.random() * 0.15,
      color: lightningColors[Math.floor(Math.random() * lightningColors.length)],
      width: 2 + Math.random() * 3,
    }));
  }, [generateLightningPath]);

  // エネルギーリングを生成（8つに増加 + カラーバリエーション）
  const generateEnergyRings = useCallback(() => {
    const ringColors = ['#00d4ff', '#a855f7', '#00ff87', '#ec4899'];
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      delay: i * 0.1,
      scale: 1 + i * 0.4,
      color: ringColors[i % ringColors.length],
    }));
  }, []);

  // 遷移シーケンス
  useEffect(() => {
    if (!isActive) {
      setPhase('idle');
      return;
    }

    // Phase 1: Converge (粒子収束)
    setPhase('converge');
    setParticles(generateParticles());

    const explodeTimer = setTimeout(() => {
      // Phase 2: Explode (爆発)
      setPhase('explode');
      setLightnings(generateLightnings());
      setEnergyRings(generateEnergyRings());
      setScreenFlash(1);

      // フラッシュリセット
      setTimeout(() => setScreenFlash(0), 150);
      setTimeout(() => setScreenFlash(0.5), 300);
      setTimeout(() => setScreenFlash(0), 450);
    }, duration * 0.35);

    const warpTimer = setTimeout(() => {
      // Phase 3: Warp (ワープ)
      setPhase('warp');
      setScreenFlash(0.3);
    }, duration * 0.6);

    const revealTimer = setTimeout(() => {
      // Phase 4: Reveal (リビール)
      setPhase('reveal');
      setScreenFlash(1);
      setTimeout(() => setScreenFlash(0), 200);
    }, duration * 0.85);

    const completeTimer = setTimeout(() => {
      onComplete?.();
    }, duration);

    return () => {
      clearTimeout(explodeTimer);
      clearTimeout(warpTimer);
      clearTimeout(revealTimer);
      clearTimeout(completeTimer);
    };
  }, [isActive, duration, generateParticles, generateLightnings, generateEnergyRings, onComplete]);

  if (!isActive && phase === 'idle') return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[10000] pointer-events-none overflow-hidden"
      style={{ perspective: '1000px' }}
    >
      {/* 画面フラッシュ */}
      <div
        className="absolute inset-0 bg-white transition-opacity duration-150"
        style={{ opacity: screenFlash }}
      />

      {/* Phase 1: 粒子収束（タイプ別エフェクト強化） */}
      {(phase === 'converge' || phase === 'explode') && (
        <div className="absolute inset-0">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className={`absolute ${particle.type === 'spark' ? 'rounded-sm' : 'rounded-full'}`}
              style={{
                left: `${phase === 'converge' ? particle.x : particle.targetX}%`,
                top: `${phase === 'converge' ? particle.y : particle.targetY}%`,
                width: particle.type === 'spark' ? particle.size * 0.5 : particle.size,
                height: particle.type === 'spark' ? particle.size * 2 : particle.size,
                backgroundColor: particle.color,
                boxShadow: particle.type === 'glow'
                  ? `0 0 ${particle.size * 3}px ${particle.color}, 0 0 ${particle.size * 6}px ${particle.color}, 0 0 ${particle.size * 10}px ${particle.color}`
                  : particle.type === 'spark'
                  ? `0 0 ${particle.size * 4}px ${particle.color}`
                  : `0 0 ${particle.size * 2}px ${particle.color}, 0 0 ${particle.size * 4}px ${particle.color}`,
                transition: phase === 'converge'
                  ? `all ${particle.speed}s ease-out ${particle.delay}s`
                  : 'none',
                transform: phase === 'converge'
                  ? `translate(-50%, -50%) scale(1) ${particle.type === 'spark' ? `rotate(${Math.random() * 360}deg)` : ''}`
                  : `translate(-50%, -50%) scale(${2 + Math.random() * 4})`,
                opacity: phase === 'explode' ? 0 : particle.type === 'glow' ? 0.8 : 1,
                filter: particle.type === 'glow' ? 'blur(1px)' : 'none',
              }}
            />
          ))}
        </div>
      )}

      {/* Phase 2: エネルギーリング（カラーバリエーション + 強化グロー） */}
      {(phase === 'explode' || phase === 'warp') && (
        <div className="absolute inset-0 flex items-center justify-center">
          {/* ショックウェーブ */}
          <div
            className="absolute left-1/2 top-1/2 w-10 h-10 rounded-full border-4 border-white/80"
            style={{
              animation: 'shockwave 0.6s ease-out forwards',
              boxShadow: '0 0 30px #fff, 0 0 60px #00d4ff',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 w-10 h-10 rounded-full border-2 border-cyan-400/60"
            style={{
              animation: 'shockwave 0.8s ease-out 0.1s forwards',
              boxShadow: '0 0 20px #00d4ff',
            }}
          />

          {/* エネルギーリング */}
          {energyRings.map((ring) => (
            <div
              key={ring.id}
              className="absolute w-32 h-32 rounded-full"
              style={{
                border: `4px solid ${ring.color}`,
                animation: `ring-expand 0.8s ease-out ${ring.delay}s forwards`,
                boxShadow: `0 0 30px ${ring.color}, 0 0 60px ${ring.color}, inset 0 0 30px ${ring.color}`,
                opacity: 0,
              }}
            />
          ))}
        </div>
      )}

      {/* Phase 2: 稲妻（カラーバリエーション + 強化グロー） */}
      {phase === 'explode' && (
        <svg className="absolute inset-0 w-full h-full">
          {lightnings.map((lightning) => (
            <g key={lightning.id}>
              {/* メイン稲妻 */}
              <path
                d={lightning.path}
                fill="none"
                stroke={lightning.color}
                strokeWidth={lightning.width}
                strokeLinecap="round"
                style={{
                  filter: `drop-shadow(0 0 10px ${lightning.color}) drop-shadow(0 0 20px ${lightning.color}) drop-shadow(0 0 40px ${lightning.color})`,
                  animation: `lightning-flash ${lightning.duration}s ease-out ${lightning.delay}s`,
                  opacity: 0,
                }}
              />
              {/* グローオーバーレイ */}
              <path
                d={lightning.path}
                fill="none"
                stroke="#ffffff"
                strokeWidth={lightning.width * 0.5}
                strokeLinecap="round"
                style={{
                  filter: `blur(2px)`,
                  animation: `lightning-flash ${lightning.duration}s ease-out ${lightning.delay}s`,
                  opacity: 0,
                }}
              />
            </g>
          ))}
        </svg>
      )}

      {/* Phase 3: ワープトンネル（100本のワープライン + 強化エフェクト） */}
      {phase === 'warp' && (
        <div className="absolute inset-0 flex items-center justify-center">
          {/* 中心のポータル（多層グロー） */}
          <div
            className="absolute w-4 h-4 rounded-full bg-white"
            style={{
              animation: 'portal-expand 0.5s ease-out forwards',
              boxShadow: '0 0 30px #fff, 0 0 60px #00d4ff, 0 0 100px #a855f7, 0 0 150px #ec4899, 0 0 200px #00ff87',
            }}
          />

          {/* セカンダリポータル */}
          <div
            className="absolute w-8 h-8 rounded-full border-2 border-white/50"
            style={{
              animation: 'portal-expand 0.6s ease-out 0.1s forwards',
              boxShadow: '0 0 20px #00d4ff, inset 0 0 20px #a855f7',
            }}
          />

          {/* ワープライン（100本 + カラーバリエーション） */}
          {Array.from({ length: 100 }).map((_, i) => {
            const angle = (i / 100) * Math.PI * 2;
            const length = 40 + Math.random() * 110;
            const colors = [
              'from-cyan-400 via-purple-500 to-transparent',
              'from-purple-500 via-pink-500 to-transparent',
              'from-green-400 via-cyan-400 to-transparent',
              'from-pink-500 via-orange-400 to-transparent',
            ];
            const colorClass = colors[i % colors.length];
            return (
              <div
                key={i}
                className={`absolute bg-gradient-to-r ${colorClass}`}
                style={{
                  width: `${length}%`,
                  height: i % 3 === 0 ? '3px' : '2px',
                  left: '50%',
                  top: '50%',
                  transformOrigin: 'left center',
                  transform: `rotate(${angle}rad)`,
                  animation: `warp-line 0.6s ease-out ${i * 0.008}s forwards`,
                  opacity: 0,
                  boxShadow: i % 5 === 0 ? '0 0 10px currentColor' : 'none',
                }}
              />
            );
          })}
        </div>
      )}

      {/* Phase 4: リビール - グリッチスライス + 爆発パーティクル */}
      {phase === 'reveal' && (
        <div className="absolute inset-0">
          {/* グリッチスライス（20本に増加） */}
          {Array.from({ length: 20 }).map((_, i) => {
            const gradients = [
              'from-cyan-500/30 via-purple-500/30 to-transparent',
              'from-purple-500/30 via-pink-500/30 to-transparent',
              'from-green-400/30 via-cyan-400/30 to-transparent',
              'from-pink-500/30 via-yellow-400/30 to-transparent',
            ];
            return (
              <div
                key={i}
                className={`absolute w-full bg-gradient-to-r ${gradients[i % gradients.length]}`}
                style={{
                  height: '5%',
                  top: `${i * 5}%`,
                  animation: `slice-reveal 0.3s ease-out ${i * 0.03}s forwards`,
                  transform: `translateX(${(i % 2 === 0 ? -1 : 1) * 100}%)`,
                  boxShadow: '0 0 20px currentColor',
                }}
              />
            );
          })}

          {/* 爆発パーティクル */}
          {Array.from({ length: 50 }).map((_, i) => {
            const angle = (i / 50) * Math.PI * 2;
            const distance = 30 + Math.random() * 70;
            const colors = ['#00d4ff', '#a855f7', '#ec4899', '#00ff87', '#fbbf24'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            return (
              <div
                key={`explosion-${i}`}
                className="absolute rounded-full"
                style={{
                  width: 4 + Math.random() * 8,
                  height: 4 + Math.random() * 8,
                  left: '50%',
                  top: '50%',
                  backgroundColor: color,
                  boxShadow: `0 0 10px ${color}, 0 0 20px ${color}`,
                  animation: `explosion-particle 0.5s ease-out ${i * 0.01}s forwards`,
                  transform: `translate(-50%, -50%)`,
                  '--explosion-x': `${Math.cos(angle) * distance}vw`,
                  '--explosion-y': `${Math.sin(angle) * distance}vh`,
                } as React.CSSProperties}
              />
            );
          })}

          {/* 中心フラッシュ */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-white"
            style={{
              animation: 'center-flash 0.4s ease-out forwards',
              boxShadow: '0 0 50px #fff, 0 0 100px #00d4ff, 0 0 150px #a855f7',
            }}
          />
        </div>
      )}

      {/* グローバルスタイル */}
      <style jsx>{`
        @keyframes ring-expand {
          0% {
            transform: scale(0);
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
          100% {
            transform: scale(25);
            opacity: 0;
          }
        }

        @keyframes lightning-flash {
          0% {
            opacity: 1;
            stroke-width: 5;
          }
          30% {
            opacity: 1;
            stroke-width: 3;
          }
          60% {
            opacity: 0.8;
            stroke-width: 2;
          }
          100% {
            opacity: 0;
            stroke-width: 1;
          }
        }

        @keyframes portal-expand {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: scale(150);
            opacity: 0;
          }
        }

        @keyframes warp-line {
          0% {
            opacity: 0;
            transform: rotate(var(--angle, 0rad)) scaleX(0);
          }
          30% {
            opacity: 1;
          }
          70% {
            opacity: 0.8;
          }
          100% {
            opacity: 0;
            transform: rotate(var(--angle, 0rad)) scaleX(1.2);
          }
        }

        @keyframes slice-reveal {
          0% {
            transform: translateX(var(--start-x, -100%));
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
          100% {
            transform: translateX(0);
            opacity: 0;
          }
        }

        @keyframes explosion-particle {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translate(
              calc(-50% + var(--explosion-x, 0)),
              calc(-50% + var(--explosion-y, 0))
            ) scale(0);
            opacity: 0;
          }
        }

        @keyframes center-flash {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
          100% {
            transform: translate(-50%, -50%) scale(30);
            opacity: 0;
          }
        }

        @keyframes shockwave {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(50);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
