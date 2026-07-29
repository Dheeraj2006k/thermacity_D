import { fetchLiveWeatherCached, resolveLocationCoordinate, type LiveWeatherResult, type LocationCoordinate } from './liveWeather';
import { getCountryData, getStateData, normalizeCountryId } from './data';
import type { MitigationFactors } from '../types';

export interface LiveDashboardSnapshot {
  location: LocationCoordinate | null;
  weather: LiveWeatherResult | null;
  modeledData: {
    id: string;
    name: string;
    temp: number;
    uhiDelta: number;
    weather: {
      condition: string;
      humidity: number;
      windSpeed: number;
      feelsLike: number;
    };
  } | null;
  mitigation: MitigationFactors;
  status: 'loading' | 'ready' | 'fallback';
  lastUpdated: string;
  dataSources: string[];
  riskScore: number;
}

const LIVE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const liveSnapshotCache = new Map<string, { data: LiveDashboardSnapshot; expiresAt: number }>();
const inFlightSnapshots = new Map<string, Promise<LiveDashboardSnapshot>>();

const buildRiskScore = (weather: LiveWeatherResult | null, modeledData: LiveDashboardSnapshot['modeledData']): number => {
  if (!weather || !modeledData) return 0;
  const tempScore = Math.min(100, Math.max(0, weather.temperature + modeledData.uhiDelta));
  const humidityScore = Math.min(100, weather.weather.humidity + (weather.heatRisk.score * 4));
  const combined = Math.round((tempScore * 0.5) + (humidityScore * 0.3) + (weather.heatRisk.score * 10 * 0.2));
  return Math.min(100, combined);
};

export const getLiveDashboardSnapshot = async (
  locationId: string,
  context?: { state?: string | null; countryId?: string | null },
  mitigation: MitigationFactors = { treeCover: 15, coolRoofs: 10 },
  forceRefresh = false
): Promise<LiveDashboardSnapshot> => {
  const canonicalCountryId = normalizeCountryId(context?.countryId || locationId);
  const cacheKey = `${canonicalCountryId}|${context?.state || ''}|${JSON.stringify(mitigation)}`;
  const cached = liveSnapshotCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const pending = inFlightSnapshots.get(cacheKey);
  if (pending) return pending;

  const request = (async () => {
    let location: LocationCoordinate | null = null;
    let weather: LiveWeatherResult | null = null;
    let modeledData: LiveDashboardSnapshot['modeledData'] | null = null;
    let status: LiveDashboardSnapshot['status'] = 'fallback';
    let dataSources: string[] = ['modeled fallback'];

    try {
      location = await resolveLocationCoordinate(locationId, context);
      if (location) {
        weather = await fetchLiveWeatherCached(location);
        dataSources = weather.airQuality ? ['Open-Meteo weather + CAMS air quality'] : ['Open-Meteo weather'];
        status = 'ready';
      }
    } catch {
      status = 'fallback';
    }

    const activeId = context?.state || canonicalCountryId || locationId;
    const modeled = context?.state
      ? getStateData(context.state, canonicalCountryId)
      : getCountryData(canonicalCountryId, locationId);

    modeledData = {
      id: modeled.id,
      name: modeled.name,
      temp: modeled.temp,
      uhiDelta: modeled.uhiDelta,
      weather: modeled.weather,
    };

    const snapshot: LiveDashboardSnapshot = {
      location,
      weather,
      modeledData,
      mitigation,
      status: weather ? 'ready' : 'fallback',
      lastUpdated: new Date().toISOString(),
      dataSources,
      riskScore: buildRiskScore(weather, modeledData),
    };

    liveSnapshotCache.set(cacheKey, { data: snapshot, expiresAt: Date.now() + LIVE_REFRESH_INTERVAL_MS });
    inFlightSnapshots.delete(cacheKey);
    return snapshot;
  })();

  inFlightSnapshots.set(cacheKey, request);
  return request;
};

export const getLiveRefreshIntervalMs = () => LIVE_REFRESH_INTERVAL_MS;
