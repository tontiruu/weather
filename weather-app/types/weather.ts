/**
 * Weather Data Types
 * OpenWeatherMap API対応の天気データ型定義
 */

// 現在の天気データ
export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  conditionDescription: string;
  weatherCode: WeatherCode;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  uvIndex: number;
  visibility: number;
  precipitation: number;
  clouds: number;
  sunrise: number;
  sunset: number;
  timezone: number;
  icon: string;
  updatedAt: Date;
  isNight: boolean;  // 夜間フラグ（背景色切り替え用）
}

// 天気コード (アプリ内部で使用)
// Note: lib/constants.ts と同期を保つこと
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

// 7日間予報の1日分
export interface ForecastDay {
  day: string;        // 曜日 (月, 火, etc.)
  date: string;       // 日付 (MM/DD形式)
  dateObj: Date;      // Dateオブジェクト
  high: number;       // 最高気温
  low: number;        // 最低気温
  weatherCode: WeatherCode;
  condition: string;
  precipitation: number;
  humidity: number;
  windSpeed: number;
  icon: string;
}

// 時間ごとの予報
export interface HourlyForecast {
  time: string;       // HH:MM形式
  temperature: number;
  weatherCode: WeatherCode;
  condition: string;
  precipitation: number;
  icon: string;
}

// API レスポンス型 (OpenWeatherMap)
export interface OpenWeatherResponse {
  coord: {
    lon: number;
    lat: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  rain?: {
    '1h'?: number;
    '3h'?: number;
  };
  snow?: {
    '1h'?: number;
    '3h'?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

// 予報APIレスポンス
export interface OpenWeatherForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    clouds: {
      all: number;
    };
    wind: {
      speed: number;
      deg: number;
      gust?: number;
    };
    visibility: number;
    pop: number; // Probability of precipitation
    rain?: {
      '3h'?: number;
    };
    snow?: {
      '3h'?: number;
    };
    sys: {
      pod: string; // Part of day (d = day, n = night)
    };
    dt_txt: string;
  }>;
  city: {
    id: number;
    name: string;
    coord: {
      lat: number;
      lon: number;
    };
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

// 都市検索結果
export interface CitySearchResult {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
  local_names?: Record<string, string>;
}

// エラー型
export interface WeatherApiError {
  code: string;
  message: string;
  status?: number;
}

// フック戻り値の型
export interface UseWeatherResult {
  data: WeatherData | null;
  forecast: ForecastDay[];
  hourly: HourlyForecast[];
  loading: boolean;
  error: WeatherApiError | null;
  refetch: () => Promise<void>;
  lastUpdated: Date | null;
}
