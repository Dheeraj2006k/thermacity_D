import { geoCentroid } from 'd3-geo';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = resolve(repoRoot, 'data');
const countryGeoJsonUrl = 'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson';
const stateGeoJsonUrl = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson';

const isFinitePair = (centroid) => Array.isArray(centroid)
  && centroid.length === 2
  && Number.isFinite(centroid[0])
  && Number.isFinite(centroid[1]);

const buildCoordinate = (name, centroid) => ({
  name,
  latitude: Number(centroid[1]),
  longitude: Number(centroid[0]),
});

const uniqueKeys = (values) => [...new Set(values.filter((value) => typeof value === 'string' && value.trim()))];

const addEntries = (target, keys, coordinate) => {
  for (const key of keys) {
    if (target[key]) {
      const existing = target[key];
      if (existing.latitude !== coordinate.latitude || existing.longitude !== coordinate.longitude) {
        console.warn(`[generate-coordinates] Key collision for "${key}". Keeping the first value.`);
      }
      continue;
    }
    target[key] = coordinate;
  }
};

const fetchGeoJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return response.json();
};

const parseCountryRegistry = async () => {
  const source = await readFile(resolve(repoRoot, 'services/geography.ts'), 'utf8');
  const entries = [];
  const blockMatch = source.match(/export const COUNTRIES: SearchResult\[\] = \[(.*?)\n\];\n\nexport const GlobalSearchIndex/s);
  if (!blockMatch) return entries;

  const block = blockMatch[1];
  const pattern = /\{\s*id:\s*'([^']+)'\s*,\s*name:\s*'([^']+)'/g;
  let match;
  while ((match = pattern.exec(block)) !== null) {
    entries.push({ id: match[1], name: match[2] });
  }
  return entries;
};

const buildCountryCoordinates = (features) => {
  const coordinates = {};
  let generatedCount = 0;
  let skippedCount = 0;

  for (const feature of features) {
    const centroid = geoCentroid(feature);
    if (!isFinitePair(centroid)) {
      const label = feature?.properties?.name || feature?.id || 'unknown country';
      console.warn(`[generate-coordinates] Skipping invalid country centroid for ${label}`);
      skippedCount += 1;
      continue;
    }

    const properties = feature?.properties || {};
    const coordinate = buildCoordinate(properties.name || feature.id || 'Unknown', centroid);
    const keys = uniqueKeys([
      properties.ISO_A3,
      properties.iso_a3,
      properties.ADM0_A3,
      properties.adm0_a3,
      properties.SOV_A3,
      properties.sov_a3,
      properties.name,
      feature.id,
    ]);

    if (!keys.length) {
      console.warn('[generate-coordinates] Country feature without usable keys skipped.');
      skippedCount += 1;
      continue;
    }

    addEntries(coordinates, keys, coordinate);
    generatedCount += 1;
  }

  return { coordinates, generatedCount, skippedCount };
};

const buildStateCoordinates = (features) => {
  const coordinates = {};
  let generatedCount = 0;
  let skippedCount = 0;

  for (const feature of features) {
    const centroid = geoCentroid(feature);
    if (!isFinitePair(centroid)) {
      const label = feature?.properties?.name || feature?.properties?.name_en || feature?.id || 'unknown state';
      console.warn(`[generate-coordinates] Skipping invalid state centroid for ${label}`);
      skippedCount += 1;
      continue;
    }

    const properties = feature?.properties || {};
    const stateName = properties.name || properties.name_en;
    if (!stateName) {
      console.warn('[generate-coordinates] State feature without name/name_en skipped.');
      skippedCount += 1;
      continue;
    }

    const coordinate = buildCoordinate(stateName, centroid);
    const keys = uniqueKeys([
      properties.name,
      properties.name_en,
      properties.name && properties.admin ? `${properties.name}, ${properties.admin}` : undefined,
      properties.name && properties.adm0_name ? `${properties.name}, ${properties.adm0_name}` : undefined,
      properties.name && properties.adm0_a3 ? `${properties.name}, ${properties.adm0_a3}` : undefined,
      properties.name && properties.iso_a3 ? `${properties.name}, ${properties.iso_a3}` : undefined,
      properties.name && properties.country ? `${properties.name}, ${properties.country}` : undefined,
    ]);

    addEntries(coordinates, keys, coordinate);
    generatedCount += 1;
  }

  return { coordinates, generatedCount, skippedCount };
};

const main = async () => {
  await mkdir(dataDir, { recursive: true });

  const [countriesGeoJson, statesGeoJson, countryRegistry] = await Promise.all([
    fetchGeoJson(countryGeoJsonUrl),
    fetchGeoJson(stateGeoJsonUrl),
    parseCountryRegistry(),
  ]);

  const countryFeatures = countriesGeoJson.features || [];
  const stateFeatures = statesGeoJson.features || [];

  const countryResult = buildCountryCoordinates(countryFeatures);
  const stateResult = buildStateCoordinates(stateFeatures);

  const countryOutput = `${JSON.stringify(countryResult.coordinates, null, 2)}\n`;
  const stateOutput = `${JSON.stringify(stateResult.coordinates, null, 2)}\n`;

  await Promise.all([
    writeFile(resolve(dataDir, 'country-coordinates.json'), countryOutput, 'utf8'),
    writeFile(resolve(dataDir, 'state-coordinates.json'), stateOutput, 'utf8'),
  ]);

  const missingCountries = countryRegistry
    .filter((entry) => !countryResult.coordinates[entry.id] && !countryResult.coordinates[entry.name])
    .map((entry) => `${entry.id} (${entry.name})`);

  if (missingCountries.length) {
    console.warn('[generate-coordinates] COUNTRIES missing from generated country coordinates:');
    for (const missing of missingCountries) {
      console.warn(`  - ${missing}`);
    }
  }

  console.log(`Generated ${countryResult.generatedCount} country coordinates, ${stateResult.generatedCount} state coordinates, skipped ${countryResult.skippedCount + stateResult.skippedCount} invalid features.`);
};

main().catch((error) => {
  console.error('[generate-coordinates] Failed:', error);
  process.exitCode = 1;
});