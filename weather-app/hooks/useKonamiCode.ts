/**
 * useKonamiCode Hook
 * コナミコード（↑↑↓↓←→←→BA）を検知してイースターエッグを発動
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// コナミコードのキーシーケンス
const KONAMI_CODE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'KeyB',
  'KeyA',
];

interface UseKonamiCodeOptions {
  /** コード成功時のコールバック */
  onSuccess?: () => void;
  /** タイムアウト時間（ms）- この時間内に入力しないとリセット */
  timeout?: number;
}

interface UseKonamiCodeResult {
  /** コナミコードが発動されたか */
  isActivated: boolean;
  /** 現在の入力進捗（0-10） */
  progress: number;
  /** 手動でリセット */
  reset: () => void;
}

export function useKonamiCode(options: UseKonamiCodeOptions = {}): UseKonamiCodeResult {
  const { onSuccess, timeout = 5000 } = options;

  const [isActivated, setIsActivated] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputSequence = useRef<string[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // タイムアウトをリセット
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      inputSequence.current = [];
      setProgress(0);
    }, timeout);
  }, [timeout]);

  // 手動リセット
  const reset = useCallback(() => {
    inputSequence.current = [];
    setProgress(0);
    setIsActivated(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  // キー入力ハンドラー
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 入力フィールドにフォーカスがある場合は無視
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = event.code;
      const expectedKey = KONAMI_CODE[inputSequence.current.length];

      if (key === expectedKey) {
        inputSequence.current.push(key);
        setProgress(inputSequence.current.length);
        resetTimeout();

        // コード完成チェック
        if (inputSequence.current.length === KONAMI_CODE.length) {
          setIsActivated(true);
          onSuccess?.();

          // 成功後は一定時間後にリセット
          setTimeout(() => {
            reset();
          }, 10000); // 10秒後にリセット
        }
      } else if (key === KONAMI_CODE[0]) {
        // 最初のキーが押された場合、シーケンスをリスタート
        inputSequence.current = [key];
        setProgress(1);
        resetTimeout();
      } else {
        // 間違ったキーでリセット
        inputSequence.current = [];
        setProgress(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [onSuccess, reset, resetTimeout]);

  return {
    isActivated,
    progress,
    reset,
  };
}

export default useKonamiCode;
