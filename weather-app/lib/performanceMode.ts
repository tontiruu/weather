/**
 * Performance Mode Manager
 * アニメーション・エフェクトの無効化オプション管理
 *
 * - グローバルなパフォーマンスモードフラグ
 * - prefers-reduced-motion 対応
 * - localStorage で設定保存
 */

'use client';

const PERFORMANCE_MODE_KEY = 'weather-app-performance-mode';

export type PerformanceLevel = 'full' | 'reduced' | 'minimal';

interface PerformanceConfig {
  /** 現在のパフォーマンスレベル */
  level: PerformanceLevel;
  /** アニメーションを有効にするか */
  enableAnimations: boolean;
  /** box-shadowを有効にするか */
  enableGlow: boolean;
  /** パーティクルエフェクトを有効にするか */
  enableParticles: boolean;
  /** blur効果を有効にするか */
  enableBlur: boolean;
  /** setIntervalベースの更新を有効にするか */
  enableIntervals: boolean;
}

const PERFORMANCE_CONFIGS: Record<PerformanceLevel, PerformanceConfig> = {
  full: {
    level: 'full',
    enableAnimations: true,
    enableGlow: true,
    enableParticles: true,
    enableBlur: true,
    enableIntervals: true,
  },
  reduced: {
    level: 'reduced',
    enableAnimations: true,
    enableGlow: false,
    enableParticles: true,
    enableBlur: true,
    enableIntervals: true,
  },
  minimal: {
    level: 'minimal',
    enableAnimations: false,
    enableGlow: false,
    enableParticles: false,
    enableBlur: false,
    enableIntervals: false,
  },
};

class PerformanceModeManager {
  private level: PerformanceLevel = 'full';
  private prefersReducedMotion: boolean = false;
  private listeners: Set<(config: PerformanceConfig) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      this.init();
    }
  }

  private init(): void {
    // prefers-reduced-motion をチェック
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = mediaQuery.matches;

    // メディアクエリの変更を監視
    mediaQuery.addEventListener('change', (e) => {
      this.prefersReducedMotion = e.matches;
      if (e.matches && this.level === 'full') {
        this.setLevel('reduced');
      }
      this.notifyListeners();
    });

    // localStorageから設定を読み込み
    try {
      const stored = localStorage.getItem(PERFORMANCE_MODE_KEY);
      if (stored && (stored === 'full' || stored === 'reduced' || stored === 'minimal')) {
        this.level = stored as PerformanceLevel;
      } else if (this.prefersReducedMotion) {
        this.level = 'reduced';
      }
    } catch (error) {
      console.warn('Failed to read performance mode from localStorage:', error);
    }
  }

  /** 現在のパフォーマンス設定を取得 */
  getConfig(): PerformanceConfig {
    // prefers-reduced-motionが有効な場合は最低でもreducedを使用
    if (this.prefersReducedMotion && this.level === 'full') {
      return PERFORMANCE_CONFIGS.reduced;
    }
    return PERFORMANCE_CONFIGS[this.level];
  }

  /** パフォーマンスレベルを取得 */
  getLevel(): PerformanceLevel {
    return this.level;
  }

  /** パフォーマンスレベルを設定 */
  setLevel(level: PerformanceLevel): void {
    this.level = level;

    // localStorageに保存
    try {
      localStorage.setItem(PERFORMANCE_MODE_KEY, level);
    } catch (error) {
      console.warn('Failed to save performance mode to localStorage:', error);
    }

    this.notifyListeners();
  }

  /** prefers-reduced-motionが有効かどうか */
  isPrefersReducedMotion(): boolean {
    return this.prefersReducedMotion;
  }

  /** 変更リスナーを追加 */
  addListener(callback: (config: PerformanceConfig) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /** リスナーに通知 */
  private notifyListeners(): void {
    const config = this.getConfig();
    this.listeners.forEach(listener => listener(config));
  }
}

// シングルトンインスタンス
export const performanceMode = new PerformanceModeManager();

// React Hook用のヘルパー
export function getPerformanceConfig(): PerformanceConfig {
  return performanceMode.getConfig();
}

export function setPerformanceLevel(level: PerformanceLevel): void {
  performanceMode.setLevel(level);
}

export default performanceMode;
