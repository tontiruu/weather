'use client';

import { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense, useTransition } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import WeatherCard from '../components/WeatherCard';
import WeatherDetails from '../components/WeatherDetails';
import HourlyForecast from '../components/HourlyForecast';
import ForecastBar from '../components/ForecastBar';
import CitySearch from '../components/CitySearch';
import WeatherTransition from '../components/WeatherTransition';
import LoadingScreen from '../components/LoadingScreen';
import MouseFollower from '../components/MouseFollower';
import LiveClock from '../components/LiveClock';
// AnimatedNumber は WeatherDetails 内で使用

// ビジュアルエフェクトコンポーネント（Engineer_C作成）
import GlitchText from '../components/GlitchText';
import HologramCard from '../components/HologramCard';
import ParallaxContainer from '../components/ParallaxContainer';
import NeonBorder, { NeonText } from '../components/NeonBorder';
import ScrambleText from '../components/ScrambleText';
import EpicTransition from '../components/EpicTransition';

// 遅延読み込み（パフォーマンス最適化）- 重いエフェクトコンポーネント
const DataStream = lazy(() => import('../components/DataStream'));
const EdgeScanline = lazy(() => import('../components/EdgeScanline'));
const WeatherParticles = lazy(() => import('../components/WeatherParticles'));

// API統合
import { useWeather } from '../hooks/useWeather';
import { useSound } from '../hooks/useSound';
import type { ForecastDay } from '../types/weather';

// サウンドコントロール
import SoundToggle from '../components/SoundToggle';

// 共通定数（DRY原則に基づき統合）
import { weatherBackgroundColors, WeatherCode } from '../lib/constants';

// エラー表示コンポーネント
function ErrorDisplay({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="fixed inset-0 bg-cyber-dark flex items-center justify-center z-50">
      <div className="text-center max-w-md mx-auto px-6">
        <div className="relative mb-8">
          <div className="absolute inset-0 blur-3xl bg-red-500/30 animate-pulse" />
          <div className="relative text-6xl">⚠️</div>
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">
          <GlitchText text="ERROR" intensity="high" className="text-red-400" />
        </h2>
        <p className="text-white/60 mb-8">{message}</p>
        <button
          onClick={onRetry}
          aria-label="天気データを再取得"
          className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full text-white font-medium hover:opacity-80 transition-opacity"
        >
          再試行
        </button>
      </div>
    </div>
  );
}

export default function WeatherPage() {
  // 都市の状態管理
  const [city, setCity] = useState('Tokyo');
  const [previousWeatherCode, setPreviousWeatherCode] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [showEpicTransition, setShowEpicTransition] = useState(false);

  // useTransitionで低優先度の更新を管理
  const [isPending, startTransition] = useTransition();

  // ScrambleText用のトリガー（データ変更検知）
  const [scrambleTrigger, setScrambleTrigger] = useState(0);
  const prevDataRef = useRef<{ city: string; temperature: number; condition: string } | null>(null);

  // タイマー参照（クリーンアップ用）
  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);

  // スクロール位置をrefで管理（再レンダリング防止）
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  // サウンドエフェクト
  const { playSuccess, playWeatherSound, stopAmbient } = useSound();

  // 最低表示時間の制御（2秒は必ずローディングを表示）
  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  // 天気データ取得（APIまたはモック）
  const {
    data,
    forecast,
    hourly,
    loading,
    error,
    refetch,
    lastUpdated,
    isUsingMockData,
  } = useWeather(city, {
    autoRefresh: true,
    // 本番環境ではconsoleコールバックを削除
  });

  // 初回ロード演出（EpicTransition経由で表示）
  // データ取得完了 & 最低表示時間経過 → EpicTransitionを発火
  useEffect(() => {
    if (!loading && data && !initialLoadComplete && minTimeElapsed) {
      setShowEpicTransition(true);
      setInitialLoadComplete(true);
      // setShowContent(true) はEpicTransition完了時に実行
    }
  }, [loading, data, initialLoadComplete, minTimeElapsed]);

  // EpicTransition完了時にコンテンツを表示
  const handleEpicTransitionComplete = useCallback(() => {
    setShowEpicTransition(false);
    setShowContent(true);
  }, []);

  // データ変更時にスクランブルエフェクトをトリガー
  useEffect(() => {
    if (data) {
      const currentData = { city: data.city, temperature: data.temperature, condition: data.condition };
      if (prevDataRef.current) {
        // データが変更された場合、スクランブルをトリガー
        if (
          prevDataRef.current.city !== currentData.city ||
          prevDataRef.current.temperature !== currentData.temperature ||
          prevDataRef.current.condition !== currentData.condition
        ) {
          setScrambleTrigger(prev => prev + 1);
        }
      }
      prevDataRef.current = currentData;
    }
  }, [data]);

  // スクロール追跡 - DOM直接更新（state更新を回避してパフォーマンス向上）
  useEffect(() => {
    const handleScroll = () => {
      // スクロールインジケーターの表示/非表示をDOM直接操作
      if (scrollIndicatorRef.current) {
        scrollIndicatorRef.current.style.opacity = window.scrollY > 50 ? '0' : '1';
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // コンポーネントアンマウント時のタイマークリーンアップ
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // 都市選択時のハンドラー - useTransitionで低優先度更新
  const handleCitySelect = useCallback((newCity: string) => {
    console.log('[page.tsx] City changed:', city, '→', newCity);

    // 成功音を再生
    playSuccess();

    if (data) {
      setPreviousWeatherCode(data.weatherCode);
    }
    setIsTransitioning(true);

    // useTransitionで都市変更を低優先度に
    startTransition(() => {
      setCity(newCity);
    });

    // 既存のタイマーをクリア（メモリリーク防止）
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = setTimeout(() => setIsTransitioning(false), 1000);
  }, [data, city, playSuccess, startTransition]);

  // 天気トランジション完了ハンドラー
  const handleTransitionComplete = useCallback(() => {
    setPreviousWeatherCode(null);
  }, []);

  // WeatherCard用propsをメモ化（不要な再レンダリング防止）
  const weatherCardProps = useMemo(() => {
    if (!data) return null;
    return {
      temperature: data.temperature,
      feelsLike: data.feelsLike,
      condition: data.condition,
      weatherCode: data.weatherCode,
      humidity: data.humidity,
      windSpeed: data.windSpeed,
    };
  }, [data?.temperature, data?.feelsLike, data?.condition, data?.weatherCode, data?.humidity, data?.windSpeed]);

  // WeatherDetails用propsをメモ化（不要な再レンダリング防止）
  const weatherDetailsProps = useMemo(() => {
    if (!data) return null;
    return {
      humidity: data.humidity,
      windSpeed: data.windSpeed,
      pressure: data.pressure,
      uvIndex: data.uvIndex,
      visibility: data.visibility,
      precipitation: data.precipitation,
    };
  }, [data?.humidity, data?.windSpeed, data?.pressure, data?.uvIndex, data?.visibility, data?.precipitation]);

  // 天気に応じた環境音を再生
  useEffect(() => {
    if (data?.weatherCode && showContent) {
      playWeatherSound(data.weatherCode);
    }
    // クリーンアップ時に環境音を停止
    return () => {
      stopAmbient();
    };
  }, [data?.weatherCode, showContent, playWeatherSound, stopAmbient]);

  // ローディング画面（初回のみ）- 最低表示時間も考慮
  if (!initialLoadComplete && (loading || !minTimeElapsed)) {
    return (
      <LoadingScreen
        onLoadComplete={() => setInitialLoadComplete(true)}
        duration={3500}
      />
    );
  }

  // エラー画面
  if (error && !data) {
    return (
      <ErrorDisplay
        message={error.message}
        onRetry={refetch}
      />
    );
  }

  // データがない場合
  if (!data) {
    return null;
  }

  const bgColorClass = weatherBackgroundColors[data.weatherCode as WeatherCode] || weatherBackgroundColors.sunny;

  return (
    <div className={`relative min-h-screen overflow-hidden bg-slate-900 transition-all duration-1000 ${bgColorClass}`}>
      {/* マウスフォロワーエフェクト */}
      <MouseFollower />

      {/* アニメーション背景 */}
      <AnimatedBackground weatherCode={data.weatherCode} isNight={data.isNight} />

      {/* 遅延読み込みエフェクト群 - 1つのSuspenseにまとめて不要な再マウント防止 */}
      <Suspense fallback={null}>
        {/* 天気パーティクル（雨・雪・稲妻） */}
        <WeatherParticles weatherCode={data.weatherCode} intensity="normal" />
        {/* Matrix風データストリーム */}
        <DataStream columnCount={15} speed="normal" opacity={0.06} color="cyan" />
        {/* 画面端スキャンライン */}
        <EdgeScanline interval={10000} duration={2000} color="cyan" />
      </Suspense>

      {/* 天気切り替えトランジション */}
      <WeatherTransition
        isActive={isTransitioning}
        fromWeather={previousWeatherCode || 'sunny'}
        toWeather={data.weatherCode}
        onComplete={handleTransitionComplete}
      />

      {/* 初回ロード時のエピックトランジション */}
      <EpicTransition
        isActive={showEpicTransition}
        onComplete={handleEpicTransitionComplete}
        duration={2500}
      />

      {/* 右上コントロール群 */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-3">
        {/* サウンドトグル */}
        <SoundToggle />

        {/* モックデータ使用時の通知 */}
        {isUsingMockData && (
          <div className="glass px-4 py-2 rounded-full text-xs text-amber-400/80 border border-amber-400/30">
            📡 Demo Mode
          </div>
        )}
      </div>

      {/* コンテンツオーバーレイ - 改善されたフェードイン (scale + translate + 長めのduration) */}
      <div className={`relative z-10 min-h-screen transition-all duration-1000 ease-out ${
        showContent
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-12 scale-95'
      }`}>

        {/* ヘッダーエリア */}
        <header className="pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-6">
          {/* 上部バー: 時計 + 検索 (モバイルで縦積み) - stagger 100ms */}
          <div
            className={`max-w-6xl mx-auto flex flex-col sm:flex-row items-center gap-3 sm:gap-0 sm:justify-between mb-8 sm:mb-12 transition-all duration-700 ease-out ${
              showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{ transitionDelay: showContent ? '100ms' : '0ms' }}
          >
            {/* 上段 (モバイル): 時計 + ステータス */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-4">
              {/* ライブ時計エリア - コンポーネント統合済み */}
              <div className="glass-subtle px-4 sm:px-6 py-2 sm:py-3 rounded-full">
                <LiveClock size="sm" showDate={false} />
              </div>

              {/* ステータスインジケーター */}
              <div className="flex items-center gap-2 sm:order-last">
                <div className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-400' : 'bg-aurora-green'} animate-pulse`} />
                <span className="text-white/40 text-[10px] sm:text-xs tracking-wider uppercase">
                  {loading ? 'UPDATING' : 'LIVE'}
                </span>
              </div>
            </div>

            {/* 都市検索 (モバイルで全幅) */}
            <div className="w-full sm:flex-1 sm:max-w-md sm:mx-8">
              <CitySearch onCitySelect={handleCitySelect} />
            </div>
          </div>

          {/* 都市名 - GlitchText + NeonBorder - stagger 250ms */}
          <div
            className={`transition-all duration-700 ease-out ${
              showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
            style={{ transitionDelay: showContent ? '250ms' : '0ms' }}
          >
          <ParallaxContainer depth={2} className="text-center mb-4">
            <NeonBorder color="cyan" animated={true} className="inline-block rounded-2xl max-w-[90vw]">
              <div className="px-4 sm:px-6 md:px-8 py-2 sm:py-3 bg-black/30 backdrop-blur-sm rounded-xl">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tracking-[0.2em] sm:tracking-[0.3em] truncate">
                  {/* ScrambleText: 都市変更時にマトリックス風デコード */}
                  <ScrambleText
                    key={`city-${scrambleTrigger}`}
                    text={data.city.toUpperCase()}
                    duration={800}
                    charSet="matrix"
                    className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400"
                  />
                </h1>
              </div>
            </NeonBorder>

            <p className="text-white/40 text-sm tracking-[0.5em] uppercase mt-4">
              <NeonText color="purple">{data.country}</NeonText>
            </p>
          </ParallaxContainer>
          </div>

          {/* 超巨大温度表示 - HologramCard + パララックス - stagger 400ms */}
          <div
            className={`transition-all duration-800 ease-out ${
              showContent ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
            }`}
            style={{ transitionDelay: showContent ? '400ms' : '0ms' }}
          >
          <ParallaxContainer depth={3} className="text-center relative">
            <HologramCard className="inline-block rounded-3xl">
              <div className="relative px-12 py-8">
                {/* 背景グロー - 超強力 */}
                <div className="absolute inset-0 blur-[100px] bg-gradient-to-br from-cyan-400/40 via-blue-500/30 to-purple-600/40 scale-150" />

                {/* 温度テキスト */}
                <div className="relative inline-block">
                  <NeonBorder color="rainbow" animated={true} glowIntensity="high" className="rounded-2xl inline-block">
                    <div className="px-6">
                      <span className="text-[180px] md:text-[220px] lg:text-[280px] xl:text-[320px] font-extralight leading-none bg-gradient-to-b from-white via-white to-white/30 bg-clip-text text-transparent drop-shadow-[0_0_100px_rgba(0,245,255,0.5)] transition-all duration-500">
                        {/* ScrambleText: 温度変更時にバイナリデコード */}
                        <ScrambleText
                          key={`temp-${scrambleTrigger}`}
                          text={String(data.temperature)}
                          duration={600}
                          charSet="binary"
                          className="bg-gradient-to-b from-white via-white to-white/30 bg-clip-text text-transparent"
                        />
                      </span>
                      <span className="absolute top-8 -right-8 sm:-right-12 md:-right-16 lg:-right-20 text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-light">
                        <NeonText color="cyan">°C</NeonText>
                      </span>
                    </div>
                  </NeonBorder>

                  {/* 温度の下のサブテキスト */}
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <span className="text-white/30 text-sm tracking-[0.3em] uppercase">
                      体感 {data.feelsLike}°C
                    </span>
                  </div>
                </div>

                {/* 天気状態テキスト - ScrambleText適用 */}
                <div className="mt-8 text-xl tracking-[0.5em] uppercase">
                  {/* ScrambleText: 天気変更時にサイバー風デコード */}
                  <ScrambleText
                    key={`condition-${scrambleTrigger}`}
                    text={data.condition.toUpperCase()}
                    duration={700}
                    charSet="cyber"
                    className="text-white/50"
                  />
                </div>
              </div>
            </HologramCard>
          </ParallaxContainer>
          </div>
        </header>

        {/* スクロールインジケーター - stagger 600ms、DOM直接操作で最適化 */}
        <div
          ref={scrollIndicatorRef}
          className={`transition-all duration-500 ease-out ${
            showContent ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionDelay: showContent ? '600ms' : '0ms' }}
        >
        <div className="flex justify-center py-8 transition-opacity duration-500">
          <div className="flex flex-col items-center gap-2 animate-bounce">
            <span className="text-white/30 text-xs tracking-widest uppercase">Scroll</span>
            <svg className="w-6 h-6 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
        </div>

        {/* メインコンテンツ - stagger 700ms */}
        <main
          className={`max-w-6xl mx-auto px-6 pb-16 space-y-16 transition-all duration-800 ease-out ${
            showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{ transitionDelay: showContent ? '700ms' : '0ms' }}
        >

          {/* ネオンボーダーセパレーター */}
          <div className="relative h-px">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-blue-400/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-blue-400/80 to-transparent blur-sm animate-pulse" />
          </div>

          {/* 天気カード + 詳細グリッド */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* メイン天気カード - HologramCard + NeonBorder */}
            <ParallaxContainer depth={2}>
              <div className="flex justify-center lg:justify-end">
                <HologramCard className="w-full max-w-md rounded-2xl">
                  <NeonBorder color="purple" animated={true} className="rounded-2xl">
                    {weatherCardProps && <WeatherCard {...weatherCardProps} />}
                  </NeonBorder>
                </HologramCard>
              </div>
            </ParallaxContainer>

            {/* 詳細情報グリッド - HologramCard */}
            <ParallaxContainer depth={2}>
              <div className="flex items-center">
                <HologramCard className="w-full rounded-2xl">
                  <NeonBorder color="cyan" animated={true} className="rounded-2xl">
                    {weatherDetailsProps && <WeatherDetails {...weatherDetailsProps} />}
                  </NeonBorder>
                </HologramCard>
              </div>
            </ParallaxContainer>
          </div>

          {/* 1時間ごとの予報セクション */}
          <ParallaxContainer depth={3}>
            <HologramCard className="rounded-2xl">
              <NeonBorder color="cyan" animated={true} glowIntensity="low" className="rounded-2xl">
                <div className="relative backdrop-blur-2xl bg-white/[0.08] rounded-2xl p-6 overflow-hidden">
                  <HourlyForecast hourlyData={hourly} />
                </div>
              </NeonBorder>
            </HologramCard>
          </ParallaxContainer>

          {/* ネオンボーダーセパレーター */}
          <div className="relative h-px">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-purple-400/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neon-purple-400/80 to-transparent blur-sm animate-pulse" />
          </div>

          {/* 7日間予報セクション - パララックス + ホログラム */}
          <ParallaxContainer depth={4}>
            <section className="relative">
              {/* セクションタイトル */}
              <div className="flex items-center gap-4 mb-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <h2 className="text-sm font-medium tracking-[0.5em] uppercase flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-aurora-cyan animate-pulse" />
                  <GlitchText text="7日間予報" intensity="low" className="text-white/60" />
                  <span className="w-2 h-2 rounded-full bg-aurora-purple animate-pulse" />
                </h2>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>

              {/* 予報カード - HologramCard + NeonBorder */}
              <HologramCard className="rounded-3xl">
                <NeonBorder color="rainbow" animated={true} glowIntensity="low" className="rounded-3xl">
                  <div className="relative backdrop-blur-2xl bg-white/[0.08] rounded-3xl p-8 overflow-hidden">
                    {/* 内部グラデーション */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-purple-500/5 pointer-events-none" />

                    {/* 予報バー - モバイルで横スクロール */}
                    <div className="relative z-10 flex overflow-x-auto gap-3 pb-2 snap-x snap-mandatory md:grid md:grid-cols-7 md:overflow-visible md:pb-0 scrollbar-hide">
                      {forecast.length > 0 ? (
                        forecast.map((day: ForecastDay, index: number) => (
                          <div key={day.date} className="min-w-[100px] flex-shrink-0 snap-start md:min-w-0">
                            <ForecastBar
                              day={day.day}
                              high={day.high}
                              low={day.low}
                              weatherCode={day.weatherCode}
                              precipitation={day.precipitation}
                              isToday={index === 0}
                            />
                          </div>
                        ))
                      ) : (
                        <div className="w-full text-center py-8 text-white/40">
                          予報データを読み込み中...
                        </div>
                      )}
                    </div>
                  </div>
                </NeonBorder>
              </HologramCard>
            </section>
          </ParallaxContainer>

          {/* フッター - NeonBorder */}
          <footer className="text-center relative">
            <NeonBorder color="cyan" animated={true} glowIntensity="low" className="inline-block rounded-full">
              <div className="glass-subtle px-8 py-4 rounded-full">
                <p className="text-xs tracking-[0.3em] uppercase">
                  <GlitchText
                    text={`Last updated: ${lastUpdated?.toLocaleTimeString('ja-JP') || '--:--:--'} ⚡ Powered by ${isUsingMockData ? 'Demo' : 'OpenWeatherMap'}`}
                    intensity="low"
                    className="text-white/30"
                  />
                </p>
              </div>
            </NeonBorder>
          </footer>
        </main>
      </div>

      {/* グローバルスタイル */}
      <style jsx global>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        @keyframes scan-line {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }

        @keyframes glitch-1 {
          0%, 100% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
        }

        @keyframes glitch-2 {
          0%, 100% { transform: translate(0); }
          20% { transform: translate(2px, -2px); }
          40% { transform: translate(2px, 2px); }
          60% { transform: translate(-2px, -2px); }
          80% { transform: translate(-2px, 2px); }
        }

        @keyframes glitch-line {
          0%, 100% { transform: translateX(-100%); opacity: 0; }
          50% { transform: translateX(100%); opacity: 1; }
        }

        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }

        /* カスタムduration */
        .duration-800 { transition-duration: 800ms; }
        .animate-shimmer { animation: shimmer 3s ease-in-out infinite; background-size: 200% 100%; }
        .animate-scan-line { animation: scan-line 3s linear infinite; }
        .animate-glitch-1 { animation: glitch-1 0.3s ease-in-out infinite; }
        .animate-glitch-2 { animation: glitch-2 0.3s ease-in-out infinite; animation-delay: 0.1s; }
        .animate-glitch-line { animation: glitch-line 2s ease-in-out infinite; }
        .animation-delay-200 { animation-delay: 0.2s; }

        /* スクロールバー非表示 */
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

// LiveClockDisplay削除 - components/LiveClock.tsxをインポートして使用（DRY原則）
