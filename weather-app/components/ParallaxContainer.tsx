'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

interface ParallaxContainerProps {
  children: React.ReactNode;
  depth?: 1 | 2 | 3 | 4 | 5;
  className?: string;
}

// 深度に応じた移動係数
const depthMultiplier: Record<number, { scroll: number; mouse: number }> = {
  1: { scroll: 0.1, mouse: 5 },   // 最も手前 - 少し動く
  2: { scroll: 0.2, mouse: 10 },
  3: { scroll: 0.3, mouse: 15 },  // 中間
  4: { scroll: 0.4, mouse: 20 },
  5: { scroll: 0.5, mouse: 25 },  // 最も奥 - 大きく動く
};

export default function ParallaxContainer({
  children,
  depth = 3,
  className = '',
}: ParallaxContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scrollOffset, setScrollOffset] = useState(0);
  const [isInView, setIsInView] = useState(false);

  const multiplier = depthMultiplier[depth];

  // スクロールパララックス
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // 要素が画面内にあるかチェック
      if (rect.top < windowHeight && rect.bottom > 0) {
        setIsInView(true);
        // スクロール位置に基づくオフセット計算
        const scrollProgress = (windowHeight - rect.top) / (windowHeight + rect.height);
        const yOffset = (scrollProgress - 0.5) * 100 * multiplier.scroll;
        setScrollOffset(yOffset);
      } else {
        setIsInView(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // 初期チェック

    return () => window.removeEventListener('scroll', handleScroll);
  }, [multiplier.scroll]);

  // マウスパララックス
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef.current || !isInView) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // マウス位置から中心への相対位置
    const relativeX = (e.clientX - centerX) / (window.innerWidth / 2);
    const relativeY = (e.clientY - centerY) / (window.innerHeight / 2);

    // 深度に応じた移動量
    const moveX = relativeX * multiplier.mouse;
    const moveY = relativeY * multiplier.mouse;

    setOffset({ x: moveX, y: moveY });
  }, [isInView, multiplier.mouse]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  // マウスが離れたらリセット
  const handleMouseLeave = useCallback(() => {
    setOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    window.addEventListener('mouseleave', handleMouseLeave);
    return () => window.removeEventListener('mouseleave', handleMouseLeave);
  }, [handleMouseLeave]);

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      style={{
        transform: `
          translate3d(${offset.x}px, ${offset.y + scrollOffset}px, 0)
          scale(${1 + (depth - 3) * 0.02})
        `,
        transition: 'transform 0.15s ease-out',
        willChange: 'transform',
        // 深度に応じたZ軸効果
        filter: depth > 3 ? `blur(${(depth - 3) * 0.5}px)` : 'none',
        opacity: depth > 3 ? 1 - (depth - 3) * 0.1 : 1,
      }}
    >
      {/* 深度インジケーター (デバッグ用、本番では非表示) */}
      {/* <div className="absolute top-0 right-0 bg-black/50 text-white text-xs px-1">
        D{depth}
      </div> */}

      {children}

      {/* パフォーマンス最適化用スタイル */}
      <style jsx>{`
        div {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-style: preserve-3d;
        }
      `}</style>
    </div>
  );
}

// 複数要素をパララックスレイヤーとして配置するラッパー
interface ParallaxSceneProps {
  children: React.ReactNode;
  className?: string;
}

export function ParallaxScene({ children, className = '' }: ParallaxSceneProps) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        perspective: '1000px',
        perspectiveOrigin: '50% 50%',
      }}
    >
      {children}
    </div>
  );
}
