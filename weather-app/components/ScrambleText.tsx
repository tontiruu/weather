'use client';

import { useState, useEffect, useRef } from 'react';

interface ScrambleTextProps {
  text: string;
  className?: string;
  duration?: number;  // デコード時間 (ms)
  trigger?: boolean;  // true になったらアニメーション開始
  scrambleOnMount?: boolean; // マウント時にスクランブル
  charSet?: 'matrix' | 'cyber' | 'binary' | 'japanese';
}

// 文字セット
const CHAR_SETS = {
  matrix: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*<>[]{}|',
  cyber: 'アイウエオカキクケコサシスセソタチツテト0123456789',
  binary: '01',
  japanese: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン',
};

/**
 * ScrambleText - マトリックス風テキストデコードエフェクト
 *
 * ランダム文字から徐々に正しい文字に変化していく演出
 */
export default function ScrambleText({
  text,
  className = '',
  duration = 1000,
  trigger = true,
  scrambleOnMount = true,
  charSet = 'matrix',
}: ScrambleTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const prevTextRef = useRef(text);
  const chars = CHAR_SETS[charSet];

  // スクランブルアニメーション実行
  const runScramble = (targetText: string) => {
    // 既存のインターバルをクリア
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setIsAnimating(true);
    let iteration = 0;
    const totalIterations = targetText.length * 3;
    const intervalTime = duration / totalIterations;

    intervalRef.current = setInterval(() => {
      setDisplayText(
        targetText
          .split('')
          .map((char, index) => {
            // スペースはそのまま
            if (char === ' ') return ' ';
            // 確定した文字（左から順に）
            if (index < iteration) return targetText[index];
            // ランダム文字
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );

      if (iteration >= targetText.length) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setDisplayText(targetText);
        setIsAnimating(false);
      }

      iteration += 1 / 3;
    }, intervalTime);
  };

  // マウント時のスクランブル
  useEffect(() => {
    if (scrambleOnMount && trigger) {
      runScramble(text);
    } else {
      setDisplayText(text);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // テキスト変更時のスクランブル
  useEffect(() => {
    if (text !== prevTextRef.current && trigger) {
      runScramble(text);
      prevTextRef.current = text;
    } else if (!trigger) {
      setDisplayText(text);
      prevTextRef.current = text;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, trigger]);

  // trigger が true になった時
  useEffect(() => {
    if (trigger && !isAnimating && prevTextRef.current === text) {
      // 同じテキストでも trigger が変わったらスクランブル
    }
  }, [trigger, isAnimating, text]);

  return (
    <span
      className={`inline-block font-mono tracking-wider ${className}`}
      style={{
        textShadow: isAnimating
          ? '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor'
          : '0 0 5px currentColor',
        transition: 'text-shadow 0.3s ease',
      }}
    >
      {displayText.split('').map((char, index) => (
        <span
          key={index}
          className={`inline-block transition-all duration-75 ${
            isAnimating && index >= Math.floor(displayText.length * 0.7)
              ? 'opacity-80'
              : 'opacity-100'
          }`}
          style={{
            animationDelay: `${index * 30}ms`,
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

/**
 * useScrambleTrigger - スクランブルトリガー用フック
 * 値が変わったら自動的にトリガーを発火
 */
export function useScrambleTrigger<T>(value: T): boolean {
  const [trigger, setTrigger] = useState(false);
  const prevValueRef = useRef(value);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (value !== prevValueRef.current) {
      setTrigger(true);
      prevValueRef.current = value;

      // アニメーション終了後にリセット
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setTrigger(false);
      }, 1500);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value]);

  return trigger;
}
