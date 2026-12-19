import { getCityById } from "./astronomy";

export interface WeatherSnapshot {
  cityId: string;
  temperature: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windKmh: number;
  weatherCode: number;
  conditionVi: string;
  conditionEn: string;
  aqi: number | null;
  pm25: number | null;
  aqiLabelVi: string;
  aqiLabelEn: string;
  fetchedAt: number;
}

const CACHE_PREFIX = "lichvietnam_wx_";
const CACHE_TTL_MS = 30 * 60 * 1000;

export function describeWmoCode(code: number): { vi: string; en: string } {
  if (code === 0) return { vi: "Trời quang đãng", en: "Clear sky" };
  if (code === 1 || code === 2) return { vi: "Ít mây, nắng nhẹ", en: "Partly cloudy" };
  if (code === 3) return { vi: "Nhiều mây", en: "Overcast" };
  if (code === 45 || code === 48) return { vi: "Sương mù", en: "Foggy" };
  if (code >= 51 && code <= 57) return { vi: "Mưa phùn nhẹ", en: "Drizzle" };
  if (code >= 61 && code <= 65) return { vi: "Trời có mưa", en: "Rain" };
  if (code >= 66 && code <= 67) return { vi: "Mưa lạnh", en: "Freezing rain" };
  if (code >= 80 && code <= 82) return { vi: "Mưa rào", en: "Rain showers" };
  if (code >= 95) return { vi: "Giông sét", en: "Thunderstorm" };
  return { vi: "Thời tiết ổn định", en: "Mild weather" };
}

export function describeAqi(aqi: number | null): { vi: string; en: string } {
  if (aqi === null) return { vi: "Chưa có dữ liệu", en: "N/A" };
  if (aqi <= 20) return { vi: "Rất tốt", en: "Good" };
  if (aqi <= 40) return { vi: "Tốt", en: "Fair" };
  if (aqi <= 60) return { vi: "Trung bình", en: "Moderate" };
  if (aqi <= 80) return { vi: "Kém", en: "Poor" };
  return { vi: "Xấu — nên đeo khẩu trang", en: "Very poor" };
}

export async function fetchCityWeather(cityId: string): Promise<WeatherSnapshot | null> {
  const city = getCityById(cityId);
  const cacheKey = `${CACHE_PREFIX}${city.id}`;
  try {
    const cachedRaw = window.sessionStorage.getItem(cacheKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as WeatherSnapshot;
      if (parsed && Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FHo_Chi_Minh&forecast_days=1`;
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=european_aqi,pm2_5&timezone=Asia%2FHo_Chi_Minh`;

    const [wxRes, aqRes] = await Promise.allSettled([
      fetch(wxUrl),
      fetch(aqUrl),
    ]);

    if (wxRes.status !== "fulfilled" || !wxRes.value.ok) {
      return null;
    }

    const wxJson = (await wxRes.value.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        weather_code?: number;
        wind_speed_10m?: number;
      };
      daily?: {
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
      };
    };

    let aqi: number | null = null;
    let pm25: number | null = null;
    if (aqRes.status === "fulfilled" && aqRes.value.ok) {
      const aqJson = (await aqRes.value.json()) as {
        current?: { european_aqi?: number; pm2_5?: number };
      };
      if (typeof aqJson.current?.european_aqi === "number") {
        aqi = Math.round(aqJson.current.european_aqi);
      }
      if (typeof aqJson.current?.pm2_5 === "number") {
        pm25 = Math.round(aqJson.current.pm2_5 * 10) / 10;
      }
    }

    const weatherCode = Math.round(wxJson.current?.weather_code ?? 0);
    const cond = describeWmoCode(weatherCode);
    const aqiLabel = describeAqi(aqi);

    const snapshot: WeatherSnapshot = {
      cityId: city.id,
      temperature: Math.round(wxJson.current?.temperature_2m ?? 26),
      tempMin: Math.round(wxJson.daily?.temperature_2m_min?.[0] ?? 22),
      tempMax: Math.round(wxJson.daily?.temperature_2m_max?.[0] ?? 30),
      humidity: Math.round(wxJson.current?.relative_humidity_2m ?? 70),
      windKmh: Math.round(wxJson.current?.wind_speed_10m ?? 8),
      weatherCode,
      conditionVi: cond.vi,
      conditionEn: cond.en,
      aqi,
      pm25,
      aqiLabelVi: aqiLabel.vi,
      aqiLabelEn: aqiLabel.en,
      fetchedAt: Date.now(),
    };

    try {
      window.sessionStorage.setItem(cacheKey, JSON.stringify(snapshot));
    } catch {
      // ignore quota
    }
    return snapshot;
  } catch {
    return null;
  }
}
