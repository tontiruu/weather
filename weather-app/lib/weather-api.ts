/**
 * Weather API Client
 * Open-Meteo API（完全無料・APIキー不要）
 * https://open-meteo.com/
 */

import {
  WeatherData,
  WeatherCode,
  ForecastDay,
  HourlyForecast,
  CitySearchResult,
  WeatherApiError,
} from '../types/weather';
import { geocodeCity, searchCities as searchCitiesGeo } from './geocoding';

// Open-Meteo API設定
const WEATHER_API_URL = 'https://api.open-meteo.com/v1';

// APIパラメータ
const CURRENT_PARAMS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'weather_code',
  'wind_speed_10m',
  'wind_direction_10m',
  'surface_pressure',
  'cloud_cover',
  'visibility',
  'precipitation',
  'uv_index',
  'is_day',  // 昼夜判定用（1=昼, 0=夜）
].join(',');

const DAILY_PARAMS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
  'precipitation_sum',
  'wind_speed_10m_max',
  'sunrise',
  'sunset',
  'uv_index_max',
].join(',');

const HOURLY_PARAMS = [
  'temperature_2m',
  'weather_code',
  'precipitation_probability',
  'relative_humidity_2m',
].join(',');

// Open-Meteo API レスポンス型
interface OpenMeteoCurrentResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: Record<string, string>;
  current: {
    time: string;
    interval: number;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    surface_pressure: number;
    cloud_cover: number;
    visibility?: number;
    precipitation: number;
    uv_index?: number;
    is_day?: number;  // 1=昼, 0=夜
  };
  daily_units?: Record<string, string>;
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    wind_speed_10m_max: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
  };
  hourly_units?: Record<string, string>;
  hourly?: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    relative_humidity_2m: number[];
  };
}

/**
 * WMO Weather CodeをアプリのWeatherCodeに変換
 * https://open-meteo.com/en/docs#weathervariables
 */
export function wmoToWeatherCode(wmoCode: number): WeatherCode {
  // Clear
  if (wmoCode === 0) return 'sunny';

  // Mainly clear, partly cloudy
  if (wmoCode === 1 || wmoCode === 2) return 'partly_cloudy';

  // Overcast
  if (wmoCode === 3) return 'cloudy';

  // Fog, depositing rime fog
  if (wmoCode === 45 || wmoCode === 48) return 'misty';

  // Drizzle (light, moderate, dense)
  if (wmoCode >= 51 && wmoCode <= 55) return 'rainy';

  // Freezing drizzle
  if (wmoCode === 56 || wmoCode === 57) return 'rainy';

  // Rain (slight, moderate, heavy)
  if (wmoCode >= 61 && wmoCode <= 65) return 'rainy';

  // Freezing rain
  if (wmoCode === 66 || wmoCode === 67) return 'rainy';

  // Snow (slight, moderate, heavy)
  if (wmoCode >= 71 && wmoCode <= 77) return 'snowy';

  // Rain showers
  if (wmoCode >= 80 && wmoCode <= 82) return 'rainy';

  // Snow showers
  if (wmoCode === 85 || wmoCode === 86) return 'snowy';

  // Thunderstorm
  if (wmoCode >= 95 && wmoCode <= 99) return 'stormy';

  return 'sunny';
}

/**
 * WMO Weather Codeを日本語の天気説明に変換
 */
export function wmoToCondition(wmoCode: number): string {
  const conditions: Record<number, string> = {
    0: '快晴',
    1: '晴れ',
    2: '晴れ時々曇り',
    3: '曇り',
    45: '霧',
    48: '霧氷',
    51: '弱い霧雨',
    53: '霧雨',
    55: '強い霧雨',
    56: '弱い凍結霧雨',
    57: '強い凍結霧雨',
    61: '弱い雨',
    63: '雨',
    65: '強い雨',
    66: '弱い凍結雨',
    67: '強い凍結雨',
    71: '弱い雪',
    73: '雪',
    75: '強い雪',
    77: '霧雪',
    80: '弱いにわか雨',
    81: 'にわか雨',
    82: '激しいにわか雨',
    85: '弱いにわか雪',
    86: '強いにわか雪',
    95: '雷雨',
    96: '雷雨（ひょう）',
    99: '激しい雷雨（ひょう）',
  };

  return conditions[wmoCode] || '不明';
}

/**
 * Weather Codeに対応するアイコンコード
 */
function getIconCode(weatherCode: WeatherCode, isDay: boolean = true): string {
  const dayIcons: Record<WeatherCode, string> = {
    sunny: '01d',
    clear: '01d',      // 追加: clear も sunny と同じアイコン
    partly_cloudy: '02d',
    cloudy: '04d',
    rainy: '10d',
    stormy: '11d',
    snowy: '13d',
    misty: '50d',
    windy: '02d',
  };

  const nightIcons: Record<WeatherCode, string> = {
    sunny: '01n',
    clear: '01n',      // 追加: clear も sunny と同じアイコン
    partly_cloudy: '02n',
    cloudy: '04n',
    rainy: '10n',
    stormy: '11n',
    snowy: '13n',
    misty: '50n',
    windy: '02n',
  };

  return isDay ? dayIcons[weatherCode] : nightIcons[weatherCode];
}

/**
 * 曜日を取得
 */
function getDayName(date: Date): string {
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return days[date.getDay()];
}

/**
 * 日付をMM/DD形式に変換
 */
function formatDate(date: Date): string {
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${month}/${day}`;
}

/**
 * 現在昼間かどうかを判定
 */
function isDaytime(sunriseStr: string, sunsetStr: string): boolean {
  const now = new Date();
  const sunrise = new Date(sunriseStr);
  const sunset = new Date(sunsetStr);
  return now >= sunrise && now <= sunset;
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * 現在の天気を取得
 */
export async function fetchCurrentWeather(city: string): Promise<WeatherData> {
  // 都市名から座標を取得
  const location = await geocodeCity(city);

  if (!location) {
    throw createApiError(404, `都市が見つかりません: ${city}`);
  }

  try {
    const response = await fetch(
      `${WEATHER_API_URL}/forecast?` +
      `latitude=${location.lat}&longitude=${location.lon}` +
      `&current=${CURRENT_PARAMS}` +
      `&daily=sunrise,sunset,uv_index_max` +
      `&timezone=${encodeURIComponent(location.timezone)}` +
      `&forecast_days=1`,
      { next: { revalidate: 300 } } // 5分キャッシュ
    );

    if (!response.ok) {
      throw createApiError(response.status, 'Weather API error');
    }

    const data: OpenMeteoCurrentResponse = await response.json();
    return transformCurrentWeather(data, location.name, location.country);
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }
    console.error('Weather API Error:', error);
    throw createApiError(500, 'Weather data fetch failed');
  }
}

/**
 * 7日間予報を取得
 */
export async function fetchForecast(city: string): Promise<ForecastDay[]> {
  const location = await geocodeCity(city);

  if (!location) {
    return [];
  }

  try {
    const response = await fetch(
      `${WEATHER_API_URL}/forecast?` +
      `latitude=${location.lat}&longitude=${location.lon}` +
      `&daily=${DAILY_PARAMS}` +
      `&timezone=${encodeURIComponent(location.timezone)}` +
      `&forecast_days=7`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      return [];
    }

    const data: OpenMeteoCurrentResponse = await response.json();
    return transformForecastData(data);
  } catch (error) {
    console.error('Forecast API Error:', error);
    return [];
  }
}

/**
 * 時間ごとの予報を取得（過去3時間 + 未来24時間）
 */
export async function fetchHourlyForecast(city: string): Promise<HourlyForecast[]> {
  const location = await geocodeCity(city);

  if (!location) {
    return [];
  }

  try {
    // past_hours=3 で過去3時間分のデータも取得
    const response = await fetch(
      `${WEATHER_API_URL}/forecast?` +
      `latitude=${location.lat}&longitude=${location.lon}` +
      `&hourly=${HOURLY_PARAMS}` +
      `&timezone=${encodeURIComponent(location.timezone)}` +
      `&past_hours=3` +
      `&forecast_hours=24`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      return [];
    }

    const data: OpenMeteoCurrentResponse = await response.json();
    return transformHourlyData(data);
  } catch (error) {
    console.error('Hourly forecast error:', error);
    return [];
  }
}

/**
 * 都市検索
 */
export async function searchCities(query: string): Promise<CitySearchResult[]> {
  if (query.length < 2) {
    return [];
  }

  const results = await searchCitiesGeo(query, 5);

  return results.map(r => ({
    name: r.name,
    country: r.country,
    state: r.admin1,
    lat: r.latitude,
    lon: r.longitude,
  }));
}

// ============================================
// TRANSFORM FUNCTIONS
// ============================================

/**
 * 現在の天気データを変換
 */
function transformCurrentWeather(
  data: OpenMeteoCurrentResponse,
  cityName: string,
  countryName: string
): WeatherData {
  const current = data.current;
  const daily = data.daily;
  const weatherCode = wmoToWeatherCode(current.weather_code);

  // 日の出・日の入り
  const sunrise = daily?.sunrise?.[0] || '';
  const sunset = daily?.sunset?.[0] || '';

  // 昼夜判定: APIのis_dayを優先、なければsunrise/sunsetで判定
  const isDay = current.is_day !== undefined
    ? current.is_day === 1
    : (sunrise && sunset ? isDaytime(sunrise, sunset) : true);
  const isNight = !isDay;

  return {
    city: cityName,
    country: countryName,
    temperature: Math.round(current.temperature_2m),
    feelsLike: Math.round(current.apparent_temperature),
    condition: wmoToCondition(current.weather_code),
    conditionDescription: wmoToCondition(current.weather_code),
    weatherCode,
    humidity: current.relative_humidity_2m,
    windSpeed: Math.round(current.wind_speed_10m * 10) / 10, // km/h
    windDirection: current.wind_direction_10m,
    pressure: Math.round(current.surface_pressure),
    uvIndex: Math.round(current.uv_index || daily?.uv_index_max?.[0] || 0),
    visibility: current.visibility ? Math.round(current.visibility / 1000) : 10, // m → km
    precipitation: Math.round(current.precipitation * 100) / 100,
    clouds: current.cloud_cover,
    sunrise: sunrise ? new Date(sunrise).getTime() / 1000 : 0,
    sunset: sunset ? new Date(sunset).getTime() / 1000 : 0,
    timezone: data.timezone ? getTimezoneOffset(data.timezone) : 0,
    icon: getIconCode(weatherCode, isDay),
    updatedAt: new Date(),
    isNight,  // 夜間フラグ
  };
}

/**
 * 予報データを変換
 */
function transformForecastData(data: OpenMeteoCurrentResponse): ForecastDay[] {
  const daily = data.daily;
  if (!daily) return [];

  const forecast: ForecastDay[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < daily.time.length; i++) {
    const date = new Date(daily.time[i]);
    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === new Date(today.getTime() + 86400000).toDateString();
    const weatherCode = wmoToWeatherCode(daily.weather_code[i]);

    forecast.push({
      day: isToday ? '今日' : isTomorrow ? '明日' : getDayName(date),
      date: formatDate(date),
      dateObj: date,
      high: Math.round(daily.temperature_2m_max[i]),
      low: Math.round(daily.temperature_2m_min[i]),
      weatherCode,
      condition: wmoToCondition(daily.weather_code[i]),
      precipitation: daily.precipitation_probability_max[i] || 0,
      humidity: 60, // Open-Meteo daily doesn't include humidity average
      windSpeed: Math.round(daily.wind_speed_10m_max[i] * 10) / 10,
      icon: getIconCode(weatherCode, true),
    });
  }

  return forecast;
}

/**
 * 時間ごとの予報データを変換（過去3時間 + 未来24時間）
 */
function transformHourlyData(data: OpenMeteoCurrentResponse): HourlyForecast[] {
  const hourly = data.hourly;
  if (!hourly) return [];

  const forecasts: HourlyForecast[] = [];
  const now = new Date();
  // 3時間前の時刻を計算
  const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  threeHoursAgo.setMinutes(0, 0, 0); // 正時に切り捨て

  // 全データを処理（過去3時間分も含む）
  for (let i = 0; i < hourly.time.length; i++) {
    const time = new Date(hourly.time[i]);

    // 3時間より前のデータはスキップ
    if (time < threeHoursAgo) continue;

    const weatherCode = wmoToWeatherCode(hourly.weather_code[i]);
    const hour = time.getHours();
    const isDay = hour >= 6 && hour < 18;

    forecasts.push({
      time: time.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
      temperature: Math.round(hourly.temperature_2m[i]),
      weatherCode,
      condition: wmoToCondition(hourly.weather_code[i]),
      precipitation: hourly.precipitation_probability[i] || 0,
      icon: getIconCode(weatherCode, isDay),
    });

    // 最大27時間分（過去3時間 + 未来24時間）
    if (forecasts.length >= 27) break;
  }

  return forecasts;
}

/**
 * タイムゾーン名からオフセット秒を取得
 */
function getTimezoneOffset(timezone: string): number {
  try {
    const now = new Date();
    const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    return (tzDate.getTime() - utcDate.getTime()) / 1000;
  } catch {
    return 0;
  }
}

// ============================================
// ERROR HANDLING
// ============================================

function createApiError(status: number, message: string): WeatherApiError {
  const errorMessages: Record<number, string> = {
    400: 'リクエストが不正です',
    404: '都市が見つかりません',
    429: 'APIリクエスト制限を超えました',
    500: 'サーバーエラーが発生しました',
  };

  return {
    code: `HTTP_${status}`,
    message: errorMessages[status] || message,
    status,
  };
}

// ============================================
// UTILITY EXPORTS
// ============================================

/**
 * APIキーチェック（Open-Meteoは不要なので常にtrue）
 */
export const hasApiKey = (): boolean => true;

export type { WeatherApiError };
