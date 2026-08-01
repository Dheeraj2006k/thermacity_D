import generatedCountryCoordinates from '../data/country-coordinates.json' with { type: 'json' };
import generatedStateCoordinates from '../data/state-coordinates.json' with { type: 'json' };

const STATIC_LOCATION_OVERRIDES = {
  IND: { name: 'India', latitude: 22.9734, longitude: 78.6569 },
  India: { name: 'India', latitude: 22.9734, longitude: 78.6569 },
  USA: { name: 'United States', latitude: 39.8283, longitude: -98.5795 },
  'United States': { name: 'United States', latitude: 39.8283, longitude: -98.5795 },
  CHN: { name: 'China', latitude: 35.8617, longitude: 104.1954 },
  China: { name: 'China', latitude: 35.8617, longitude: 104.1954 },
  BRA: { name: 'Brazil', latitude: -14.2350, longitude: -51.9253 },
  Brazil: { name: 'Brazil', latitude: -14.2350, longitude: -51.9253 },
  EGY: { name: 'Egypt', latitude: 26.8206, longitude: 30.8025 },
  Egypt: { name: 'Egypt', latitude: 26.8206, longitude: 30.8025 },
  CAN: { name: 'Canada', latitude: 56.1304, longitude: -106.3468 },
  Canada: { name: 'Canada', latitude: 56.1304, longitude: -106.3468 },
  GBR: { name: 'United Kingdom', latitude: 54.5260, longitude: -3.2191 },
  'United Kingdom': { name: 'United Kingdom', latitude: 54.5260, longitude: -3.2191 },
  AUS: { name: 'Australia', latitude: -27.0000, longitude: 133.7751 },
  Australia: { name: 'Australia', latitude: -27.0000, longitude: 133.7751 },
  'Andhra Pradesh': { name: 'Andhra Pradesh', latitude: 15.9129, longitude: 79.7400 },
  Kerala: { name: 'Kerala', latitude: 10.8505, longitude: 76.2711 },
  Meghalaya: { name: 'Meghalaya', latitude: 25.4670, longitude: 91.3662 },
  Rajasthan: { name: 'Rajasthan', latitude: 27.0238, longitude: 74.2179 },
  Delhi: { name: 'Delhi', latitude: 28.6139, longitude: 77.2090 },
  Telangana: { name: 'Telangana', latitude: 17.8496, longitude: 79.1152 },
  Maharashtra: { name: 'Maharashtra', latitude: 19.7515, longitude: 75.7139 },
  'Uttar Pradesh': { name: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462 },
  'Tamil Nadu': { name: 'Tamil Nadu', latitude: 11.1271, longitude: 78.6569 },
  'West Bengal': { name: 'West Bengal', latitude: 23.6850, longitude: 87.3373 },
  Karnataka: { name: 'Karnataka', latitude: 15.3173, longitude: 75.7139 },
  Gujarat: { name: 'Gujarat', latitude: 22.2587, longitude: 71.1924 },
  'Madhya Pradesh': { name: 'Madhya Pradesh', latitude: 22.9068, longitude: 78.1864 },
  Bihar: { name: 'Bihar', latitude: 25.5941, longitude: 85.1376 },
  Assam: { name: 'Assam', latitude: 26.2006, longitude: 92.9376 },
  Punjab: { name: 'Punjab', latitude: 31.1471, longitude: 75.3412 },
  Haryana: { name: 'Haryana', latitude: 29.0588, longitude: 77.0745 },
  Goa: { name: 'Goa', latitude: 15.2993, longitude: 73.8243 },
  'Himachal Pradesh': { name: 'Himachal Pradesh', latitude: 31.7433, longitude: 77.1205 },
  'Jammu & Kashmir': { name: 'Jammu & Kashmir', latitude: 33.7782, longitude: 76.5769 },
  California: { name: 'California', latitude: 36.7783, longitude: -119.4179 },
  Texas: { name: 'Texas', latitude: 31.9686, longitude: -99.9018 },
  'New York': { name: 'New York', latitude: 43.2994, longitude: -74.2179 },
  Florida: { name: 'Florida', latitude: 27.6648, longitude: -81.5158 },
  Illinois: { name: 'Illinois', latitude: 40.3495, longitude: -88.9861 },
  Pennsylvania: { name: 'Pennsylvania', latitude: 40.5908, longitude: -77.2098 },
  Ohio: { name: 'Ohio', latitude: 40.3888, longitude: -82.7649 },
  Georgia: { name: 'Georgia', latitude: 32.1656, longitude: -82.9001 },
  'North Carolina': { name: 'North Carolina', latitude: 35.7596, longitude: -79.0193 },
  Michigan: { name: 'Michigan', latitude: 45.7945, longitude: -87.7449 },
  Ontario: { name: 'Ontario', latitude: 55.8642, longitude: -84.3957 },
  Quebec: { name: 'Quebec', latitude: 52.9399, longitude: -73.5491 },
  'British Columbia': { name: 'British Columbia', latitude: 56.1304, longitude: -120.7401 },
  Alberta: { name: 'Alberta', latitude: 56.1304, longitude: -111.3915 },
  Manitoba: { name: 'Manitoba', latitude: 56.1304, longitude: -98.8679 },
  'New South Wales': { name: 'New South Wales', latitude: -33.8688, longitude: 151.2093 },
  Victoria: { name: 'Victoria', latitude: -37.8136, longitude: 144.9631 },
  Queensland: { name: 'Queensland', latitude: -27.4698, longitude: 153.0251 },
  'South Australia': { name: 'South Australia', latitude: -34.9286, longitude: 138.6010 },
  'Western Australia': { name: 'Western Australia', latitude: -25.2744, longitude: 133.7751 },
};

const GENERATED_STATIC_LOCATIONS = {
  ...generatedCountryCoordinates,
  ...generatedStateCoordinates,
};

const STATIC_LOCATIONS = {
  ...GENERATED_STATIC_LOCATIONS,
  ...STATIC_LOCATION_OVERRIDES,
};

const MODELED_BASE = {
  IND: { temp: 34.7, uhiDelta: 5.8, humidity: 64, windSpeed: 12, feelsLike: 37.2, condition: 'Modeled Climate Estimate' },
  USA: { temp: 27.4, uhiDelta: 4.2, humidity: 41, windSpeed: 14, feelsLike: 29.6, condition: 'Modeled Climate Estimate' },
  CAN: { temp: 18.2, uhiDelta: 2.4, humidity: 52, windSpeed: 11, feelsLike: 19.8, condition: 'Modeled Climate Estimate' },
  Canada: { temp: 18.2, uhiDelta: 2.4, humidity: 52, windSpeed: 11, feelsLike: 19.8, condition: 'Modeled Climate Estimate' },
  CHN: { temp: 30.3, uhiDelta: 4.8, humidity: 53, windSpeed: 11, feelsLike: 32.1, condition: 'Modeled Climate Estimate' },
  BRA: { temp: 31.5, uhiDelta: 6.3, humidity: 68, windSpeed: 13, feelsLike: 34.2, condition: 'Modeled Climate Estimate' },
  EGY: { temp: 38.9, uhiDelta: 6.9, humidity: 26, windSpeed: 10, feelsLike: 41.8, condition: 'Modeled Climate Estimate' },
  GBR: { temp: 15.6, uhiDelta: 1.8, humidity: 68, windSpeed: 9, feelsLike: 16.4, condition: 'Modeled Climate Estimate' },
  'United Kingdom': { temp: 15.6, uhiDelta: 1.8, humidity: 68, windSpeed: 9, feelsLike: 16.4, condition: 'Modeled Climate Estimate' },
  AUS: { temp: 28.4, uhiDelta: 4.6, humidity: 45, windSpeed: 12, feelsLike: 30.2, condition: 'Modeled Climate Estimate' },
  Australia: { temp: 28.4, uhiDelta: 4.6, humidity: 45, windSpeed: 12, feelsLike: 30.2, condition: 'Modeled Climate Estimate' },
  'Andhra Pradesh': { temp: 36.6, uhiDelta: 6.1, humidity: 58, windSpeed: 13, feelsLike: 38.7, condition: 'Modeled State Estimate' },
  Kerala: { temp: 32.2, uhiDelta: 5.4, humidity: 72, windSpeed: 9, feelsLike: 34.8, condition: 'Modeled State Estimate' },
  Meghalaya: { temp: 26.4, uhiDelta: 3.8, humidity: 81, windSpeed: 7, feelsLike: 27.9, condition: 'Modeled State Estimate' },
  Rajasthan: { temp: 40.8, uhiDelta: 7.2, humidity: 21, windSpeed: 15, feelsLike: 43.8, condition: 'Modeled State Estimate' },
  Delhi: { temp: 41.3, uhiDelta: 7.6, humidity: 34, windSpeed: 12, feelsLike: 44.6, condition: 'Modeled State Estimate' },
  Telangana: { temp: 35.2, uhiDelta: 5.7, humidity: 46, windSpeed: 11, feelsLike: 37.5, condition: 'Modeled State Estimate' },
  Maharashtra: { temp: 35.0, uhiDelta: 5.5, humidity: 55, windSpeed: 12, feelsLike: 37.2, condition: 'Modeled State Estimate' },
  'Uttar Pradesh': { temp: 38.5, uhiDelta: 6.8, humidity: 42, windSpeed: 11, feelsLike: 41.0, condition: 'Modeled State Estimate' },
  'Tamil Nadu': { temp: 34.8, uhiDelta: 5.6, humidity: 68, windSpeed: 10, feelsLike: 37.2, condition: 'Modeled State Estimate' },
  'West Bengal': { temp: 35.2, uhiDelta: 5.7, humidity: 72, windSpeed: 9, feelsLike: 37.8, condition: 'Modeled State Estimate' },
  Karnataka: { temp: 33.5, uhiDelta: 5.4, humidity: 60, windSpeed: 11, feelsLike: 35.8, condition: 'Modeled State Estimate' },
  Gujarat: { temp: 38.2, uhiDelta: 6.5, humidity: 35, windSpeed: 14, feelsLike: 40.5, condition: 'Modeled State Estimate' },
  'Madhya Pradesh': { temp: 38.0, uhiDelta: 6.4, humidity: 38, windSpeed: 12, feelsLike: 40.2, condition: 'Modeled State Estimate' },
  Bihar: { temp: 37.5, uhiDelta: 6.2, humidity: 58, windSpeed: 10, feelsLike: 39.8, condition: 'Modeled State Estimate' },
  Assam: { temp: 33.0, uhiDelta: 5.2, humidity: 75, windSpeed: 8, feelsLike: 35.2, condition: 'Modeled State Estimate' },
  Punjab: { temp: 38.8, uhiDelta: 6.6, humidity: 40, windSpeed: 13, feelsLike: 41.2, condition: 'Modeled State Estimate' },
  Haryana: { temp: 40.2, uhiDelta: 6.9, humidity: 38, windSpeed: 12, feelsLike: 42.5, condition: 'Modeled State Estimate' },
  Goa: { temp: 32.5, uhiDelta: 5.3, humidity: 78, windSpeed: 7, feelsLike: 34.8, condition: 'Modeled State Estimate' },
  'Himachal Pradesh': { temp: 28.5, uhiDelta: 4.2, humidity: 55, windSpeed: 9, feelsLike: 29.8, condition: 'Modeled State Estimate' },
  'Jammu & Kashmir': { temp: 26.8, uhiDelta: 3.8, humidity: 48, windSpeed: 8, feelsLike: 28.0, condition: 'Modeled State Estimate' },
  California: { temp: 28.5, uhiDelta: 4.2, humidity: 38, windSpeed: 12, feelsLike: 30.2, condition: 'Modeled State Estimate' },
  Texas: { temp: 31.2, uhiDelta: 4.8, humidity: 45, windSpeed: 13, feelsLike: 33.5, condition: 'Modeled State Estimate' },
};

const weatherCodeToCondition = (code) => {
  if (code === 0) return 'Clear';
  if ([1, 2, 3].includes(code)) return 'Cloud Cover';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Live Weather';
};

const computeHeatRisk = (humidity, apparentTemperature, airQuality) => {
  const tempScore = Math.max(0, Math.min(1, apparentTemperature / 40));
  const humidityScore = Math.max(0, Math.min(1, (humidity - 20) / 80));
  const aqiScore = airQuality ? Math.max(0, Math.min(1, airQuality.usAqi / 180)) : 0;
  const score = Math.round(((tempScore * 0.55) + (humidityScore * 0.30) + (aqiScore * 0.15)) * 10);
  const label = score >= 8 ? 'Severe' : score >= 6 ? 'High' : score >= 4 ? 'Moderate' : 'Low';
  return {
    score: Math.max(0, Math.min(10, score)),
    label,
    apparentTemperature,
    source: airQuality ? 'Open-Meteo weather + CAMS air quality' : 'Open-Meteo weather',
  };
};

const resolveLocationCoordinate = async (id, context) => {
  const locationId = id || context?.countryId || 'IND';
  const staticLocation = STATIC_LOCATIONS[locationId] || STATIC_LOCATIONS[context?.state] || STATIC_LOCATIONS[context?.countryId];
  const countryLocation = context?.countryId ? STATIC_LOCATIONS[context.countryId] : null;
  const countryName = countryLocation?.name || context?.countryId || undefined;
  const queryVariants = [
    locationId,
    context?.state ? `${locationId}, ${context.state}` : undefined,
    countryName ? `${locationId}, ${countryName}` : undefined,
    context?.state && countryName ? `${locationId}, ${context.state}, ${countryName}` : undefined,
  ].filter(Boolean);

  for (const query of queryVariants) {
    const staticVariant = STATIC_LOCATIONS[query];
    if (staticVariant) return staticVariant;

    const params = new URLSearchParams({ name: query, count: '1', language: 'en', format: 'json' });
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
      if (!response.ok) continue;
      const payload = await response.json();
      const result = payload.results?.[0];
      if (result) {
        return { name: result.name, latitude: Number(result.latitude), longitude: Number(result.longitude) };
      }
    } catch {
      // Fall back to static coordinates below.
    }
  }

  return staticLocation || null;
};

const getModeledData = (locationId, context) => {
  const candidate = context?.state || locationId || context?.countryId || 'IND';
  const base = MODELED_BASE[candidate] || MODELED_BASE[context?.countryId] || MODELED_BASE.IND;
  return {
    id: candidate,
    name: candidate,
    temp: base.temp,
    uhiDelta: base.uhiDelta,
    weather: {
      condition: base.condition,
      humidity: base.humidity,
      windSpeed: base.windSpeed,
      feelsLike: base.feelsLike,
    },
  };
};

const getLiveWeatherPayload = async (location) => {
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

  const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams.toString()}`);
  if (!weatherResponse.ok) throw new Error('Weather fetch failed');
  const payload = await weatherResponse.json();
  const current = payload.current;
  if (!current) throw new Error('Missing weather current');

  let airQuality;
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
    temperature: Number(current.temperature_2m),
    source: airQuality ? 'Open-Meteo live weather + air quality' : 'Open-Meteo live weather',
    observedAt: current.time,
    airQuality,
    heatRisk: computeHeatRisk(Math.round(Number(current.relative_humidity_2m)), Math.round(Number(current.apparent_temperature)), airQuality),
    weather: {
      condition: weatherCodeToCondition(Number(current.weather_code)),
      humidity: Math.round(Number(current.relative_humidity_2m)),
      windSpeed: Math.round(Number(current.wind_speed_10m)),
      feelsLike: Math.round(Number(current.apparent_temperature)),
    },
  };
};

const parseCoordinate = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const locationId = req.query.locationId || 'IND';
    const countryId = req.query.countryId || undefined;
    const state = req.query.state || undefined;
    const latitude = parseCoordinate(req.query.latitude);
    const longitude = parseCoordinate(req.query.longitude);
    const mitigation = {
      treeCover: Number(req.query.treeCover || 15),
      coolRoofs: Number(req.query.coolRoofs || 10),
    };

    const location = latitude !== null && longitude !== null
      ? { name: req.query.locationName || locationId, latitude, longitude }
      : await resolveLocationCoordinate(locationId, { state, countryId });
    const weather = location ? await getLiveWeatherPayload(location) : null;
    const modeledData = getModeledData(locationId, { state, countryId });
    const riskScore = weather ? Math.min(100, Math.round(weather.heatRisk.score * 10)) : 0;

    const payload = {
      id: `${countryId || locationId}|${state || ''}`,
      name: modeledData.name,
      location,
      weather,
      modeledData,
      mitigation,
      status: weather ? 'ready' : 'fallback',
      lastUpdated: new Date().toISOString(),
      dataSources: weather?.airQuality ? ['Open-Meteo weather + CAMS air quality'] : ['Open-Meteo weather'],
      riskScore,
    };

    res.status(200).json(payload);
  } catch (error) {
    console.error('[live-data-error]', error);
    res.status(500).json({ error: error.message || 'Live data request failed' });
  }
}
