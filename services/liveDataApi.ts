import type { LiveWeatherResult, LocationCoordinate } from './liveWeather';
import { normalizeCountryId } from './data';
import type { MitigationFactors } from '../types';

export interface LiveDataRecord {
  id: string;
  name: string;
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

interface PersistedPayload {
  version: number;
  records: Record<string, LiveDataRecord>;
}

const STORAGE_KEY = 'thermacity-live-data-v1';
const DEFAULT_TTL_MS = 5 * 60 * 1000;
const STORAGE_VERSION = 1;

const buildRiskScore = (weather: LiveWeatherResult | null, modeledData: LiveDataRecord['modeledData']): number => {
  if (!weather || !modeledData) return 0;
  const tempScore = Math.min(100, Math.max(0, weather.temperature + modeledData.uhiDelta));
  const humidityScore = Math.min(100, weather.weather.humidity + (weather.heatRisk.score * 4));
  return Math.min(100, Math.round((tempScore * 0.5) + (humidityScore * 0.3) + (weather.heatRisk.score * 10 * 0.2)));
};

const readStorage = (): PersistedPayload | null => {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PersistedPayload;
  } catch {
    return null;
  }
};

const writeStorage = (records: Record<string, LiveDataRecord>) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, records }));
};

const isFresh = (record: LiveDataRecord | undefined) => {
  if (!record) return false;
  const age = Date.now() - new Date(record.lastUpdated).getTime();
  return age < DEFAULT_TTL_MS;
};

export const fetchLiveDataRecord = async (
  locationId: string,
  context?: { state?: string | null; countryId?: string | null },
  mitigation: MitigationFactors = { treeCover: 15, coolRoofs: 10 },
  forceRefresh = false
): Promise<LiveDataRecord> => {
  const canonicalCountryId = normalizeCountryId(context?.countryId || locationId);
  const key = `${canonicalCountryId}|${context?.state || ''}|${JSON.stringify(mitigation)}`;
  const persisted = readStorage();
  const cached = persisted?.records[key];

  if (!forceRefresh && cached && isFresh(cached)) {
    return cached;
  }

  const params = new URLSearchParams({
    locationId,
    countryId: context?.countryId || '',
    state: context?.state || '',
    treeCover: String(mitigation.treeCover),
    coolRoofs: String(mitigation.coolRoofs),
  });

  const response = await fetch(`/api/live-data?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Live-data API request failed');
  }

  const payload = await response.json() as LiveDataRecord;
  const record: LiveDataRecord = {
    ...payload,
    id: key,
    mitigation,
  };

  const nextRecords = { ...(persisted?.records || {}), [key]: record };
  writeStorage(nextRecords);
  return record;
};

export const clearLiveDataCache = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
};

export const getLiveDataRefreshIntervalMs = () => DEFAULT_TTL_MS;
