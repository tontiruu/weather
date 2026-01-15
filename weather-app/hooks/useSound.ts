/**
 * useSound Hook
 * サウンドエフェクトの管理
 *
 * - デフォルトはOFF
 * - localStorage で設定保存
 * - iOS Safari対応
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { soundManager, playWeatherAmbient } from '../lib/sounds';

const SOUND_STORAGE_KEY = 'weather-app-sound-enabled';

interface UseSoundResult {
  /** サウンドが有効かどうか */
  enabled: boolean;
  /** サウンドの有効/無効を切り替え */
  setEnabled: (enabled: boolean) => void;
  /** サウンドを有効化してトグル */
  toggle: () => void;
  /** クリック音を再生 */
  playClick: () => void;
  /** ホバー音を再生 */
  playHover: () => void;
  /** 成功音を再生 */
  playSuccess: () => void;
  /** エラー音を再生 */
  playError: () => void;
  /** 天気に応じた環境音を再生 */
  playWeatherSound: (weatherCode: string) => void;
  /** 環境音を停止 */
  stopAmbient: () => void;
  /** 初期化済みかどうか */
  initialized: boolean;
}

export function useSound(): UseSoundResult {
  const [enabled, setEnabledState] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const hasInitialized = useRef(false);

  // localStorageから設定を読み込み
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(SOUND_STORAGE_KEY);
      if (stored === 'true') {
        // 保存されていた場合は有効化（ただし初期化はユーザーインタラクション後）
        setEnabledState(true);
      }
    } catch (error) {
      // localStorage アクセスエラー（プライベートモード等）
      console.warn('Failed to read sound setting from localStorage:', error);
    }
  }, []);

  // 有効/無効を設定
  const setEnabled = useCallback((newEnabled: boolean) => {
    // 有効化時にAudioContextを初期化
    if (newEnabled && !hasInitialized.current) {
      const success = soundManager.init();
      if (success) {
        hasInitialized.current = true;
        setInitialized(true);
      } else {
        // 初期化失敗時は有効化しない
        console.warn('Failed to initialize sound');
        return;
      }
    }

    setEnabledState(newEnabled);
    soundManager.setEnabled(newEnabled);

    // localStorageに保存
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(newEnabled));
    } catch (error) {
      console.warn('Failed to save sound setting to localStorage:', error);
    }
  }, []);

  // トグル
  const toggle = useCallback(() => {
    setEnabled(!enabled);
  }, [enabled, setEnabled]);

  // クリック音
  const playClick = useCallback(() => {
    if (enabled) {
      soundManager.playClick();
    }
  }, [enabled]);

  // ホバー音
  const playHover = useCallback(() => {
    if (enabled) {
      soundManager.playHover();
    }
  }, [enabled]);

  // 成功音
  const playSuccess = useCallback(() => {
    if (enabled) {
      soundManager.playSuccess();
    }
  }, [enabled]);

  // エラー音
  const playError = useCallback(() => {
    if (enabled) {
      soundManager.playError();
    }
  }, [enabled]);

  // 天気に応じた環境音
  const playWeatherSound = useCallback((weatherCode: string) => {
    if (enabled) {
      playWeatherAmbient(weatherCode);
    }
  }, [enabled]);

  // 環境音を停止
  const stopAmbient = useCallback(() => {
    soundManager.stopRain();
  }, []);

  // クリーンアップ
  useEffect(() => {
    return () => {
      soundManager.stopAll();
    };
  }, []);

  return {
    enabled,
    setEnabled,
    toggle,
    playClick,
    playHover,
    playSuccess,
    playError,
    playWeatherSound,
    stopAmbient,
    initialized,
  };
}

export default useSound;
