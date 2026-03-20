export interface DailyForecast {
  fxDate: string;
  tempMax: string;
  tempMin: string;
  textDay: string;
  textNight: string;
  iconDay: string;
  iconNight: string;
  windDirDay: string;
  windScaleDay: string;
  humidity: string;
  uvIndex: string;
}

export interface WeatherResponse {
  code: string;
  daily: DailyForecast[];
  updateTime: string;
}

const CITY_MAP: Record<string, string> = {
  '西安': '101110101',
  '北京': '101010100',
  '上海': '101020100',
  '广州': '101280101',
  '深圳': '101280601',
  '杭州': '101210101',
  '成都': '101270101',
  '武汉': '101200101',
  '南京': '101190101',
  '重庆': '101040100',
};

export function getWeatherEmoji(iconCode: string): string {
  const code = parseInt(iconCode);
  if (code === 100) return '☀️';
  if (code === 150) return '🌙';
  if (code === 101) return '⛅';
  if (code === 102 || code === 103) return '⛅';
  if (code === 104) return '☁️';
  if (code >= 150 && code <= 154) return '🌙';
  if (code >= 300 && code < 400) {
    if (code === 300 || code === 301) return '🌦️';
    if (code === 302 || code === 303) return '⛈️';
    return '🌧️';
  }
  if (code >= 400 && code < 500) {
    if (code === 400 || code === 401) return '🌨️';
    if (code === 402 || code === 403) return '❄️';
    return '🌨️';
  }
  if (code >= 500 && code < 600) {
    if (code === 503 || code === 504 || code === 507 || code === 508) return '😷';
    return '🌫️';
  }
  if (code >= 200 && code < 300) return '💨';
  return '🌤️';
}

function getQWeatherErrorMessage(code: string): string {
  const errorMap: Record<string, string> = {
    '400': '请求错误，请检查参数',
    '401': 'API Key 无效或过期，请检查 Key 是否正确',
    '402': '超过访问次数限制（免费版每天 1000 次）',
    '403': '无访问权限，免费版不支持 7 天预报，请使用 3 天预报',
    '404': '查询结果为空，该城市暂无数据',
    '429': '超过限定 QPM（每分钟请求次数）',
    '500': '和风天气服务器内部错误',
  };
  return errorMap[code] || `和风天气 API 错误（错误码: ${code}）`;
}

const LEGACY_HOSTS = [
  'https://api.qweather.com',
  'https://devapi.qweather.com',
];

function normalizeHost(host: string): string {
  let h = host.trim();
  if (!h.startsWith('http://') && !h.startsWith('https://')) {
    h = `https://${h}`;
  }
  return h.replace(/\/+$/, '');
}

export async function getWeatherForecast(
  city: string = '西安',
  apiKey: string,
  days: number = 3,
  apiHost?: string
): Promise<DailyForecast[]> {
  const locationId = CITY_MAP[city] || city;
  const path = days <= 3 ? '/v7/weather/3d' : '/v7/weather/7d';

  const hosts: string[] = [];
  if (apiHost && apiHost.trim()) {
    hosts.push(normalizeHost(apiHost));
  }
  hosts.push(...LEGACY_HOSTS);

  for (let i = 0; i < hosts.length; i++) {
    const host = hosts[i];
    const isLast = i === hosts.length - 1;

    try {
      const url = `${host}${path}?location=${locationId}&lang=zh`;

      let response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'X-QW-Api-Key': apiKey,
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok && (response.status === 401 || response.status === 403)) {
        if (!isLast) continue;
      }

      if (!response.ok) {
        throw new Error(`天气 API 请求失败: HTTP ${response.status}`);
      }

      let data: WeatherResponse = await response.json();

      if ((data.code === '401' || data.code === '403') && !isLast) {
        continue;
      }

      if (data.code === '403' && days > 3) {
        const fallbackUrl = `${host}/v7/weather/3d?location=${locationId}&lang=zh`;
        response = await fetch(fallbackUrl, {
          headers: { 'Accept': 'application/json', 'X-QW-Api-Key': apiKey },
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) {
          throw new Error(`天气 API 请求失败: HTTP ${response.status}`);
        }
        data = await response.json();
      }

      if (data.code !== '200') {
        throw new Error(getQWeatherErrorMessage(data.code));
      }

      return data.daily.slice(0, days);
    } catch (err) {
      if (!isLast) continue;
      throw err;
    }
  }

  throw new Error('所有 API 域名均不可用，请稍后重试');
}

export function getSupportedCities(): string[] {
  return Object.keys(CITY_MAP);
}

export function isCitySupported(city: string): boolean {
  return city in CITY_MAP;
}
