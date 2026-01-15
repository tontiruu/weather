/**
 * 共通定数ファイル
 * WeatherCode型と天気に関する色設定を一元管理
 */

// ============================================
// 天気コード型定義（アプリ全体で使用）
// ============================================

export type WeatherCode =
  | 'sunny'
  | 'partly_cloudy'
  | 'cloudy'
  | 'rainy'
  | 'stormy'
  | 'snowy'
  | 'misty'
  | 'windy'
  | 'clear';

// ============================================
// 天気に応じた背景色（page.tsx用）
// ============================================

// 昼用背景色
export const weatherBackgroundColors: Record<WeatherCode, string> = {
  sunny: 'from-amber-900/20 via-orange-900/10 to-yellow-900/20',
  partly_cloudy: 'from-slate-800/30 via-blue-900/20 to-gray-900/30',
  cloudy: 'from-gray-900/40 via-slate-800/30 to-zinc-900/40',
  rainy: 'from-blue-950/40 via-indigo-900/30 to-slate-900/40',
  stormy: 'from-purple-950/50 via-violet-900/40 to-slate-950/50',
  snowy: 'from-cyan-900/20 via-blue-900/15 to-white/10',
  misty: 'from-gray-800/30 via-slate-800/20 to-gray-900/30',
  windy: 'from-slate-800/30 via-blue-900/20 to-gray-900/30',
  clear: 'from-indigo-950/30 via-purple-900/20 to-slate-900/30',
};

// 夜用背景色（深い紺・紫系で統一）
export const weatherBackgroundColorsNight: Record<WeatherCode, string> = {
  sunny: 'from-indigo-950/40 via-slate-900/30 to-blue-950/40',      // 晴れの夜空
  partly_cloudy: 'from-slate-950/40 via-indigo-950/30 to-gray-950/40',
  cloudy: 'from-gray-950/50 via-slate-900/40 to-zinc-950/50',
  rainy: 'from-slate-950/50 via-indigo-950/40 to-blue-950/50',
  stormy: 'from-purple-950/60 via-slate-950/50 to-indigo-950/60',
  snowy: 'from-slate-900/30 via-blue-950/25 to-indigo-950/30',
  misty: 'from-gray-950/40 via-slate-900/30 to-gray-950/40',
  windy: 'from-slate-950/40 via-indigo-950/30 to-gray-950/40',
  clear: 'from-indigo-950/50 via-purple-950/40 to-slate-950/50',    // 澄んだ夜空
};

// ============================================
// 天気に応じたアニメーション背景色（AnimatedBackground用）
// ============================================

export interface AnimatedBackgroundColors {
  primary: string[];
  secondary: string[];
  accent: string;
  particleColor: string;
}

// 昼用アニメーション背景色
export const weatherAnimatedColors: Record<WeatherCode, AnimatedBackgroundColors> = {
  sunny: {
    primary: ['#FF6B35', '#FF8E53', '#FFC93C'],
    secondary: ['#FFE66D', '#F7B32B', '#FF6F61'],
    accent: '#FFD700',
    particleColor: 'rgba(255, 215, 0, 0.6)',
  },
  partly_cloudy: {
    primary: ['#4A6FA5', '#6B8DD6', '#87CEEB'],
    secondary: ['#FFE66D', '#87CEEB', '#B0C4DE'],
    accent: '#87CEEB',
    particleColor: 'rgba(135, 206, 235, 0.5)',
  },
  cloudy: {
    primary: ['#667eea', '#764ba2', '#6B8DD6'],
    secondary: ['#8EC5FC', '#A0C4FF', '#BDB2FF'],
    accent: '#94A3B8',
    particleColor: 'rgba(148, 163, 184, 0.5)',
  },
  rainy: {
    primary: ['#1a1a2e', '#16213e', '#0f3460'],
    secondary: ['#4facfe', '#00f2fe', '#667eea'],
    accent: '#00D9FF',
    particleColor: 'rgba(79, 172, 254, 0.6)',
  },
  snowy: {
    primary: ['#E0E5EC', '#C9D6DF', '#F0F5F9'],
    secondary: ['#52A0FD', '#00C9FF', '#A0D2DB'],
    accent: '#FFFFFF',
    particleColor: 'rgba(255, 255, 255, 0.8)',
  },
  stormy: {
    primary: ['#0c0c0c', '#1a1a2e', '#2D2D44'],
    secondary: ['#8B5CF6', '#6366F1', '#A855F7'],
    accent: '#FACC15',
    particleColor: 'rgba(139, 92, 246, 0.5)',
  },
  clear: {
    primary: ['#0F0C29', '#302B63', '#24243e'],
    secondary: ['#667eea', '#764ba2', '#f093fb'],
    accent: '#00FFFF',
    particleColor: 'rgba(102, 126, 234, 0.5)',
  },
  misty: {
    primary: ['#4A5568', '#718096', '#A0AEC0'],
    secondary: ['#CBD5E0', '#E2E8F0', '#EDF2F7'],
    accent: '#A0AEC0',
    particleColor: 'rgba(160, 174, 192, 0.5)',
  },
  windy: {
    primary: ['#4A6FA5', '#6B8DD6', '#87CEEB'],
    secondary: ['#B0C4DE', '#87CEEB', '#ADD8E6'],
    accent: '#87CEEB',
    particleColor: 'rgba(135, 206, 235, 0.5)',
  },
};

// 夜用アニメーション背景色（深い紺・紫系、星が映える色調）
export const weatherAnimatedColorsNight: Record<WeatherCode, AnimatedBackgroundColors> = {
  sunny: {
    // 晴れの夜空 - 深い紺に星が輝く
    primary: ['#0a0a1a', '#1a1a2e', '#16213e'],
    secondary: ['#4a5568', '#667eea', '#764ba2'],
    accent: '#ffd700',  // 月の光
    particleColor: 'rgba(255, 255, 255, 0.8)',  // 星の色
  },
  partly_cloudy: {
    primary: ['#0f0f1a', '#1a1a2e', '#2d2d44'],
    secondary: ['#4a5568', '#6b7280', '#9ca3af'],
    accent: '#94a3b8',
    particleColor: 'rgba(148, 163, 184, 0.6)',
  },
  cloudy: {
    primary: ['#1a1a1a', '#2d2d2d', '#3d3d3d'],
    secondary: ['#4a5568', '#6b7280', '#9ca3af'],
    accent: '#6b7280',
    particleColor: 'rgba(107, 114, 128, 0.5)',
  },
  rainy: {
    primary: ['#0a0a14', '#0f1419', '#141e28'],
    secondary: ['#3b82f6', '#60a5fa', '#93c5fd'],
    accent: '#60a5fa',
    particleColor: 'rgba(96, 165, 250, 0.7)',
  },
  snowy: {
    primary: ['#1a1a2e', '#2d2d44', '#3d3d5c'],
    secondary: ['#a5b4fc', '#c7d2fe', '#e0e7ff'],
    accent: '#e0e7ff',
    particleColor: 'rgba(255, 255, 255, 0.9)',
  },
  stormy: {
    primary: ['#050505', '#0a0a0f', '#141428'],
    secondary: ['#7c3aed', '#8b5cf6', '#a78bfa'],
    accent: '#fbbf24',  // 稲妻
    particleColor: 'rgba(139, 92, 246, 0.6)',
  },
  clear: {
    // 澄んだ夜空 - 満天の星
    primary: ['#050510', '#0a0a1a', '#0f0f28'],
    secondary: ['#4c1d95', '#6d28d9', '#8b5cf6'],
    accent: '#c4b5fd',  // 淡い月光
    particleColor: 'rgba(255, 255, 255, 0.9)',  // 明るい星
  },
  misty: {
    primary: ['#1a1a1a', '#2a2a2a', '#3a3a3a'],
    secondary: ['#6b7280', '#9ca3af', '#d1d5db'],
    accent: '#9ca3af',
    particleColor: 'rgba(156, 163, 175, 0.4)',
  },
  windy: {
    primary: ['#0f0f1a', '#1a1a2e', '#252540'],
    secondary: ['#4a6fa5', '#6b8dd6', '#87ceeb'],
    accent: '#87ceeb',
    particleColor: 'rgba(135, 206, 235, 0.5)',
  },
};

// ============================================
// 天気トランジション用色（WeatherTransition用）
// ============================================

export interface TransitionColors {
  primary: string;
  secondary: string;
  glow: string;
}

export const weatherTransitionColors: Record<WeatherCode, TransitionColors> = {
  sunny: {
    primary: 'from-amber-400 via-yellow-500 to-orange-400',
    secondary: 'bg-amber-500',
    glow: 'rgba(251, 191, 36, 0.5)',
  },
  partly_cloudy: {
    primary: 'from-slate-400 via-blue-400 to-gray-400',
    secondary: 'bg-slate-400',
    glow: 'rgba(148, 163, 184, 0.5)',
  },
  cloudy: {
    primary: 'from-gray-500 via-slate-500 to-zinc-500',
    secondary: 'bg-gray-500',
    glow: 'rgba(107, 114, 128, 0.5)',
  },
  rainy: {
    primary: 'from-blue-500 via-indigo-500 to-cyan-500',
    secondary: 'bg-blue-500',
    glow: 'rgba(59, 130, 246, 0.5)',
  },
  stormy: {
    primary: 'from-purple-600 via-violet-600 to-indigo-600',
    secondary: 'bg-purple-600',
    glow: 'rgba(147, 51, 234, 0.5)',
  },
  snowy: {
    primary: 'from-cyan-300 via-blue-300 to-white',
    secondary: 'bg-cyan-300',
    glow: 'rgba(103, 232, 249, 0.5)',
  },
  misty: {
    primary: 'from-gray-400 via-slate-400 to-gray-500',
    secondary: 'bg-gray-400',
    glow: 'rgba(156, 163, 175, 0.5)',
  },
  windy: {
    primary: 'from-slate-400 via-blue-400 to-gray-400',
    secondary: 'bg-slate-400',
    glow: 'rgba(148, 163, 184, 0.5)',
  },
  clear: {
    primary: 'from-indigo-500 via-purple-500 to-blue-500',
    secondary: 'bg-indigo-500',
    glow: 'rgba(99, 102, 241, 0.5)',
  },
};

// ============================================
// 天気アイコンマッピング（WeatherIcon用）
// ============================================

export const weatherIconMap: Record<WeatherCode, string> = {
  sunny: 'sunny',
  clear: 'sunny',
  partly_cloudy: 'partly_cloudy',
  cloudy: 'cloudy',
  rainy: 'rainy',
  stormy: 'stormy',
  snowy: 'snowy',
  misty: 'cloudy',
  windy: 'partly_cloudy',
};

// ============================================
// 天気絵文字マッピング（シンプルアイコン用）
// ============================================

export const weatherEmoji: Record<WeatherCode, string> = {
  sunny: '☀️',
  clear: '🌙',
  partly_cloudy: '⛅',
  cloudy: '☁️',
  rainy: '🌧️',
  stormy: '⛈️',
  snowy: '❄️',
  misty: '🌫️',
  windy: '💨',
};

// ============================================
// 昼夜判定ヘルパー関数
// ============================================

/**
 * 日の出・日の入り時刻から昼夜を判定
 * @param sunrise UNIXタイムスタンプ（秒）
 * @param sunset UNIXタイムスタンプ（秒）
 * @returns 夜ならtrue
 */
export function isNightTime(sunrise?: number, sunset?: number): boolean {
  const now = Date.now() / 1000;  // 現在時刻（秒）

  // 日の出・日の入りデータがある場合はそれを使用
  if (sunrise && sunset) {
    return now < sunrise || now > sunset;
  }

  // データがない場合は時刻で簡易判定（6:00-18:00を昼とする）
  const hour = new Date().getHours();
  return hour < 6 || hour >= 18;
}

/**
 * 昼夜に応じた背景色を取得
 */
export function getBackgroundColor(weatherCode: WeatherCode, isNight: boolean): string {
  if (isNight) {
    return weatherBackgroundColorsNight[weatherCode] || weatherBackgroundColorsNight.clear;
  }
  return weatherBackgroundColors[weatherCode] || weatherBackgroundColors.sunny;
}

/**
 * 昼夜に応じたアニメーション背景色を取得
 */
export function getAnimatedBackgroundColors(weatherCode: WeatherCode, isNight: boolean): AnimatedBackgroundColors {
  if (isNight) {
    return weatherAnimatedColorsNight[weatherCode] || weatherAnimatedColorsNight.clear;
  }
  return weatherAnimatedColors[weatherCode] || weatherAnimatedColors.sunny;
}
