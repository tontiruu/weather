'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { soundManager } from '../lib/sounds';
// パフォーマンスモード削除 - ローディングはフルパワーで！バチバチ！

// ワープスピードの星データ型
interface WarpStar {
  x: number;
  y: number;
  z: number;
  speed: number;
}

interface LoadingScreenProps {
  onLoadComplete?: () => void;
  duration?: number;
}

// 定数をコンポーネント外に移動（パフォーマンス最適化）
const LOADING_MESSAGES = [
  'INITIALIZING WEATHER SYSTEM...',
  'CONNECTING TO SATELLITE...',
  'ANALYZING ATMOSPHERIC DATA...',
  'RENDERING AURORA EFFECTS...',
  'SYSTEM READY',
] as const;

// ハイドレーションエラー対策: アルファベットと数字のみ使用
const MATRIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// マトリックス列のデータ型
interface MatrixColumn {
  animDuration: number;
  animDelay: number;
  chars: string[];
}

// パーティクルの型
interface Particle {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  life: number;
}

// 稲妻SVGパス生成
const generateLightningPath = (startX: number, startY: number, endY: number): string => {
  let path = `M ${startX} ${startY}`;
  let currentX = startX;
  let currentY = startY;
  const segments = 8 + Math.floor(Math.random() * 4);
  const segmentHeight = (endY - startY) / segments;

  for (let i = 0; i < segments; i++) {
    currentY += segmentHeight;
    currentX += (Math.random() - 0.5) * 60;
    path += ` L ${currentX} ${currentY}`;
  }

  return path;
};

export default function LoadingScreen({
  onLoadComplete,
  duration = 3500
}: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // ハイドレーションエラー対策: クライアントサイド判定
  const [isClient, setIsClient] = useState(false);
  const [matrixColumns, setMatrixColumns] = useState<MatrixColumn[]>([]);

  // 新エフェクト用state
  const [lightning, setLightning] = useState<{ path: string; x: number } | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [glitchActive, setGlitchActive] = useState(false);
  const [warpStars, setWarpStars] = useState<WarpStar[]>([]);
  const lastMilestone = useRef(0);
  const lastBeepRef = useRef(0);
  const chargeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // タイピングアニメーション
  const typeText = useCallback((text: string, callback?: () => void) => {
    let index = 0;
    setCurrentText('');

    const interval = setInterval(() => {
      if (index < text.length) {
        setCurrentText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        callback?.();
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // プログレス管理 + サウンド連携
  useEffect(() => {
    const startTime = Date.now();

    // サウンド初期化（ローディング時は自動有効化を試みる）
    const initSound = async () => {
      console.log('[LoadingScreen] Initializing sound...');
      const initialized = soundManager.init();
      console.log('[LoadingScreen] Sound initialized:', initialized);

      // ローディング中はサウンドを自動有効化
      soundManager.setEnabled(true);
      console.log('[LoadingScreen] Sound enabled:', soundManager.isEnabled());
    };
    initSound();

    // チャージ音を定期的に再生
    chargeIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min((elapsed / duration) * 100, 100);
      soundManager.playLoadingCharge(currentProgress);
    }, 200);

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        clearInterval(progressInterval);
        if (chargeIntervalRef.current) {
          clearInterval(chargeIntervalRef.current);
        }
        setIsComplete(true);
      }
    }, 50);

    return () => {
      clearInterval(progressInterval);
      if (chargeIntervalRef.current) {
        clearInterval(chargeIntervalRef.current);
      }
    };
  }, [duration]);

  // マイルストーンビープ音 (25%, 50%, 75%)
  useEffect(() => {
    const milestones = [25, 50, 75];
    const currentMilestone = milestones.find(m => progress >= m && lastBeepRef.current < m);
    if (currentMilestone) {
      console.log(`[LoadingScreen] Playing beep at ${currentMilestone}%`);
      soundManager.playLoadingBeep();
      lastBeepRef.current = currentMilestone;
    }
  }, [progress]);

  // メッセージ切り替え
  useEffect(() => {
    const messageIndex = Math.min(
      Math.floor(progress / 25),
      LOADING_MESSAGES.length - 1
    );
    typeText(LOADING_MESSAGES[messageIndex]);
  }, [Math.floor(progress / 25), typeText]);

  // ハイドレーションエラー対策: クライアントサイドでのみランダム値を生成
  useEffect(() => {
    setIsClient(true);

    // ランダムなマトリックス列データを生成
    const generateMatrixColumns = (): MatrixColumn[] => {
      return Array.from({ length: 30 }, () => ({
        animDuration: 3 + Math.random() * 4,
        animDelay: Math.random() * 3,
        chars: Array.from({ length: 30 }, () =>
          MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]
        ),
      }));
    };

    setMatrixColumns(generateMatrixColumns());

    // ワープスピード星を生成（80個に復活！バチバチ！）
    const generateWarpStars = (): WarpStar[] => {
      return Array.from({ length: 80 }, () => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        speed: 0.5 + Math.random() * 1.5,
      }));
    };
    setWarpStars(generateWarpStars());

    // 定期的に文字を更新（オプション）
    const interval = setInterval(() => {
      setMatrixColumns(generateMatrixColumns());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // 稲妻エフェクト（フルパワー！）
  useEffect(() => {
    if (!isClient) return;

    const triggerLightning = () => {
      const x = 50 + (Math.random() - 0.5) * 80; // 10-90%の範囲
      const path = generateLightningPath(x, 0, 300);
      setLightning({ path, x });

      // 200ms後に消す（短縮）
      setTimeout(() => setLightning(null), 200);
    };

    // 初回は2秒後
    const initialTimeout = setTimeout(triggerLightning, 2000);

    // 2-4秒間隔で繰り返し（バチバチ頻度復活！）
    const interval = setInterval(() => {
      triggerLightning();
    }, 2000 + Math.random() * 2000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [isClient]);

  // パーティクル爆発（フルパワー！）
  useEffect(() => {

    const milestone = Math.floor(progress / 25) * 25;
    if (milestone > lastMilestone.current && milestone > 0) {
      lastMilestone.current = milestone;

      // パーティクル生成（20個でバチバチ爆発復活！）
      const colors = ['#00d4ff', '#a855f7', '#ec4899', '#00ff87'];
      const newParticles: Particle[] = Array.from({ length: 20 }, (_, i) => ({
        id: Date.now() + i,
        x: 50,
        y: 50,
        angle: (i / 20) * 360,
        speed: 3 + Math.random() * 3,
        size: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
      }));

      setParticles(prev => [...prev, ...newParticles]);

      // アニメーション更新（間隔を32msに）
      const animate = () => {
        setParticles(prev =>
          prev
            .map(p => ({
              ...p,
              x: p.x + Math.cos((p.angle * Math.PI) / 180) * p.speed,
              y: p.y + Math.sin((p.angle * Math.PI) / 180) * p.speed,
              life: p.life - 0.04,
              speed: p.speed * 0.96,
            }))
            .filter(p => p.life > 0)
        );
      };

      const animInterval = setInterval(animate, 32);
      setTimeout(() => clearInterval(animInterval), 1500);
    }
  }, [progress]);

  // グリッチエフェクト（フルパワー！）
  useEffect(() => {
    if (!isClient) return;

    const triggerGlitch = () => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 150 + Math.random() * 100);
    };

    // 初回は2秒後
    const initialTimeout = setTimeout(triggerGlitch, 2000);

    // 1.5-3秒間隔で繰り返し（グリッチ頻度復活！）
    const interval = setInterval(() => {
      triggerGlitch();
    }, 1500 + Math.random() * 1500);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [isClient]);

  // 完了時の退出アニメーション + 完了音
  useEffect(() => {
    if (isComplete) {
      // 完了音を再生（シャキーン！）
      console.log('[LoadingScreen] Playing complete sound!');
      soundManager.playLoadingComplete();

      // 完了メッセージ表示の余韻 (700ms)
      setTimeout(() => {
        setIsExiting(true);
        // フェードアウト完了まで待機 (500ms - より高速に)
        setTimeout(() => {
          onLoadComplete?.();
        }, 500);
      }, 700);
    }
  }, [isComplete, onLoadComplete]);

  // マトリックス風文字はコンポーネント外のMATRIX_CHARSを使用

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center transition-all duration-700 ease-out ${
        isExiting
          ? 'opacity-0 scale-150 blur-2xl brightness-200'
          : 'opacity-100 scale-100 blur-0 brightness-100'
      }`}
      style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2a 100%)' }}
    >
      {/* ワープスピード背景（フルパワー！） */}
      {isClient && warpStars.length > 0 && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              perspective: '500px',
              perspectiveOrigin: '50% 50%',
            }}
          >
            {warpStars.map((star, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  left: `${50 + star.x * 50}%`,
                  top: `${50 + star.y * 50}%`,
                  width: `${2 + star.z * 3}px`,
                  height: `${2 + star.z * 3}px`,
                  opacity: 0.5 + star.z * 0.5,
                  animation: `warp-speed ${star.speed}s linear infinite`,
                  animationDelay: `${-star.z * star.speed}s`,
                  boxShadow: `0 0 ${4 + star.z * 8}px rgba(255, 255, 255, 0.8)`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 稲妻エフェクト */}
      {lightning && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-50"
          style={{ filter: 'drop-shadow(0 0 10px #00d4ff) drop-shadow(0 0 20px #00d4ff)' }}
        >
          <path
            d={lightning.path}
            fill="none"
            stroke="#00d4ff"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ animation: 'lightning-flash 0.3s ease-out forwards' }}
          />
          <path
            d={lightning.path}
            fill="none"
            stroke="white"
            strokeWidth="1"
            strokeLinecap="round"
            style={{ animation: 'lightning-flash 0.3s ease-out forwards' }}
          />
        </svg>
      )}

      {/* 稲妻フラッシュ */}
      {lightning && (
        <div
          className="absolute inset-0 bg-cyan-400/10 pointer-events-none z-40"
          style={{ animation: 'flash 0.15s ease-out' }}
        />
      )}

      {/* パーティクル爆発 */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute rounded-full pointer-events-none z-50"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
            opacity: particle.life,
            boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}

      {/* ヘキサゴングリッド背景 */}
      {isClient && (
        <div className="absolute inset-0 overflow-hidden opacity-15">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="hexagons" width="50" height="43.4" patternUnits="userSpaceOnUse" patternTransform="scale(2)">
                <polygon
                  points="25,0 50,14.4 50,43.4 25,57.7 0,43.4 0,14.4"
                  fill="none"
                  stroke="rgba(0,212,255,0.3)"
                  strokeWidth="0.5"
                  className="hexagon-cell"
                />
              </pattern>
              <linearGradient id="hexGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#a855f7" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#hexagons)" />
            {/* ランダムに光る六角形 */}
            {Array.from({ length: 12 }).map((_, i) => (
              <polygon
                key={i}
                points="25,0 50,14.4 50,43.4 25,57.7 0,43.4 0,14.4"
                fill="url(#hexGradient)"
                style={{
                  transform: `translate(${(i % 4) * 150 + 50}px, ${Math.floor(i / 4) * 130 + 50}px) scale(2)`,
                  animation: `hex-glow 3s ease-in-out ${i * 0.3}s infinite`,
                  opacity: 0,
                }}
              />
            ))}
          </svg>
        </div>
      )}

      {/* マトリックス風背景 - クライアントサイドでのみレンダリング */}
      {isClient && matrixColumns.length > 0 && (
        <div className="absolute inset-0 overflow-hidden opacity-20">
          {matrixColumns.map((column, i) => (
            <div
              key={i}
              className="absolute text-neon-green font-mono text-xs whitespace-nowrap"
              style={{
                left: `${(i / 30) * 100}%`,
                animation: `matrix-fall ${column.animDuration}s linear infinite`,
                animationDelay: `${column.animDelay}s`,
              }}
            >
              {column.chars.map((char, j) => (
                <div key={j} className="opacity-80" style={{ opacity: 1 - j * 0.03 }}>
                  {char}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* 回転する同心円リング（グロー復活！バチバチ！） */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative" style={{ width: '500px', height: '500px' }}>
          {/* 外側リング - 点線、逆回転 */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              border: '2px dashed rgba(0, 212, 255, 0.5)',
              boxShadow: '0 0 15px rgba(0, 212, 255, 0.3), inset 0 0 15px rgba(0, 212, 255, 0.1)',
              animation: 'spin-reverse 10s linear infinite',
            }}
          />
          {/* 第2リング - 破線、正回転 */}
          <div
            className="absolute rounded-full"
            style={{
              inset: '40px',
              border: '1px dashed rgba(168, 85, 247, 0.6)',
              boxShadow: '0 0 12px rgba(168, 85, 247, 0.3)',
              animation: 'spin-normal 7s linear infinite',
            }}
          />
          {/* 第3リング - 実線、逆回転（グロー復活！） */}
          <div
            className="absolute rounded-full"
            style={{
              inset: '80px',
              border: '2px solid rgba(168, 85, 247, 0.6)',
              boxShadow: '0 0 20px rgba(168, 85, 247, 0.4), 0 0 40px rgba(168, 85, 247, 0.2)',
              animation: 'spin-reverse 6s linear infinite',
            }}
          />
          {/* 第4リング - 点線、正回転、速い */}
          <div
            className="absolute rounded-full"
            style={{
              inset: '120px',
              border: '1px dotted rgba(236, 72, 153, 0.7)',
              boxShadow: '0 0 10px rgba(236, 72, 153, 0.3)',
              animation: 'spin-normal 3s linear infinite',
            }}
          />
          {/* 最内側リング - 実線（グロー復活！） */}
          <div
            className="absolute rounded-full"
            style={{
              inset: '160px',
              border: '2px solid rgba(0, 255, 135, 0.6)',
              boxShadow: '0 0 25px rgba(0, 255, 135, 0.5), 0 0 50px rgba(0, 255, 135, 0.3)',
              animation: 'spin-reverse 10s linear infinite',
            }}
          />
        </div>
      </div>

      {/* DNAヘリックス風回転エフェクト（フルグロー復活！バチバチ！） */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-96 h-96">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 w-3 h-3 rounded-full"
              style={{
                background: `linear-gradient(${i * 30}deg, #00d4ff, #a855f7)`,
                boxShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor',
                transform: `
                  translateX(-50%)
                  translateY(-50%)
                  rotateY(${i * 30}deg)
                  translateZ(150px)
                `,
                animation: `dna-rotate 4s linear infinite`,
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={`b-${i}`}
              className="absolute left-1/2 top-1/2 w-3 h-3 rounded-full"
              style={{
                background: `linear-gradient(${i * 30}deg, #ec4899, #00ff87)`,
                boxShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor',
                transform: `
                  translateX(-50%)
                  translateY(-50%)
                  rotateY(${i * 30 + 180}deg)
                  translateZ(150px)
                `,
                animation: `dna-rotate 4s linear infinite`,
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* 中央ホログラムロゴ */}
      <div className="relative z-10 flex flex-col items-center">
        {/* サイバーロゴ + 円形プログレスリング */}
        <div className="relative mb-12">
          {/* 円形プログレスリング（SVG） */}
          <div className="absolute -inset-16 flex items-center justify-center">
            <svg
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 200 200"
            >
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00d4ff" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* 背景円 */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="4"
              />
              {/* プログレス円 */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="url(#progressGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                filter="url(#glow)"
                style={{
                  strokeDasharray: `${2 * Math.PI * 90}`,
                  strokeDashoffset: `${2 * Math.PI * 90 * (1 - progress / 100)}`,
                  transition: 'stroke-dashoffset 0.1s ease-out',
                }}
              />
              {/* 装飾用の小さなドット */}
              <circle
                cx="100"
                cy="10"
                r="4"
                fill="#00d4ff"
                filter="url(#glow)"
                style={{
                  transform: `rotate(${progress * 3.6}deg)`,
                  transformOrigin: '100px 100px',
                  transition: 'transform 0.1s ease-out',
                }}
              />
            </svg>
          </div>

          {/* ネオンパルス背景グロー */}
          <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-50 neon-pulse" />

          {/* ホログラム揺らぎロゴ + グリッチ */}
          <div className={`relative text-6xl md:text-8xl font-bold tracking-wider hologram-flicker ${glitchActive ? 'glitch-active' : ''}`}>
            {/* グリッチ用レイヤー */}
            {glitchActive && (
              <>
                <span
                  className="absolute inset-0 text-red-500 opacity-70"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)',
                    transform: `translateX(${-3 + Math.random() * 6}px)`,
                  }}
                >
                  WEATHER
                </span>
                <span
                  className="absolute inset-0 text-cyan-400 opacity-70"
                  style={{
                    clipPath: 'polygon(0 45%, 100% 45%, 100% 100%, 0 100%)',
                    transform: `translateX(${-3 + Math.random() * 6}px)`,
                  }}
                >
                  WEATHER
                </span>
              </>
            )}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent neon-text-pulse">
              WEATHER
            </span>
            {/* ホログラムスキャンライン */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="hologram-scanline" />
            </div>
          </div>
          <div className="text-center text-white/40 text-sm tracking-[0.5em] mt-2">
            CYBERPUNK EDITION
          </div>
        </div>

        {/* タイピングテキスト */}
        <div className="h-8 mb-8">
          <span className="font-mono text-neon-green text-sm tracking-wider neon-text-pulse">
            {currentText}
            <span className="animate-pulse">█</span>
          </span>
        </div>

        {/* プログレスバー */}
        <div className="relative w-80 md:w-96">
          {/* バー背景 */}
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            {/* プログレス + ネオンパルス */}
            <div
              className="h-full rounded-full transition-all duration-100 neon-pulse-bar"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #00d4ff 0%, #a855f7 50%, #ec4899 100%)',
              }}
            />
          </div>

          {/* パーセント表示 */}
          <div className="flex justify-between mt-3">
            <span className="font-mono text-xs text-white/40">LOADING</span>
            <span className="font-mono text-xs text-neon-blue">
              {Math.floor(progress)}%
            </span>
          </div>
        </div>

        {/* ステータスインジケーター */}
        <div className="flex gap-6 mt-8">
          {['CPU', 'GPU', 'NET'].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  progress > (i + 1) * 25
                    ? 'bg-neon-green animate-pulse'
                    : 'bg-white/20'
                }`}
                style={{
                  boxShadow: progress > (i + 1) * 25
                    ? '0 0 10px #00ff87'
                    : 'none',
                }}
              />
              <span className="font-mono text-xs text-white/40">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* スタイル */}
      <style jsx>{`
        @keyframes matrix-fall {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100vh);
          }
        }

        @keyframes dna-rotate {
          0% {
            transform: translateX(-50%) translateY(-50%) rotateY(var(--start-rotation, 0deg)) translateZ(150px) rotateX(0deg);
          }
          100% {
            transform: translateX(-50%) translateY(-50%) rotateY(calc(var(--start-rotation, 0deg) + 360deg)) translateZ(150px) rotateX(360deg);
          }
        }

        @keyframes spin-normal {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes spin-reverse {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }

        @keyframes hex-glow {
          0%, 100% {
            opacity: 0;
          }
          50% {
            opacity: 0.6;
          }
        }

        @keyframes lightning-flash {
          0% {
            opacity: 1;
            stroke-width: 4;
          }
          50% {
            opacity: 0.8;
          }
          100% {
            opacity: 0;
            stroke-width: 1;
          }
        }

        @keyframes flash {
          0% {
            opacity: 0.3;
          }
          100% {
            opacity: 0;
          }
        }

        .glitch-active {
          animation: glitch-shake 0.15s ease-in-out;
        }

        @keyframes glitch-shake {
          0%, 100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-2px) skewX(-1deg);
          }
          50% {
            transform: translateX(2px) skewX(1deg);
          }
          75% {
            transform: translateX(-1px);
          }
        }

        /* ワープスピード背景 */
        @keyframes warp-speed {
          0% {
            transform: translateZ(0px) scale(0.5);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          100% {
            transform: translateZ(500px) scale(2);
            opacity: 0;
          }
        }

        /* ネオンパルス効果 - 心臓の鼓動 */
        @keyframes neon-pulse {
          0%, 100% {
            opacity: 0.5;
            filter: blur(40px);
          }
          50% {
            opacity: 0.8;
            filter: blur(50px);
          }
        }

        .neon-pulse {
          animation: neon-pulse 1.5s ease-in-out infinite;
        }

        @keyframes neon-text-pulse {
          0%, 100% {
            text-shadow: 0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor;
          }
          50% {
            text-shadow: 0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor, 0 0 80px currentColor;
          }
        }

        .neon-text-pulse {
          animation: neon-text-pulse 1.5s ease-in-out infinite;
        }

        @keyframes neon-bar-pulse {
          0%, 100% {
            box-shadow: 0 0 10px #00d4ff, 0 0 20px #a855f7;
          }
          50% {
            box-shadow: 0 0 20px #00d4ff, 0 0 40px #a855f7, 0 0 60px #ec4899;
          }
        }

        .neon-pulse-bar {
          animation: neon-bar-pulse 1.5s ease-in-out infinite;
        }

        /* ホログラム揺らぎ効果 */
        @keyframes hologram-flicker {
          0%, 100% {
            opacity: 1;
            transform: scaleY(1) translateY(0);
          }
          2% {
            opacity: 0.8;
            transform: scaleY(0.98) translateY(1px);
          }
          4% {
            opacity: 1;
            transform: scaleY(1) translateY(0);
          }
          50% {
            opacity: 1;
            transform: scaleY(1) translateY(0);
          }
          52% {
            opacity: 0.9;
            transform: scaleY(1.01) translateY(-1px);
          }
          54% {
            opacity: 1;
            transform: scaleY(1) translateY(0);
          }
        }

        .hologram-flicker {
          animation: hologram-flicker 3s ease-in-out infinite;
        }

        @keyframes hologram-scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }

        .hologram-scanline {
          position: absolute;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(180deg, transparent, rgba(0, 212, 255, 0.4), transparent);
          animation: hologram-scanline 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
