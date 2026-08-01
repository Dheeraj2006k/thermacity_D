import { WeatherData } from '../types';
import generatedCountryCoordinates from '../data/country-coordinates.json';
import generatedStateCoordinates from '../data/state-coordinates.json';

export interface LocationCoordinate {
  name: string;
  latitude: number;
  longitude: number;
}

export interface LiveWeatherResult {
  weather: WeatherData;
  temperature: number;
  source: string;
  observedAt: string;
  airQuality?: AirQualityData;
  heatRisk: LiveHeatRisk;
}

export interface AirQualityData {
  usAqi: number;
  pm25: number;
  pm10: number;
  uvIndex: number;
  observedAt: string;
}

export interface LiveHeatRisk {
  score: number;
  label: 'Low' | 'Moderate' | 'High' | 'Severe';
  apparentTemperature: number;
  source: string;
}

const MANUAL_LOCATION_COORDINATES: Record<string, LocationCoordinate> = {
  // Countries
  IND: { name: 'India', latitude: 22.9734, longitude: 78.6569 },
  India: { name: 'India', latitude: 22.9734, longitude: 78.6569 },
  USA: { name: 'United States', latitude: 39.8283, longitude: -98.5795 },
  'United States': { name: 'United States', latitude: 39.8283, longitude: -98.5795 },
  'United States of America': { name: 'United States', latitude: 39.8283, longitude: -98.5795 },
  CAN: { name: 'Canada', latitude: 56.1304, longitude: -106.3468 },
  Canada: { name: 'Canada', latitude: 56.1304, longitude: -106.3468 },
  CHN: { name: 'China', latitude: 35.8617, longitude: 104.1954 },
  China: { name: 'China', latitude: 35.8617, longitude: 104.1954 },
  BRA: { name: 'Brazil', latitude: -14.2350, longitude: -51.9253 },
  Brazil: { name: 'Brazil', latitude: -14.2350, longitude: -51.9253 },
  EGY: { name: 'Egypt', latitude: 26.8206, longitude: 30.8025 },
  Egypt: { name: 'Egypt', latitude: 26.8206, longitude: 30.8025 },
  JPN: { name: 'Japan', latitude: 36.2048, longitude: 138.2529 },
  Japan: { name: 'Japan', latitude: 36.2048, longitude: 138.2529 },
  AUS: { name: 'Australia', latitude: -27.0, longitude: 133.7751 },
  Australia: { name: 'Australia', latitude: -27.0, longitude: 133.7751 },
  GBR: { name: 'United Kingdom', latitude: 54.5260, longitude: -3.2191 },
  'United Kingdom': { name: 'United Kingdom', latitude: 54.5260, longitude: -3.2191 },
  // Indian States
  'Andhra Pradesh': { name: 'Andhra Pradesh', latitude: 15.9129, longitude: 79.7400 },
  Kerala: { name: 'Kerala', latitude: 10.8505, longitude: 76.2711 },
  Meghalaya: { name: 'Meghalaya', latitude: 25.4670, longitude: 91.3662 },
  Rajasthan: { name: 'Rajasthan', latitude: 27.0238, longitude: 74.2179 },
  Delhi: { name: 'Delhi', latitude: 28.6139, longitude: 77.2090 },
  Telangana: { name: 'Telangana', latitude: 17.8496, longitude: 79.1152 },
  Maharashtra: { name: 'Maharashtra', latitude: 19.7515, longitude: 75.7139 },
  'Uttar Pradesh': { name: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462 },
  'Tamil Nadu': { name: 'Tamil Nadu', latitude: 11.1271, longitude: 78.6569 },
  'West Bengal': { name: 'West Bengal', latitude: 22.9868, longitude: 87.8550 },
  Karnataka: { name: 'Karnataka', latitude: 15.3173, longitude: 75.7139 },
  Gujarat: { name: 'Gujarat', latitude: 22.2587, longitude: 71.1924 },
  'Madhya Pradesh': { name: 'Madhya Pradesh', latitude: 22.9734, longitude: 78.6569 },
  Bihar: { name: 'Bihar', latitude: 25.8761, longitude: 85.2245 },
  Assam: { name: 'Assam', latitude: 26.2006, longitude: 92.9376 },
  Punjab: { name: 'Punjab', latitude: 31.5204, longitude: 74.3587 },
  Haryana: { name: 'Haryana', latitude: 29.2183, longitude: 77.7471 },
  Goa: { name: 'Goa', latitude: 15.3667, longitude: 73.8333 },
  'Himachal Pradesh': { name: 'Himachal Pradesh', latitude: 32.2396, longitude: 77.0405 },
  'Jammu and Kashmir': { name: 'Jammu and Kashmir', latitude: 34.0837, longitude: 74.7973 },
  // USA States
  California: { name: 'California', latitude: 36.7783, longitude: -119.4179 },
  Texas: { name: 'Texas', latitude: 31.9686, longitude: -99.9018 },
  'New York': { name: 'New York', latitude: 43.2994, longitude: -74.2179 },
  Florida: { name: 'Florida', latitude: 27.6648, longitude: -81.5158 },
  Illinois: { name: 'Illinois', latitude: 40.6331, longitude: -89.3985 },
  Pennsylvania: { name: 'Pennsylvania', latitude: 41.2033, longitude: -77.1945 },
  Ohio: { name: 'Ohio', latitude: 40.3896, longitude: -82.9649 },
  Georgia: { name: 'Georgia', latitude: 32.9866, longitude: -83.6487 },
  'North Carolina': { name: 'North Carolina', latitude: 35.6301, longitude: -79.8064 },
  Michigan: { name: 'Michigan', latitude: 45.6945, longitude: -84.6760 },
  // Canadian Provinces
  Ontario: { name: 'Ontario', latitude: 54.0, longitude: -95.0 },
  Quebec: { name: 'Quebec', latitude: 53.0, longitude: -68.0 },
  'British Columbia': { name: 'British Columbia', latitude: 54.7254, longitude: -127.6476 },
  Alberta: { name: 'Alberta', latitude: 54.8019, longitude: -114.5082 },
  Manitoba: { name: 'Manitoba', latitude: 56.1304, longitude: -98.2671 },
  // Australian States
  'New South Wales': { name: 'New South Wales', latitude: -33.5149, longitude: 143.2093 },
  Victoria: { name: 'Victoria', latitude: -37.4713, longitude: 144.7852 },
  Queensland: { name: 'Queensland', latitude: -23.6345, longitude: 133.8871 },
  'South Australia': { name: 'South Australia', latitude: -30.0, longitude: 135.0 },
  'Western Australia': { name: 'Western Australia', latitude: -27.0, longitude: 121.0 },
};

const GENERATED_LOCATION_COORDINATES: Record<string, LocationCoordinate> = {
  ...(generatedCountryCoordinates as Record<string, LocationCoordinate>),
  ...(generatedStateCoordinates as Record<string, LocationCoordinate>),
};

const LOCATION_COORDINATES: Record<string, LocationCoordinate> = {
  ...GENERATED_LOCATION_COORDINATES,
  ...MANUAL_LOCATION_COORDINATES,
};

const geocodingCache = new Map<string, LocationCoordinate | null>();
const weatherCache = new Map<string, { data: LiveWeatherResult; expiresAt: number }>();
const weatherInFlight = new Map<string, Promise<LiveWeatherResult>>();
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

const weatherCodeToCondition = (code: number): string => {
  if (code === 0) return 'Clear';
  if ([1, 2, 3].includes(code)) return 'Cloud Cover';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Live Weather';
};

export const getLocationCoordinate = (id?: string | null, fallbackId?: string | null): LocationCoordinate | null => {
  if (id && LOCATION_COORDINATES[id]) return LOCATION_COORDINATES[id];
  if (fallbackId && LOCATION_COORDINATES[fallbackId]) return LOCATION_COORDINATES[fallbackId];
  return null;
};

export const hasLocationCoordinate = (id: string): boolean => Boolean(LOCATION_COORDINATES[id]);

const getWeatherCacheKey = (location: LocationCoordinate) => {
  return `${location.latitude.toFixed(4)},${location.longitude.toFixed(4)}`;
};

export const resolveLocationCoordinate = async (
  id: string,
  context?: { state?: string | null; countryId?: string | null }
): Promise<LocationCoordinate | null> => {
  const staticLocation = getLocationCoordinate(id);
  const countryLocation = context?.countryId ? getLocationCoordinate(context.countryId) : null;
  const countryName = countryLocation?.name || context?.countryId || undefined;
  const queryVariants = [
    id,
    context?.state ? `${id}, ${context.state}` : undefined,
    countryName ? `${id}, ${countryName}` : undefined,
    context?.state && countryName ? `${id}, ${context.state}, ${countryName}` : undefined,
  ].filter(Boolean) as string[];

  for (const query of queryVariants) {
    const staticVariant = getLocationCoordinate(query);
    if (staticVariant) return staticVariant;

    const cacheKey = `${query}|${countryName || ''}`;
    if (geocodingCache.has(cacheKey)) return geocodingCache.get(cacheKey) || null;

    const params = new URLSearchParams({
      name: query,
      count: '1',
      language: 'en',
      format: 'json',
    });

    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
      if (!response.ok) {
        geocodingCache.set(cacheKey, null);
        continue;
      }

      const payload = await response.json();
      const result = payload.results?.[0];
      if (!result) {
        geocodingCache.set(cacheKey, null);
        continue;
      }

      const location = {
        name: result.name,
        latitude: Number(result.latitude),
        longitude: Number(result.longitude),
      };
      geocodingCache.set(cacheKey, location);
      return location;
    } catch {
      geocodingCache.set(cacheKey, null);
    }
  }

  return staticLocation;
};

const computeLiveHeatRisk = (humidity: number, apparentTemperature: number, airQuality?: AirQualityData): LiveHeatRisk => {
  const tempScore = Math.max(0, Math.min(1, (apparentTemperature - 24) / 18));
  const humidityScore = Math.max(0, Math.min(1, (humidity - 35) / 55));
  const aqiScore = airQuality ? Math.max(0, Math.min(1, airQuality.usAqi / 180)) : 0;
  const score = Math.round(((tempScore * 0.62) + (humidityScore * 0.23) + (aqiScore * 0.15)) * 10);
  const label = score >= 8 ? 'Severe' : score >= 6 ? 'High' : score >= 4 ? 'Moderate' : 'Low';

  return {
    score: Math.max(0, Math.min(10, score)),
    label,
    apparentTemperature,
    source: airQuality ? 'Open-Meteo weather + CAMS air quality' : 'Open-Meteo weather',
  };
};

export const fetchLiveWeather = async (location: LocationCoordinate): Promise<LiveWeatherResult> => {
  const apiParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    locationName: location.name,
  });

  try {
    const apiResponse = await fetch(`/api/live-data?${apiParams.toString()}`);
    if (apiResponse.ok) {
      const payload = await apiResponse.json();
      if (payload?.weather) {
        return payload.weather as LiveWeatherResult;
      }
    }
  } catch {
    // Fall back to direct Open-Meteo access below.
  }

  const weatherParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code',
    timezone: 'auto',
  });
  const airQualityParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'us_aqi,pm2_5,pm10,uv_index',
    timezone: 'auto',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams.toString()}`);
  if (!response.ok) {
    throw new Error(`Open-Meteo request failed: ${response.status}`);
  }

  const payload = await response.json();
  const current = payload.current;
  if (!current) {
    throw new Error('Open-Meteo response did not include current weather');
  }

  const temperature = Number(current.temperature_2m);
  const humidity = Math.round(Number(current.relative_humidity_2m));
  const windSpeed = Math.round(Number(current.wind_speed_10m));
  const feelsLike = Math.round(Number(current.apparent_temperature));
  const weatherCode = Number(current.weather_code);
  let airQuality: AirQualityData | undefined;

  try {
    const aqResponse = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${airQualityParams.toString()}`);
    if (aqResponse.ok) {
      const aqPayload = await aqResponse.json();
      const aqCurrent = aqPayload.current;
      if (aqCurrent) {
        airQuality = {
          usAqi: Math.round(Number(aqCurrent.us_aqi)),
          pm25: Number(Number(aqCurrent.pm2_5).toFixed(1)),
          pm10: Number(Number(aqCurrent.pm10).toFixed(1)),
          uvIndex: Number(Number(aqCurrent.uv_index).toFixed(1)),
          observedAt: aqCurrent.time,
        };
      }
    }
  } catch {
    airQuality = undefined;
  }

  return {
    temperature,
    source: airQuality ? 'Open-Meteo live weather + air quality' : 'Open-Meteo live weather',
    observedAt: current.time,
    airQuality,
    heatRisk: computeLiveHeatRisk(humidity, feelsLike, airQuality),
    weather: {
      condition: weatherCodeToCondition(weatherCode),
      humidity,
      windSpeed,
      feelsLike,
    },
  };
};

export const fetchLiveWeatherCached = async (location: LocationCoordinate): Promise<LiveWeatherResult> => {
  const key = getWeatherCacheKey(location);
  const cached = weatherCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const pending = weatherInFlight.get(key);
  if (pending) return pending;

  const request = fetchLiveWeather(location)
    .then((data) => {
      weatherCache.set(key, { data, expiresAt: Date.now() + WEATHER_CACHE_TTL_MS });
      weatherInFlight.delete(key);
      return data;
    })
    .catch((error) => {
      weatherInFlight.delete(key);
      throw error;
    });

  weatherInFlight.set(key, request);
  return request;
};

// Fetch live weather by location name (state/region name)
export const fetchLiveWeatherByName = async (
  name: string,
  context?: { state?: string | null; countryId?: string | null }
): Promise<LiveWeatherResult | null> => {
  const coord = await resolveLocationCoordinate(name, context) || getLocationCoordinate(name);
  if (!coord) return null;
  try {
    return await fetchLiveWeatherCached(coord);
  } catch {
    return null;
  }
};
