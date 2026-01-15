/**
 * 共通テクスチャファイル
 * ノイズ・グレインテクスチャのSVG data URLを一元管理
 */

// ============================================
// ノイズテクスチャ（フラクタルノイズ）
// ============================================

/**
 * 細かいフラクタルノイズテクスチャ
 * 用途: オーバーレイ、グレイン効果
 * baseFrequency: 0.8-0.9（細かいノイズ）
 */
export const noiseTextureFine = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`;

/**
 * 粗いフラクタルノイズテクスチャ
 * 用途: 背景、大きなグレイン効果
 * baseFrequency: 0.5-0.6（粗いノイズ）
 */
export const noiseTextureCoarse = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`;

/**
 * 標準ノイズテクスチャ（デフォルト）
 * 用途: 汎用的なノイズオーバーレイ
 */
export const noiseTexture = noiseTextureFine;

// ============================================
// グレインテクスチャ
// ============================================

/**
 * フィルムグレイン効果用テクスチャ
 * 用途: レトロ・フィルム風のグレイン
 */
export const grainTexture = `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='turbulence' baseFrequency='0.7' numOctaves='3' result='noise'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E")`;

// ============================================
// スキャンライン用スタイル
// ============================================

/**
 * CRTスキャンライン効果
 * 用途: レトロCRT風のスキャンライン
 */
export const scanlineStyle = `repeating-linear-gradient(
  0deg,
  transparent,
  transparent 2px,
  rgba(255, 255, 255, 0.03) 2px,
  rgba(255, 255, 255, 0.03) 4px
)`;

/**
 * 密なスキャンライン
 * 用途: より細かいスキャンライン効果
 */
export const scanlineDenseStyle = `repeating-linear-gradient(
  0deg,
  transparent,
  transparent 1px,
  rgba(0, 0, 0, 0.3) 1px,
  rgba(0, 0, 0, 0.3) 2px
)`;

// ============================================
// ヘルパー関数
// ============================================

/**
 * テクスチャをCSSスタイルオブジェクトとして取得
 */
export function getNoiseOverlayStyle(opacity: number = 0.03): React.CSSProperties {
  return {
    backgroundImage: noiseTexture,
    opacity,
    pointerEvents: 'none' as const,
    mixBlendMode: 'overlay' as const,
  };
}

/**
 * スキャンラインをCSSスタイルオブジェクトとして取得
 */
export function getScanlineStyle(): React.CSSProperties {
  return {
    background: scanlineStyle,
    pointerEvents: 'none' as const,
  };
}
