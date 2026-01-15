/**
 * Geocoding Service
 * Open-Meteo Geocoding API（完全無料・APIキー不要）
 * 都市名 ⇔ 緯度経度の変換
 */

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1';

// ジオコーディング結果の型
export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code: string;
  country: string;
  admin1?: string;       // 都道府県/州
  admin2?: string;       // 市区町村
  timezone: string;
  population?: number;
}

// Open-Meteo Geocoding API レスポンス
interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms: number;
}

// よく使う都市の座標キャッシュ（APIコールを減らす）
const CITY_CACHE: Record<string, { lat: number; lon: number; country: string; timezone: string }> = {
  // 日本の主要都市
  'tokyo': { lat: 35.6895, lon: 139.6917, country: '日本', timezone: 'Asia/Tokyo' },
  '東京': { lat: 35.6895, lon: 139.6917, country: '日本', timezone: 'Asia/Tokyo' },
  'osaka': { lat: 34.6937, lon: 135.5023, country: '日本', timezone: 'Asia/Tokyo' },
  '大阪': { lat: 34.6937, lon: 135.5023, country: '日本', timezone: 'Asia/Tokyo' },
  'kyoto': { lat: 35.0116, lon: 135.7681, country: '日本', timezone: 'Asia/Tokyo' },
  '京都': { lat: 35.0116, lon: 135.7681, country: '日本', timezone: 'Asia/Tokyo' },
  'yokohama': { lat: 35.4437, lon: 139.6380, country: '日本', timezone: 'Asia/Tokyo' },
  '横浜': { lat: 35.4437, lon: 139.6380, country: '日本', timezone: 'Asia/Tokyo' },
  'nagoya': { lat: 35.1815, lon: 136.9066, country: '日本', timezone: 'Asia/Tokyo' },
  '名古屋': { lat: 35.1815, lon: 136.9066, country: '日本', timezone: 'Asia/Tokyo' },
  'sapporo': { lat: 43.0618, lon: 141.3545, country: '日本', timezone: 'Asia/Tokyo' },
  '札幌': { lat: 43.0618, lon: 141.3545, country: '日本', timezone: 'Asia/Tokyo' },
  'fukuoka': { lat: 33.5904, lon: 130.4017, country: '日本', timezone: 'Asia/Tokyo' },
  '福岡': { lat: 33.5904, lon: 130.4017, country: '日本', timezone: 'Asia/Tokyo' },
  'kobe': { lat: 34.6901, lon: 135.1956, country: '日本', timezone: 'Asia/Tokyo' },
  '神戸': { lat: 34.6901, lon: 135.1956, country: '日本', timezone: 'Asia/Tokyo' },
  'sendai': { lat: 38.2682, lon: 140.8694, country: '日本', timezone: 'Asia/Tokyo' },
  '仙台': { lat: 38.2682, lon: 140.8694, country: '日本', timezone: 'Asia/Tokyo' },
  'hiroshima': { lat: 34.3853, lon: 132.4553, country: '日本', timezone: 'Asia/Tokyo' },
  '広島': { lat: 34.3853, lon: 132.4553, country: '日本', timezone: 'Asia/Tokyo' },
  'naha': { lat: 26.2124, lon: 127.6809, country: '日本', timezone: 'Asia/Tokyo' },
  '那覇': { lat: 26.2124, lon: 127.6809, country: '日本', timezone: 'Asia/Tokyo' },

  // 世界の主要都市
  'new york': { lat: 40.7128, lon: -74.0060, country: 'アメリカ', timezone: 'America/New_York' },
  'ニューヨーク': { lat: 40.7128, lon: -74.0060, country: 'アメリカ', timezone: 'America/New_York' },
  'london': { lat: 51.5074, lon: -0.1278, country: 'イギリス', timezone: 'Europe/London' },
  'ロンドン': { lat: 51.5074, lon: -0.1278, country: 'イギリス', timezone: 'Europe/London' },
  'paris': { lat: 48.8566, lon: 2.3522, country: 'フランス', timezone: 'Europe/Paris' },
  'パリ': { lat: 48.8566, lon: 2.3522, country: 'フランス', timezone: 'Europe/Paris' },
  'singapore': { lat: 1.3521, lon: 103.8198, country: 'シンガポール', timezone: 'Asia/Singapore' },
  'シンガポール': { lat: 1.3521, lon: 103.8198, country: 'シンガポール', timezone: 'Asia/Singapore' },
  'seoul': { lat: 37.5665, lon: 126.9780, country: '韓国', timezone: 'Asia/Seoul' },
  'ソウル': { lat: 37.5665, lon: 126.9780, country: '韓国', timezone: 'Asia/Seoul' },
  'beijing': { lat: 39.9042, lon: 116.4074, country: '中国', timezone: 'Asia/Shanghai' },
  '北京': { lat: 39.9042, lon: 116.4074, country: '中国', timezone: 'Asia/Shanghai' },
  'shanghai': { lat: 31.2304, lon: 121.4737, country: '中国', timezone: 'Asia/Shanghai' },
  '上海': { lat: 31.2304, lon: 121.4737, country: '中国', timezone: 'Asia/Shanghai' },
  'hong kong': { lat: 22.3193, lon: 114.1694, country: '香港', timezone: 'Asia/Hong_Kong' },
  '香港': { lat: 22.3193, lon: 114.1694, country: '香港', timezone: 'Asia/Hong_Kong' },
  'sydney': { lat: -33.8688, lon: 151.2093, country: 'オーストラリア', timezone: 'Australia/Sydney' },
  'シドニー': { lat: -33.8688, lon: 151.2093, country: 'オーストラリア', timezone: 'Australia/Sydney' },
  'los angeles': { lat: 34.0522, lon: -118.2437, country: 'アメリカ', timezone: 'America/Los_Angeles' },
  'ロサンゼルス': { lat: 34.0522, lon: -118.2437, country: 'アメリカ', timezone: 'America/Los_Angeles' },
};

/**
 * 都市名から座標を取得（ジオコーディング）
 */
export async function geocodeCity(cityName: string): Promise<{
  lat: number;
  lon: number;
  name: string;
  country: string;
  timezone: string;
} | null> {
  // キャッシュをチェック
  const normalizedName = cityName.toLowerCase().trim();
  if (CITY_CACHE[normalizedName]) {
    const cached = CITY_CACHE[normalizedName];
    return {
      lat: cached.lat,
      lon: cached.lon,
      name: cityName,
      country: cached.country,
      timezone: cached.timezone,
    };
  }

  try {
    const response = await fetch(
      `${GEOCODING_API_URL}/search?name=${encodeURIComponent(cityName)}&count=1&language=ja`,
      { next: { revalidate: 86400 } } // 24時間キャッシュ
    );

    if (!response.ok) {
      console.error('Geocoding API error:', response.status);
      return null;
    }

    const data: GeocodingResponse = await response.json();

    if (!data.results || data.results.length === 0) {
      console.warn(`City not found: ${cityName}`);
      return null;
    }

    const result = data.results[0];
    return {
      lat: result.latitude,
      lon: result.longitude,
      name: result.name,
      country: result.country,
      timezone: result.timezone,
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

/**
 * 都市検索（オートコンプリート用）
 */
export async function searchCities(query: string, limit: number = 5): Promise<GeocodingResult[]> {
  if (query.length < 2) {
    return [];
  }

  try {
    const response = await fetch(
      `${GEOCODING_API_URL}/search?name=${encodeURIComponent(query)}&count=${limit}&language=ja`
    );

    if (!response.ok) {
      return [];
    }

    const data: GeocodingResponse = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('City search error:', error);
    return [];
  }
}

/**
 * 座標から都市名を取得（逆ジオコーディング）
 * ※Open-Meteoは逆ジオコーディングを直接サポートしていないため、
 * 近くの都市を検索する方法を使用
 */
export async function reverseGeocode(lat: number, lon: number): Promise<{
  name: string;
  country: string;
  timezone: string;
} | null> {
  // キャッシュから最も近い都市を探す
  let closestCity: string | null = null;
  let minDistance = Infinity;

  for (const [cityName, coords] of Object.entries(CITY_CACHE)) {
    const distance = Math.sqrt(
      Math.pow(coords.lat - lat, 2) + Math.pow(coords.lon - lon, 2)
    );
    if (distance < minDistance) {
      minDistance = distance;
      closestCity = cityName;
    }
  }

  // 十分近い都市が見つかった場合
  if (closestCity && minDistance < 0.5) {
    const cached = CITY_CACHE[closestCity];
    return {
      name: closestCity,
      country: cached.country,
      timezone: cached.timezone,
    };
  }

  // Open-Meteoでは逆ジオコーディングがサポートされていないため、
  // 座標を返す（将来的には別のAPIを使用可能）
  return {
    name: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    country: 'Unknown',
    timezone: 'UTC',
  };
}

/**
 * 日本の都市かどうかをチェック
 */
export function isJapaneseCity(countryCode: string): boolean {
  return countryCode.toUpperCase() === 'JP';
}
