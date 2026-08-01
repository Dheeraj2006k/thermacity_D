import http from 'node:http';
import { URL } from 'node:url';
import generatedCountryCoordinates from './data/country-coordinates.json' with { type: 'json' };
import generatedStateCoordinates from './data/state-coordinates.json' with { type: 'json' };

const DEFAULT_PORT = Number(process.env.PORT || 4000);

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
  'Andhra Pradesh': { name: 'Andhra Pradesh', latitude: 15.9129, longitude: 79.7400 },
  Kerala: { name: 'Kerala', latitude: 10.8505, longitude: 76.2711 },
  Meghalaya: { name: 'Meghalaya', latitude: 25.4670, longitude: 91.3662 },
  Rajasthan: { name: 'Rajasthan', latitude: 27.0238, longitude: 74.2179 },
  Delhi: { name: 'Delhi', latitude: 28.6139, longitude: 77.2090 },
  Telangana: { name: 'Telangana', latitude: 17.8496, longitude: 79.1152 },
  Maharashtra: { name: 'Maharashtra', latitude: 19.7515, longitude: 75.7139 },
  'Tamil Nadu': { name: 'Tamil Nadu', latitude: 11.1271, longitude: 78.6569 },
  Karnataka: { name: 'Karnataka', latitude: 15.3173, longitude: 75.7139 },
  Gujarat: { name: 'Gujarat', latitude: 22.2587, longitude: 71.1924 },
  California: { name: 'California', latitude: 36.7783, longitude: -119.4179 },
  Texas: { name: 'Texas', latitude: 31.9686, longitude: -99.9018 },
  'New York': { name: 'New York', latitude: 43.2994, longitude: -74.2179 },
  Florida: { name: 'Florida', latitude: 27.6648, longitude: -81.5158 },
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
  // Temperature-based score: 0°C = 0, 40°C = 10
  // Handles cold (Canada ~18°C = score 4.5) and hot (India ~35°C = score 8.75)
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

const createServer = (port) => {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, service: 'thermacity-live-data-api' }));
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/live-data') {
      const locationId = url.searchParams.get('locationId') || 'IND';
      const countryId = url.searchParams.get('countryId') || undefined;
      const state = url.searchParams.get('state') || undefined;
      const latitude = parseCoordinate(url.searchParams.get('latitude'));
      const longitude = parseCoordinate(url.searchParams.get('longitude'));
      const mitigation = {
        treeCover: Number(url.searchParams.get('treeCover') || 15),
        coolRoofs: Number(url.searchParams.get('coolRoofs') || 10),
      };

      try {
        const location = latitude !== null && longitude !== null
          ? { name: url.searchParams.get('locationName') || locationId, latitude, longitude }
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

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: error.message || 'Live data request failed' }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.warn(`Port ${port} is busy, trying ${nextPort}`);
      createServer(nextPort);
      return;
    }
    console.error(error);
    process.exit(1);
  });

  server.listen(port, () => {
    console.log(`ThermaCity live-data API listening on http://localhost:${port}`);
  });
};

createServer(DEFAULT_PORT);
