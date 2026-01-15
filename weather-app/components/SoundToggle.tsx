/**
 * SoundToggle Component
 * サウンドON/OFFボタン
 *
 * - 右上に配置
 * - スピーカーアイコン
 * - クリックでON/OFF
 */

'use client';

import React, { useState } from 'react';
import { useSound } from '../hooks/useSound';

interface SoundToggleProps {
  className?: string;
}

export default function SoundToggle({ className = '' }: SoundToggleProps) {
  const { enabled, toggle, playClick } = useSound();
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    toggle();
    // 有効化時にクリック音を鳴らす（無効化時は当然鳴らない）
    if (!enabled) {
      // トグル後に有効になるので、少し遅延して鳴らす
      setTimeout(() => {
        playClick();
      }, 50);
    }
  };

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative p-2.5 rounded-full
        backdrop-blur-xl border
        transition-[background-color,border-color,box-shadow] duration-300 ease-out
        ${enabled
          ? 'bg-white/[0.12] border-neon-blue-400/50 shadow-neon-blue'
          : 'bg-white/[0.06] border-white/[0.1] hover:bg-white/[0.08] hover:border-white/[0.15]'
        }
        ${className}
      `}
      aria-label={enabled ? 'サウンドをオフにする' : 'サウンドをオンにする'}
      title={enabled ? 'Sound ON' : 'Sound OFF'}
    >
      {/* ホバー時のグロー */}
      {isHovered && enabled && (
        <div className="absolute inset-0 rounded-full bg-neon-blue-400/20 blur-md animate-pulse" />
      )}

      {/* アイコン */}
      <div className="relative w-5 h-5">
        {enabled ? (
          // スピーカーON
          <svg
            className="w-5 h-5 text-neon-blue-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            />
          </svg>
        ) : (
          // スピーカーOFF（ミュート）
          <svg
            className="w-5 h-5 text-white/40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
            />
          </svg>
        )}
      </div>

      {/* パルスエフェクト（有効時） */}
      {enabled && (
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75 animate-ping" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green" />
        </span>
      )}

      <style jsx>{`
        .shadow-neon-blue {
          box-shadow: 0 0 15px rgba(0, 245, 255, 0.3), 0 0 30px rgba(0, 245, 255, 0.15);
        }
      `}</style>
    </button>
  );
}
