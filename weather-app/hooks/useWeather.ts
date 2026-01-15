/**
 * useWeather Hook
 * 天気データの取得・管理・自動更新
 *
 * 修正履歴:
 * - 無限ループ防止: 依存配列を最小限に
 * - コールバック/状態をrefで管理
 * - isFetchingRefで二重実行防止
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  WeatherData,
  ForecastDay,
  HourlyForecast,
  WeatherApiError,
  UseWeatherResult,
} from '../types/weather';
import {
  fetchCurrentWeather,
  fetchForecast,
  fetchHourlyForecast,
  hasApiKey,
} from '../lib/weather-api';

// 自動更新間隔 (5分)
const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000;

// リトライ設定
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

// 開発環境チェック（本番ではconsole出力を抑制）
const isDev = process.env.NODE_ENV === 'development';
const debugLog = isDev ? console.log.bind(console) : () => {};
const debugWarn = isDev ? console.warn.bind(console) : () => {};
const debugInfo = isDev ? console.info.bind(console) : () => {};

interface UseWeatherOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  onError?: (error: WeatherApiError) => void;
  onSuccess?: (data: WeatherData) => void;
}

/**
 * 天気データを取得・管理するカスタムフック
 */
export function useWeather(
  initialCity: string = '東京',
  options: UseWeatherOptions = {}
): UseWeatherResult & {
  setCity: (city: string) => void;
  isUsingMockData: boolean;
} {
  const {
    autoRefresh = true,
    refreshInterval = AUTO_REFRESH_INTERVAL,
    onError,
    onSuccess,
  } = options;

  // State
  const [city, setCity] = useState(initialCity);
  const [data, setData] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [hourly, setHourly] = useState<HourlyForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<WeatherApiError | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Refs（全てコンポーネント上部で宣言）
  const retryCountRef = useRef(0);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);
  const isFetchingRef = useRef(false);
  const cityRef = useRef(city);
  const lastUpdatedRef = useRef<Date | null>(null);

  // コールバックをrefで保持（無限ループ防止）
  const onErrorRef = useRef(onError);
  const onSuccessRef = useRef(onSuccess);

  // コールバックの更新（依存配列なし）
  useEffect(() => {
    onErrorRef.current = onError;
    onSuccessRef.current = onSuccess;
  });

  // initialCity の変更を監視（外部からの都市変更に対応）
  useEffect(() => {
    if (initialCity !== city) {
      debugLog(`🏙️ City changed externally: ${city} → ${initialCity}`);
      setCity(initialCity);
      cityRef.current = initialCity;
      retryCountRef.current = 0;
      isFetchingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCity]);

  // cityRefの同期
  useEffect(() => {
    cityRef.current = city;
  }, [city]);

  // モックデータ使用中かどうか
  const isUsingMockData = !hasApiKey();

  /**
   * データ取得関数（依存配列は空）
   */
  const fetchData = useCallback(async (targetCity: string, isRetry = false) => {
    debugLog('fetchData called:', { targetCity, isRetry, isFetching: isFetchingRef.current, isMounted: isMountedRef.current });

    // 二重実行防止（リトライ時は除く）
    if (!isRetry && isFetchingRef.current) {
      debugLog('⏳ Fetch already in progress, skipping...');
      return;
    }

    if (!isMountedRef.current) {
      debugLog('❌ Component not mounted, skipping...');
      return;
    }

    if (!isRetry) {
      isFetchingRef.current = true;
      setLoading(true);
      setError(null);
    }

    try {
      debugLog(`🌤️ Fetching weather for: ${targetCity}`);

      // 並列でデータ取得
      const [weatherData, forecastData, hourlyData] = await Promise.all([
        fetchCurrentWeather(targetCity),
        fetchForecast(targetCity),
        fetchHourlyForecast(targetCity),
      ]);

      if (!isMountedRef.current) return;

      setData(weatherData);
      setForecast(forecastData);
      setHourly(hourlyData);

      const now = new Date();
      setLastUpdated(now);
      lastUpdatedRef.current = now;

      setError(null);
      retryCountRef.current = 0;

      // refからコールバックを呼び出し
      onSuccessRef.current?.(weatherData);

      debugLog(`✅ Weather loaded: ${targetCity} - ${weatherData.temperature}°C`, weatherData);
    } catch (err) {
      debugLog('❌ Error caught:', err);
      if (!isMountedRef.current) return;

      const apiError = err as WeatherApiError;

      // リトライロジック
      if (retryCountRef.current < MAX_RETRIES && apiError.status !== 404) {
        retryCountRef.current++;
        debugLog(`🔄 Retry ${retryCountRef.current}/${MAX_RETRIES}...`);

        setTimeout(() => {
          fetchData(targetCity, true);
        }, RETRY_DELAY * retryCountRef.current);
        return;
      }

      setError(apiError);
      onErrorRef.current?.(apiError);
      debugLog('💥 Weather fetch error (final):', apiError);
    } finally {
      if (isMountedRef.current) {
        // リトライ成功/失敗に関わらずローディング状態を解除
        // 注意: 最初の呼び出しでもリトライ後でも正しくfalseになる
        setLoading(false);
        isFetchingRef.current = false;
      }
    }
  }, []); // 空の依存配列！

  /**
   * 手動リフレッシュ
   */
  const refetch = useCallback(async () => {
    retryCountRef.current = 0;
    isFetchingRef.current = false; // 強制リフレッシュを許可
    await fetchData(cityRef.current);
  }, [fetchData]);

  /**
   * 都市変更時の処理
   */
  const handleSetCity = useCallback((newCity: string) => {
    if (newCity !== cityRef.current) {
      cityRef.current = newCity;
      setCity(newCity);
      retryCountRef.current = 0;
      isFetchingRef.current = false; // 新都市への取得を許可
    }
  }, []);

  // 初回ロード & 都市変更時のみ実行
  useEffect(() => {
    isMountedRef.current = true;

    // fetchを実行
    fetchData(city);

    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city]); // cityのみに依存

  // 自動更新（5分ごと）- loading状態に依存しない
  useEffect(() => {
    if (!autoRefresh) return;

    // 既存のタイマーをクリア
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
    }

    // 新しいタイマーを設定
    refreshTimerRef.current = setInterval(() => {
      if (isMountedRef.current && !isFetchingRef.current) {
        debugInfo('🔄 Auto-refreshing weather data...');
        fetchData(cityRef.current);
      }
    }, refreshInterval);

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, refreshInterval]); // cityを除外（cityRefを使用）

  // ブラウザがフォアグラウンドに戻った時にリフレッシュ
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && lastUpdatedRef.current) {
        const timeSinceUpdate = Date.now() - lastUpdatedRef.current.getTime();
        // 5分以上経過していたらリフレッシュ
        if (timeSinceUpdate > refreshInterval && !isFetchingRef.current) {
          debugInfo('🔄 Refreshing stale weather data...');
          fetchData(cityRef.current);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshInterval]); // city, lastUpdatedを除外（refを使用）

  return {
    data,
    forecast,
    hourly,
    loading,
    error,
    refetch,
    lastUpdated,
    setCity: handleSetCity,
    isUsingMockData,
  };
}

/**
 * 複数都市の天気を取得するフック
 */
export function useMultipleCitiesWeather(cities: string[]) {
  const [weatherMap, setWeatherMap] = useState<Map<string, WeatherData>>(new Map());
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Map<string, WeatherApiError>>(new Map());
  const isFetchingRef = useRef(false);
  const prevCitiesRef = useRef<string>('');

  useEffect(() => {
    // 配列の内容が同じなら再実行しない
    // Note: [...cities] でコピーしてからソート（元配列を変異させない）
    const citiesKey = [...cities].sort().join(',');
    if (citiesKey === prevCitiesRef.current) return;
    prevCitiesRef.current = citiesKey;

    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    const fetchAllCities = async () => {
      setLoading(true);
      const newWeatherMap = new Map<string, WeatherData>();
      const newErrors = new Map<string, WeatherApiError>();

      await Promise.all(
        cities.map(async (city) => {
          try {
            const data = await fetchCurrentWeather(city);
            newWeatherMap.set(city, data);
          } catch (err) {
            newErrors.set(city, err as WeatherApiError);
          }
        })
      );

      setWeatherMap(newWeatherMap);
      setErrors(newErrors);
      setLoading(false);
      isFetchingRef.current = false;
    };

    fetchAllCities();
  }, [cities]);

  return { weatherMap, loading, errors };
}

export default useWeather;
