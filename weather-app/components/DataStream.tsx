'use client';

import { useEffect, useState, useMemo } from 'react';

interface DataStreamProps {
  columnCount?: number;
  speed?: 'slow' | 'normal' | 'fast';
  opacity?: number;
  color?: 'green' | 'cyan' | 'purple' | 'rainbow';
}

// Matrix風の文字セット
const matrixChars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const dataChars = '0123456789ABCDEF<>[]{}|/\\+=-.,:;';

interface StreamColumn {
  id: number;
  x: number;
  chars: string[];
  speed: number;
  delay: number;
  length: number;
}

export default function DataStream({
  columnCount = 6, // 12→6に更に削減
  speed = 'normal',
  opacity = 0.12,
  color = 'cyan'
}: DataStreamProps) {
  const [columns, setColumns] = useState<StreamColumn[]>([]);

  // 速度マッピング
  const speedMultiplier = useMemo(() => {
    switch (speed) {
      case 'slow': return 1.5;
      case 'fast': return 0.6;
      default: return 1;
    }
  }, [speed]);

  // カラーマッピング
  const colorClass = useMemo(() => {
    switch (color) {
      case 'green': return 'text-green-400';
      case 'purple': return 'text-purple-400';
      case 'rainbow': return 'text-transparent bg-clip-text bg-gradient-to-b from-cyan-400 via-purple-400 to-pink-400';
      default: return 'text-cyan-400';
    }
  }, [color]);

  // カラムの初期化（超軽量版）
  useEffect(() => {
    const generateColumn = (id: number): StreamColumn => {
      const charSet = Math.random() > 0.5 ? matrixChars : dataChars;
      // 文字数を削減: 10-30 → 8-15
      const length = 8 + Math.floor(Math.random() * 8);
      const chars = Array.from({ length }, () =>
        charSet[Math.floor(Math.random() * charSet.length)]
      );

      return {
        id,
        x: (id / columnCount) * 100,
        chars,
        // アニメーション時間を延長: 3-8s → 6-12s
        speed: (6 + Math.random() * 6) * speedMultiplier,
        delay: Math.random() * 8,
        length
      };
    };

    setColumns(
      Array.from({ length: columnCount }, (_, i) => generateColumn(i))
    );
  }, [columnCount, speedMultiplier]);

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ opacity, contain: 'layout style paint' }}
    >
      {columns.map((column) => (
        <div
          key={column.id}
          className={`absolute top-0 font-mono text-xs leading-4 whitespace-nowrap transform-gpu ${colorClass}`}
          style={{
            left: `${column.x}%`,
            animation: `matrix-rain ${column.speed}s linear infinite`,
            animationDelay: `${column.delay}s`,
            willChange: 'transform',
          }}
        >
          {column.chars.map((char, i) => (
            <div
              key={i}
              className="text-center"
              style={{
                opacity: 1 - (i / column.length) * 0.7,
                // text-shadow削除でパフォーマンス改善
              }}
            >
              {char}
            </div>
          ))}
        </div>
      ))}

      {/* アニメーション定義 */}
      <style jsx>{`
        @keyframes matrix-rain {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100vh);
          }
        }
      `}</style>
    </div>
  );
}
