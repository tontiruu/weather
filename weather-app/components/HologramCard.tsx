'use client';

import React, { useRef, useEffect, memo } from 'react';
import { noiseTexture } from '../lib/textures';

interface HologramCardProps {
  children: React.ReactNode;
  className?: string;
  enableScanline?: boolean; // パフォーマンスモード用（デフォルトfalse）
  enableRainbow?: boolean;  // 虹色エフェクト（デフォルトfalse - 重い）
}

// 傾きの最大角度（軽量化: 8度に削減）
const MAX_TILT = 8;

// Throttle間隔（ms）- 48msで約20FPS（パフォーマンス最適化強化）
const THROTTLE_MS = 48;

function HologramCard({
  children,
  className = '',
  enableScanline = false,  // デフォルトfalse（パフォーマンス優先）
  enableRainbow = false,   // デフォルトfalse（重いので無効）
}: HologramCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rainbowRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastMoveTimeRef = useRef(0);

  // documentレベルのmousemoveで座標判定（子要素問題を完全回避）
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    // 初期化
    card.style.transformStyle = 'preserve-3d';
    card.style.willChange = 'transform';

    const handleMouseMove = (e: MouseEvent) => {
      // Throttle: 32ms間隔で制限（約30FPS）
      const now = Date.now();
      if (now - lastMoveTimeRef.current < THROTTLE_MS) return;
      lastMoveTimeRef.current = now;

      // rAFがペンディング中ならスキップ
      if (rafRef.current) return;

      const clientX = e.clientX;
      const clientY = e.clientY;

      rafRef.current = requestAnimationFrame(() => {
        if (!card) {
          rafRef.current = null;
          return;
        }

        const rect = card.getBoundingClientRect();

        // カード内にマウスがあるか座標で判定
        const isInside =
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom;

        if (isInside) {
          // ホバー開始時の処理
          if (!isHoveredRef.current) {
            isHoveredRef.current = true;
            card.style.transition = 'none'; // 即座に追従
            if (glareRef.current) {
              glareRef.current.style.opacity = '1';
            }
          }

          // チルト計算
          const x = clientX - rect.left;
          const y = clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          const tiltX = ((y - centerY) / centerY) * -MAX_TILT;
          const tiltY = ((x - centerX) / centerX) * MAX_TILT;

          // グレア位置計算
          const glareX = (x / rect.width) * 100;
          const glareY = (y / rect.height) * 100;

          // DOM直接更新
          card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

          if (glareRef.current) {
            glareRef.current.style.background = `
              radial-gradient(
                circle at ${glareX}% ${glareY}%,
                rgba(255, 255, 255, 0.5) 0%,
                rgba(255, 255, 255, 0.15) 30%,
                transparent 60%
              )
            `;
          }

          // 虹色エフェクトは重いので条件付き（デフォルト無効）
          // hue-rotateフィルターは削除（GPU負荷が高い）
        } else if (isHoveredRef.current) {
          // マウスがカード外に出た時の処理
          isHoveredRef.current = false;
          card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
          card.style.transition = 'transform 0.5s ease-out';

          if (glareRef.current) {
            glareRef.current.style.opacity = '0';
          }
        }

        rafRef.current = null;
      });
    };

    // documentレベルでイベントリスナーを設定
    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden transform-gpu ${className}`}
    >
      {/* ホログラム虹色レイヤー - 条件付き（パフォーマンス重視） */}
      {enableRainbow && (
        <div
          ref={rainbowRef}
          className="absolute inset-0 z-10 pointer-events-none opacity-30"
          style={{
            background: `
              linear-gradient(
                135deg,
                rgba(255, 0, 0, 0.1) 0%,
                rgba(0, 255, 0, 0.1) 50%,
                rgba(0, 0, 255, 0.1) 100%
              )
            `,
            mixBlendMode: 'overlay',
          }}
        />
      )}

      {/* 動的グレア/反射 */}
      <div
        ref={glareRef}
        className="absolute inset-0 z-20 pointer-events-none"
        style={{
          background: `
            radial-gradient(
              circle at 50% 50%,
              rgba(255, 255, 255, 0.4) 0%,
              rgba(255, 255, 255, 0.1) 30%,
              transparent 60%
            )
          `,
          opacity: 0,
          transition: 'opacity 0.3s ease-out',
        }}
      />

      {/* スキャンライン (上から下に流れる) - 条件付きで無効化可能 */}
      {enableScanline && (
        <div
          className="absolute inset-0 z-30 pointer-events-none overflow-hidden"
          style={{
            background: `repeating-linear-gradient(
              0deg,
              transparent 0px,
              transparent 2px,
              rgba(255, 255, 255, 0.03) 2px,
              rgba(255, 255, 255, 0.03) 4px
            )`,
          }}
        >
          {/* 流れるスキャンライン */}
          <div
            className="absolute left-0 right-0 h-20 animate-scanline"
            style={{
              background: `linear-gradient(
                180deg,
                transparent 0%,
                rgba(255, 255, 255, 0.1) 50%,
                transparent 100%
              )`,
            }}
          />
        </div>
      )}

      {/* 微細ノイズテクスチャ */}
      <div
        className="absolute inset-0 z-40 pointer-events-none opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: noiseTexture,
        }}
      />

      {/* ホログラムエッジグロー */}
      <div
        className="absolute inset-0 z-5 pointer-events-none rounded-inherit"
        style={{
          boxShadow: 'inset 0 0 20px rgba(255, 255, 255, 0.05)',
          transition: 'box-shadow 0.3s ease-out',
        }}
      />

      {/* コンテンツ */}
      <div className="relative z-50">
        {children}
      </div>

      {/* アニメーション用スタイル */}
      <style jsx>{`
        @keyframes scanline {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(500%);
          }
        }

        .animate-scanline {
          animation: scanline 4s linear infinite;
        }

        .rounded-inherit {
          border-radius: inherit;
        }
      `}</style>
    </div>
  );
}

// React.memoでメモ化（不要な再レンダリング防止）
export default memo(HologramCard);
