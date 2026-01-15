'use client';

import { useState, useEffect, useRef } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
}

export default function MouseFollower() {
  // 描画用のstate（レンダリングに必要なもののみ）
  const [followerPos, setFollowerPos] = useState({ x: 0, y: 0 });
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isHovering, setIsHovering] = useState(false);
  const [hue, setHue] = useState(180);

  // マウス位置はrefで管理（stateにすると再レンダリングが多発）
  const mousePosRef = useRef({ x: 0, y: 0 });
  const particleIdRef = useRef(0);
  const hueRef = useRef(180);
  const animationFrameRef = useRef<number>();

  // マウス位置追跡（refを更新するのみ、stateは更新しない）
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // refを直接更新（再レンダリングを引き起こさない）
      mousePosRef.current = { x: e.clientX, y: e.clientY };

      // ホバー要素検出
      const target = e.target as HTMLElement;
      const isHoverElement = target.closest('button, a, [data-hover]');
      setIsHovering(!!isHoverElement);

      // パーティクル生成 (一定確率で)
      if (Math.random() > 0.7) {
        const newParticle: Particle = {
          id: particleIdRef.current++,
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4 - 2,
          life: 1,
          maxLife: 1,
          size: Math.random() * 6 + 2,
          hue: hueRef.current + Math.random() * 60 - 30,
        };
        setParticles(prev => [...prev.slice(-30), newParticle]);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []); // 依存配列を空に！hueはrefから参照

  // フォロワー位置の遅延追従（依存配列を空にして1回だけ実行）
  useEffect(() => {
    const animate = () => {
      // refから最新のマウス位置を取得
      const mousePos = mousePosRef.current;

      setFollowerPos(prev => ({
        x: prev.x + (mousePos.x - prev.x) * 0.15,
        y: prev.y + (mousePos.y - prev.y) * 0.15,
      }));

      // パーティクル更新
      setParticles(prev =>
        prev
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.1, // 重力
            life: p.life - 0.02,
          }))
          .filter(p => p.life > 0)
      );

      // 色相を徐々に変化（refも同時更新）
      setHue(prev => {
        const newHue = (prev + 0.5) % 360;
        hueRef.current = newHue;
        return newHue;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []); // 依存配列を空に！mousePosはrefから参照

  return (
    <div className="fixed inset-0 pointer-events-none z-[9998]">
      {/* パーティクル */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: particle.x,
            top: particle.y,
            width: particle.size * particle.life,
            height: particle.size * particle.life,
            background: `hsla(${particle.hue}, 100%, 60%, ${particle.life * 0.8})`,
            boxShadow: `0 0 ${particle.size * 2}px hsla(${particle.hue}, 100%, 60%, ${particle.life * 0.5})`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}

      {/* メインオーブ - 外側グロー */}
      <div
        className="absolute rounded-full transition-all duration-100"
        style={{
          left: followerPos.x,
          top: followerPos.y,
          width: isHovering ? 80 : 50,
          height: isHovering ? 80 : 50,
          background: `radial-gradient(circle, hsla(${hue}, 100%, 60%, 0.3) 0%, transparent 70%)`,
          filter: 'blur(10px)',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* メインオーブ - コア */}
      <div
        className="absolute rounded-full transition-all duration-200"
        style={{
          left: followerPos.x,
          top: followerPos.y,
          width: isHovering ? 24 : 12,
          height: isHovering ? 24 : 12,
          background: `linear-gradient(135deg, hsl(${hue}, 100%, 60%) 0%, hsl(${(hue + 60) % 360}, 100%, 60%) 100%)`,
          boxShadow: `
            0 0 20px hsla(${hue}, 100%, 60%, 0.8),
            0 0 40px hsla(${hue}, 100%, 60%, 0.5),
            0 0 60px hsla(${(hue + 60) % 360}, 100%, 60%, 0.3)
          `,
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* ホバー時のリング */}
      {isHovering && (
        <>
          <div
            className="absolute rounded-full border-2 animate-ping"
            style={{
              left: followerPos.x,
              top: followerPos.y,
              width: 40,
              height: 40,
              borderColor: `hsla(${hue}, 100%, 60%, 0.5)`,
              transform: 'translate(-50%, -50%)',
            }}
          />
          <div
            className="absolute rounded-full border"
            style={{
              left: followerPos.x,
              top: followerPos.y,
              width: 60,
              height: 60,
              borderColor: `hsla(${hue}, 100%, 60%, 0.3)`,
              transform: 'translate(-50%, -50%)',
              animation: 'spin 3s linear infinite',
            }}
          />
        </>
      )}

      {/* 軌跡エフェクト */}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="trail-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={`hsla(${hue}, 100%, 60%, 0)`} />
            <stop offset="100%" stopColor={`hsla(${hue}, 100%, 60%, 0.5)`} />
          </linearGradient>
        </defs>
        <line
          x1={mousePosRef.current.x}
          y1={mousePosRef.current.y}
          x2={followerPos.x}
          y2={followerPos.y}
          stroke="url(#trail-gradient)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
