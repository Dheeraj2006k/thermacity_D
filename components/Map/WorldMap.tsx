
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  Activity
} from 'lucide-react';
import { getCountryData, getStateData, getDistrictDataForState, getStatesForCountry, normalizeCountryId } from '../../services/data';
import { fetchLiveWeatherCached, resolveLocationCoordinate, LiveWeatherResult, fetchLiveWeatherByName } from '../../services/liveWeather';
import { MitigationFactors } from '../../types';
import { SearchResult } from '../../types';
import { COUNTRIES } from '../../services/geography';

interface WorldMapProps {
  onCountrySelect: (id: string | null) => void;
  onStateSelect: (id: string | null) => void;
  onDistrictSelect: (id: string | null) => void;
  onHover?: (data: any, pos: [number, number] | null) => void;
  selectedCountryId: string | null;
  selectedStateId: string | null;
  selectedDistrictId: string | null;
  mitigation: MitigationFactors;
  is3DMode?: boolean;
  mode?: 'physical' | 'political' | 'global';
  onCountryRegistryLoad?: (countries: SearchResult[]) => void;
  liveSnapshot?: any;
}

const WorldMap: React.FC<WorldMapProps> = ({ 
  onCountrySelect, 
  onStateSelect, 
  onDistrictSelect,
  onHover,
  selectedCountryId, 
  selectedStateId, 
  selectedDistrictId,
  mitigation,
  onCountryRegistryLoad,
  liveSnapshot
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const zoomRef = useRef<any>(null);
  const liveWeatherCacheRef = useRef<Map<string, { data: LiveWeatherResult; timestamp: number }>>(new Map());
  
  const [worldData, setWorldData] = useState<any>(null);
  const [provincesData, setProvincesData] = useState<any>(null);
  const [districtsData, setDistrictsData] = useState<any>(null);
  const [liveClimateById, setLiveClimateById] = useState<Record<string, LiveWeatherResult>>({});
  const [isGeoLoading, setIsGeoLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch LIVE weather data for a specific country based on its center coordinates
  const fetchLiveWeatherForCountry = async (countryId: string, countryName: string) => {
    const cacheKey = countryId || countryName;
    const cached = liveWeatherCacheRef.current.get(cacheKey);
    const now = Date.now();
    if (cached && (now - cached.timestamp) < 5 * 60 * 1000) {
      return cached.data;
    }

    try {
      const location = await resolveLocationCoordinate(countryName || countryId, { countryId: cacheKey });
      if (!location) return undefined;

      const liveData = await fetchLiveWeatherCached(location);
      if (liveData) {
        liveWeatherCacheRef.current.set(cacheKey, { data: liveData, timestamp: now });
        logMapDiagnostic('country-live-resolved', { cacheKey, temperature: liveData.temperature, source: liveData.source });
        return liveData;
      }
    } catch (err) {
      logMapDiagnostic('country-live-error', { cacheKey, message: err instanceof Error ? err.message : String(err) });
    }
    return undefined;
  };

  /**
   * CALIBRATED THERMAL COLOR PALETTE
   * Maps to real-world temperature ranges:
   * 0-2: Extreme cold (below -10°C, Arctic)
   * 2-4: Very cold (0-10°C, Canada, UK)
   * 4-6: Cool to moderate (10-20°C, temperate zones)
   * 6-7: Warm (20-25°C, mild UHI)
   * 7-8: Hot (25-30°C, USA/Brazil level)
   * 8-9: Very hot (30-35°C, India state level)
   * 9-10: Extreme heat (35°C+, severe UHI)
   */
  const thermalColors = [
    "#0c1e4d",
    "#1e3a8a",
    "#3b82f6",
    "#60a5fa",
    "#93c5fd",
    "#bfdbfe",
    "#dbeafe",
    "#fef3c7",
    "#fde68a",
    "#fbbf24",
    "#f59e0b",
    "#f97316",
    "#dc2626",
    "#7f1d1d"
  ];

  const temperatureScale = d3.scaleQuantize<string>()
    .domain([-10, 50])
    .range(thermalColors);

  const applyMitigation = (uhi: number) => {
    const reduction = (mitigation.treeCover / 55) + (mitigation.coolRoofs / 110);
    return Math.max(0.1, uhi - reduction);
  };

  const getTemperatureValue = (liveClimate?: LiveWeatherResult | null, fallbackTemp?: number) => {
    const directTemperature = Number(liveClimate?.temperature);
    if (Number.isFinite(directTemperature)) return directTemperature;

    const apparentTemperature = Number(liveClimate?.heatRisk?.apparentTemperature);
    if (Number.isFinite(apparentTemperature)) return apparentTemperature;

    const feelsLikeTemperature = Number(liveClimate?.weather?.feelsLike);
    if (Number.isFinite(feelsLikeTemperature)) return feelsLikeTemperature;

    if (Number.isFinite(fallbackTemp)) return fallbackTemp;
    return undefined;
  };

  const getFeatureFillColor = (liveClimate?: LiveWeatherResult | null, fallbackTemp?: number) => {
    const temperatureValue = getTemperatureValue(liveClimate, fallbackTemp);
    if (typeof temperatureValue === 'number' && Number.isFinite(temperatureValue)) {
      return temperatureScale(temperatureValue);
    }
    return temperatureScale(0);
  };

  const logMapDiagnostic = (event: string, detail?: unknown) => {
    if (typeof window === 'undefined') return;
    const payload = detail === undefined ? '' : typeof detail === 'string' ? detail : JSON.stringify(detail);
    console.info(`[ThermaCity][${event}]`, payload || '');
    try {
      window.localStorage.setItem('thermacity:map-diagnostics', JSON.stringify({ event, detail: payload, timestamp: new Date().toISOString() }));
    } catch {
      // Ignore storage failures.
    }
  };

  const getLiveClimate = (id?: string, name?: string): LiveWeatherResult | undefined => {
    const candidates = [id, name].filter(Boolean) as string[];
    for (const candidate of candidates) {
      const exact = liveClimateById[candidate];
      if (exact) return exact;
      const normalized = normalizeKey(candidate);
      const fromMap = Object.entries(liveClimateById).find(([key]) => normalizeKey(key) === normalized)?.[1];
      if (fromMap) return fromMap;
    }
    return undefined;
  };

  const normalizeKey = (value?: string | number | null) => String(value || '').trim().toLowerCase();

  const getKnownCountryName = (idOrName?: string | null) => {
    const key = normalizeKey(idOrName);
    return COUNTRIES.find(country => normalizeKey(country.id) === key || normalizeKey(country.name) === key)?.name;
  };

  const getKnownCountryIso = (idOrName?: string | null) => {
    const key = normalizeKey(idOrName);
    return COUNTRIES.find(country => normalizeKey(country.id) === key || normalizeKey(country.name) === key)?.id;
  };

  const getCountryFeatureName = (feature: any) => feature.properties?.name || feature.properties?.NAME || feature.properties?.admin;

  const getFeatureLocation = (feature: any, fallbackName?: string) => {
    const fallback = fallbackName || getCountryFeatureName(feature) || feature.id;
    try {
      const centroid = d3.geoCentroid(feature as any);
      if (Array.isArray(centroid) && centroid.length === 2 && Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
        return {
          name: fallback,
          latitude: Number(centroid[1]),
          longitude: Number(centroid[0]),
        };
      }
    } catch {
      // Fall back to name-based resolution below.
    }
    return null;
  };

  const resolveFeatureLiveWeather = async (feature: any, fallbackName: string, cacheKey: string, context?: { state?: string | null; countryId?: string | null }) => {
    const cached = liveWeatherCacheRef.current.get(cacheKey);
    const now = Date.now();
    if (cached && (now - cached.timestamp) < 5 * 60 * 1000) {
      return cached.data;
    }

    try {
      const directLocation = getFeatureLocation(feature, fallbackName);
      const location = directLocation || await resolveLocationCoordinate(fallbackName || cacheKey, context);
      if (!location) return undefined;

      const liveData = await fetchLiveWeatherCached(location);
      if (liveData) {
        liveWeatherCacheRef.current.set(cacheKey, { data: liveData, timestamp: now });
        setLiveClimateById(prev => ({ ...prev, [cacheKey]: liveData }));
        return liveData;
      }
    } catch (err) {
      logMapDiagnostic('feature-live-error', { cacheKey, message: err instanceof Error ? err.message : String(err) });
    }
    return undefined;
  };

  const getCountryFeatureIso = (feature: any) => {
    const props = feature.properties || {};
    return props.ISO_A3 || props.iso_a3 || props.ADM0_A3 || props.adm0_a3 || props.SOV_A3 || props.sov_a3;
  };

  const getCountryFeatureId = (feature: any) => {
    return getCountryFeatureIso(feature) || getCountryFeatureName(feature) || feature.id;
  };

  const isSelectedCountryFeature = (feature: any, selected: string) => {
    const selectedKey = normalizeKey(selected);
    const selectedName = getKnownCountryName(selected);
    const selectedIso = getKnownCountryIso(selected);
    const featureKeys = [
      feature.id,
      getCountryFeatureIso(feature),
      getCountryFeatureName(feature),
      getKnownCountryIso(getCountryFeatureName(feature)),
      getKnownCountryName(getCountryFeatureIso(feature)),
    ].map(normalizeKey);

    return featureKeys.includes(selectedKey) ||
      Boolean(selectedName && featureKeys.includes(normalizeKey(selectedName))) ||
      Boolean(selectedIso && featureKeys.includes(normalizeKey(selectedIso)));
  };

  const getProvinceCountryName = (feature: any) => feature.properties?.admin || feature.properties?.adm0_name;
  const getProvinceCountryIso = (feature: any) => feature.properties?.adm0_a3 || feature.properties?.iso_a3 || feature.properties?.iso_a2;

  const getVisibleProvinceNames = (countryId: string): string[] => {
    if (!provincesData || !worldData) return [];
    const countryGeo = worldData.features.find((feature: any) => isSelectedCountryFeature(feature, countryId));
    if (!countryGeo) return [];

    const targetName = getCountryFeatureName(countryGeo);
    const targetKnownName = getKnownCountryName(countryId);
    const targetIso = getCountryFeatureIso(countryGeo) || getKnownCountryIso(countryId);

    return provincesData.features
      .filter((feature: any) => {
        const provinceCountryName = getProvinceCountryName(feature);
        const provinceCountryIso = getProvinceCountryIso(feature);
        return provinceCountryName === targetName ||
          provinceCountryName === targetKnownName ||
          provinceCountryIso === targetIso ||
          provinceCountryIso === targetIso?.substring(0, 2);
      })
      .map((feature: any) => feature.properties?.name || feature.properties?.name_en)
      .filter(Boolean);
  };

  useEffect(() => {
    const loadGeoData = async () => {
      setIsGeoLoading(true);
      setError(null);
      try {
        const [world, provinces, districts] = await Promise.all([
          fetch("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then(res => res.json()),
          fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson").then(res => res.json()),
          fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_2_counties.geojson").then(res => res.json())
        ]);
        setWorldData(world);
        setProvincesData(provinces);
        setDistrictsData(districts);
        const countries = (world.features || [])
          .map((feature: any) => {
            const name = getCountryFeatureName(feature);
            const id = getCountryFeatureIso(feature) || name || feature.id;
            if (!id || !name) return null;
            return { id, name, type: 'Country' as const, route: 'home' };
          })
          .filter(Boolean)
          .sort((a: SearchResult, b: SearchResult) => a.name.localeCompare(b.name));
        onCountryRegistryLoad?.(countries as SearchResult[]);
      } catch (err: any) {
        setError("Loading administrative boundary registry...");
      } finally {
        setIsGeoLoading(false);
      }
    };
    loadGeoData();
  }, [onCountryRegistryLoad]);

  useEffect(() => {
    if (!worldData?.features?.length) return;

    const prefetchCountryLiveWeather = async () => {
      const countries = Array.from(new Map(
        worldData.features
          .map((feature: any) => {
            const id = getCountryFeatureId(feature);
            const name = getCountryFeatureName(feature);
            if (!id || !name) return null;
            return [normalizeKey(id || name), { id, name, feature }];
          })
          .filter(Boolean) as Array<[string, { id: string; name: string; feature: any }]>
      ).values());

      const limit = Math.min(10, Math.max(1, countries.length));
      let index = 0;

      const worker = async () => {
        while (index < countries.length) {
          const currentIndex = index++;
          const { id, name, feature } = countries[currentIndex];
          const cacheKey = id || name;

          if (liveWeatherCacheRef.current.has(cacheKey)) continue;

          try {
            const liveData = await resolveFeatureLiveWeather(feature, name, cacheKey, { countryId: id });
            if (liveData) {
              logMapDiagnostic('country-live-resolved', { cacheKey, temperature: liveData.temperature, source: liveData.source });
            }
          } catch {
            // Silently skip countries that cannot resolve live weather.
          }
        }
      };

      await Promise.allSettled(Array.from({ length: limit }, worker));
    };

    const timer = window.setTimeout(() => {
      void prefetchCountryLiveWeather();
    }, 150);

    return () => window.clearTimeout(timer);
  }, [worldData]);

  useEffect(() => {
    if (!liveSnapshot?.weather && !liveSnapshot?.modeledData) {
      return;
    }

    setLiveClimateById(prev => {
      const next: Record<string, LiveWeatherResult> = { ...prev };
      if (liveSnapshot.weather) {
        const activeKey = selectedStateId || selectedCountryId || 'global';
        next[activeKey] = liveSnapshot.weather;
      }
      if (liveSnapshot.modeledData) {
        const modeledKey = selectedStateId || selectedCountryId || 'global';
        next[modeledKey] = {
          temperature: liveSnapshot.modeledData.temp,
          source: 'modeled fallback',
          observedAt: liveSnapshot.lastUpdated,
          weather: {
            condition: liveSnapshot.modeledData.weather.condition,
            humidity: liveSnapshot.modeledData.weather.humidity,
            windSpeed: liveSnapshot.modeledData.weather.windSpeed,
            feelsLike: liveSnapshot.modeledData.weather.feelsLike,
          },
          heatRisk: {
            score: Math.min(10, Math.round(liveSnapshot.riskScore / 10)),
            label: liveSnapshot.riskScore > 70 ? 'Severe' : liveSnapshot.riskScore > 50 ? 'High' : liveSnapshot.riskScore > 30 ? 'Moderate' : 'Low',
            apparentTemperature: liveSnapshot.modeledData.temp,
            source: 'modeled fallback',
          },
        } as LiveWeatherResult;
      }
      return next;
    });
  }, [liveSnapshot, selectedCountryId, selectedStateId]);

  useEffect(() => {
    if (!svgRef.current || !worldData) return;
    const svg = d3.select(svgRef.current);
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    svg.selectAll("*").remove();
    const g = svg.append("g");
    gRef.current = g.node();

    const projection = d3.geoMercator().scale(width / 6.5).translate([width / 2, height / 1.5]);
    const path = d3.geoPath().projection(projection);

    const zoom = d3.zoom().scaleExtent([0.75, 20000000]).on("zoom", (event) => {
      g.attr("transform", event.transform);
    });
    zoomRef.current = zoom;
    svg.call(zoom as any);

    g.selectAll(".country")
      .data(worldData.features)
      .join("path")
      .attr("class", "country cursor-pointer transition-all duration-500 hover:brightness-110")
      .attr("d", path as any)
      .attr("fill", (d: any) => {
        const id = getCountryFeatureId(d);
        const name = getCountryFeatureName(d);
        const liveClimate = getLiveClimate(id, name);
        const cachedLive = liveWeatherCacheRef.current.get(id || name);
        const fallbackData = getCountryData(id, name);
        const resolvedLiveClimate = liveClimate || cachedLive?.data;

        return getFeatureFillColor(resolvedLiveClimate, fallbackData.temp);
      })
      .attr("stroke", "rgba(255,255,255,0.08)")
      .attr("stroke-width", 0.5)
      .on("click", (event, d: any) => {
        const id = getCountryFeatureId(d);
        onCountrySelect(id);
        event.stopPropagation();
      })
      .on("mousemove", async (event, d: any) => {
        if (selectedCountryId) return;
        const id = getCountryFeatureId(d);
        const name = getCountryFeatureName(d);
        
        // Fetch live data on hover if not cached
        const cachedLive = liveWeatherCacheRef.current.get(id || name);
        let liveClimate = getLiveClimate(id, name);
        if (!liveClimate && !cachedLive) {
          liveClimate = await fetchLiveWeatherForCountry(id, name);
          if (liveClimate) {
            setLiveClimateById(prev => ({ ...prev, [id || name]: liveClimate }));
          }
        } else if (cachedLive) {
          liveClimate = cachedLive.data;
        }
        
        const data = getCountryData(id, name);
        const fillColor = getFeatureFillColor(liveClimate || cachedLive?.data, data.temp);
        onHover?.({ ...data, liveClimate, level: liveClimate ? 'National Live Weather Node' : 'National Modeled Node', color: fillColor }, [event.clientX, event.clientY]);
        d3.select(event.currentTarget).attr("stroke", "white").attr("stroke-width", 1).raise();
      })
      .on("mouseleave", (event) => {
        if (selectedCountryId) return;
        onHover?.(null, null);
        d3.select(event.currentTarget).attr("stroke", "rgba(255,255,255,0.08)").attr("stroke-width", 0.5);
      });

  }, [worldData, mitigation, liveClimateById]);

  // Fetch live weather for all provinces when country is selected
  useEffect(() => {
    if (!selectedCountryId || !provincesData || !worldData) return;
    
    const countryGeo = worldData.features.find((f: any) => isSelectedCountryFeature(f, selectedCountryId));
    if (!countryGeo) return;
    
    const filteredProvinces = provincesData.features.filter((f: any) => {
      const pName = getProvinceCountryName(f);
      const pISO = getProvinceCountryIso(f);
      const tName = getCountryFeatureName(countryGeo);
      const tISO = getCountryFeatureIso(countryGeo) || getKnownCountryIso(selectedCountryId);
      return pName === tName || pName === getKnownCountryName(selectedCountryId) || pISO === tISO || pISO === tISO?.substring(0, 2);
    }) || [];
    
    // Fetch live weather for each province
    const provinceNames = filteredProvinces
      .map((f: any) => f.properties?.name || f.properties?.name_en)
      .filter(Boolean);
    
    provinceNames.forEach((name: string) => {
      if (liveClimateById[name]) return;
      
      fetchLiveWeatherByName(name, { countryId: selectedCountryId })
        .then(liveWeather => {
          if (liveWeather) {
            liveWeatherCacheRef.current.set(name, { data: liveWeather, timestamp: Date.now() });
            setLiveClimateById(prev => ({ ...prev, [name]: liveWeather }));
            logMapDiagnostic('state-live-resolved', { name, temperature: liveWeather.temperature, source: liveWeather.source });
          }
        })
        .catch(() => {
          // Silently fail - will use fallback
        });
    });
  }, [selectedCountryId, provincesData, worldData]);

  // Fetch live weather for all districts when state is selected
  useEffect(() => {
    if (!selectedStateId || !selectedCountryId || !districtsData || !worldData) return;
    
    const stateGeo = provincesData?.features.find((f: any) => f.properties?.name === selectedStateId || f.properties?.name_en === selectedStateId);
    if (!stateGeo) return;
    
    const filteredDistricts = districtsData.features.filter((f: any) => {
      const pName = f.properties?.admin1_name || f.properties?.NAME_1 || f.properties?.province_name;
      return pName === selectedStateId || pName === stateGeo.properties?.name_en;
    }) || [];
    
    // Fetch live weather for each district
    const districtNames = filteredDistricts
      .map((f: any) => f.properties?.name || f.properties?.NAME_2 || f.properties?.name_en)
      .filter(Boolean);
    
    districtNames.forEach((name: string) => {
      if (liveClimateById[name]) return;
      
      fetchLiveWeatherByName(name, { state: selectedStateId, countryId: selectedCountryId })
        .then(liveWeather => {
          if (liveWeather) {
            liveWeatherCacheRef.current.set(name, { data: liveWeather, timestamp: Date.now() });
            setLiveClimateById(prev => ({ ...prev, [name]: liveWeather }));
            logMapDiagnostic('district-live-resolved', { name, temperature: liveWeather.temperature, source: liveWeather.source });
          }
        })
        .catch(() => {
          // Silently fail - will use fallback
        });
    });
  }, [selectedStateId, selectedCountryId, districtsData, provincesData]);

  useEffect(() => {
    if (!svgRef.current || !gRef.current || !worldData || !zoomRef.current || !provincesData || !districtsData) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(gRef.current);
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const projection = d3.geoMercator().scale(width / 6.5).translate([width / 2, height / 1.5]);
    const path = d3.geoPath().projection(projection);

    g.selectAll(".state-outline, .district-node, .district-border, .province").remove();
    g.selectAll(".country")
      .style("pointer-events", selectedCountryId ? "none" : "auto")
      .attr("aria-hidden", selectedCountryId ? "true" : null);
    if (selectedCountryId) onHover?.(null, null);

    if (selectedCountryId) {
      const countryGeo = worldData.features.find((f: any) => isSelectedCountryFeature(f, selectedCountryId));
      
      if (countryGeo) {
        g.selectAll(".country").attr("opacity", 0.04);

        if (selectedStateId) {
          const stateGeo = provincesData.features.find((f: any) => f.properties?.name === selectedStateId || f.properties?.name_en === selectedStateId);
          
          if (stateGeo) {
            const bounds = path.bounds(stateGeo as any);
            const dx = bounds[1][0] - bounds[0][0];
            const dy = bounds[1][1] - bounds[0][1];
            const x = (bounds[0][0] + bounds[1][0]) / 2;
            const y = (bounds[0][1] + bounds[1][1]) / 2;
            const scale = Math.max(1.2, Math.min(20000000, 0.95 / Math.max(dx / width, dy / height)));
            const translate = [width / 2 - scale * x, height / 2 - scale * y];

            svg.transition()
              .duration(1800)
              .ease(d3.easeCubicInOut)
              .call(
                zoomRef.current.transform,
                d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
              );

            const filteredDistricts = districtsData.features.filter((f: any) => {
              const pName = f.properties?.admin1_name || f.properties?.NAME_1 || f.properties?.province_name;
              return pName === selectedStateId || pName === stateGeo.properties?.name_en;
            }) || [];

            const districtMetrics = getDistrictDataForState(selectedStateId);

            g.selectAll(".district-node")
              .data(filteredDistricts)
              .join("path")
              .attr("class", "district-node cursor-pointer transition-colors duration-200")
              .attr("d", path as any)
              .attr("fill", (d: any, i) => {
                const name = d.properties?.name || d.properties?.NAME_2 || d.properties?.name_en;
                const liveClimate = getLiveClimate(name);
                const cachedLive = liveWeatherCacheRef.current.get(name);
                const data = districtMetrics.find(dm => dm.name === name) || districtMetrics[i % districtMetrics.length];
                return getFeatureFillColor(liveClimate || cachedLive?.data, data.temp);
              })
              .on("mousemove", (event, d: any) => {
                const name = d.properties?.name || d.properties?.NAME_2 || d.properties?.name_en;
                const data = districtMetrics.find(dm => dm.name === name) || districtMetrics[0];
                const liveClimate = getLiveClimate(name);
                const fillColor = getFeatureFillColor(liveClimate || liveWeatherCacheRef.current.get(name)?.data, data.temp);
                onHover?.({ ...data, liveClimate, level: liveClimate ? 'District Live Weather Node' : 'District Modeled Node', color: fillColor }, [event.clientX, event.clientY]);
                d3.select(event.currentTarget).attr("stroke", "white").attr("stroke-width", 2.0/scale).raise();
              })
              .on("mouseleave", (event) => {
                onHover?.(null, null);
                d3.select(event.currentTarget).attr("stroke", "none");
              })
              .on("click", (event, d: any) => {
                const name = d.properties?.name || d.properties?.NAME_2 || d.properties?.name_en;
                onDistrictSelect(name);
                event.stopPropagation();
              });

            g.selectAll(".district-border")
              .data(filteredDistricts)
              .join("path")
              .attr("class", "district-border pointer-events-none")
              .attr("d", path as any)
              .attr("fill", "none")
              .attr("stroke", "rgba(255,255,255,0.4)")
              .attr("stroke-width", 0.3 / scale);

            g.append("path")
              .datum(stateGeo)
              .attr("class", "state-outline pointer-events-none")
              .attr("d", path as any)
              .attr("fill", "none")
              .attr("stroke", "rgba(255,255,255,0.8)")
              .attr("stroke-width", 1.2 / scale);
          }
        } 
        else {
          const bounds = path.bounds(countryGeo as any);
          const dx = bounds[1][0] - bounds[0][0];
          const dy = bounds[1][1] - bounds[0][1];
          const x = (bounds[0][0] + bounds[1][0]) / 2;
          const y = (bounds[0][1] + bounds[1][1]) / 2;
          const safeDx = Number.isFinite(dx) && dx > 0 ? dx : width;
          const safeDy = Number.isFinite(dy) && dy > 0 ? dy : height;
          const scale = Math.max(1.2, Math.min(20000000, 0.95 / Math.max(safeDx / width, safeDy / height)));
          const translate = [width / 2 - scale * x, height / 2 - scale * y];

          svg.transition()
            .duration(1400)
            .ease(d3.easeCubicInOut)
            .call(
              zoomRef.current.transform,
              d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
            );

          const filteredProvinces = provincesData.features.filter((f: any) => {
            const pName = getProvinceCountryName(f);
            const pISO = getProvinceCountryIso(f);
            const tName = getCountryFeatureName(countryGeo);
            const tISO = getCountryFeatureIso(countryGeo) || getKnownCountryIso(selectedCountryId);
            return pName === tName || pName === getKnownCountryName(selectedCountryId) || pISO === tISO || pISO === tISO?.substring(0, 2);
          }) || [];

          g.selectAll(".province")
            .data(filteredProvinces)
            .join("path")
            .attr("class", "province cursor-pointer transition-colors duration-300 hover:brightness-125")
            .attr("d", path as any)
            .attr("fill", (d: any) => {
              const name = d.properties?.name || d.properties?.name_en;
              const liveClimate = getLiveClimate(name);
              const cachedLive = liveWeatherCacheRef.current.get(name);
              const data = getStateData(name, selectedCountryId);
              return getFeatureFillColor(liveClimate || cachedLive?.data, data.temp);
            })
            .attr("stroke", "rgba(255,255,255,0.3)")
            .attr("stroke-width", 0.6 / scale)
            .on("click", (e, d: any) => {
              const name = d.properties?.name || d.properties?.name_en;
              onStateSelect(name);
              e.stopPropagation();
            })
            .on("mousemove", (event, d: any) => {
              const name = d.properties?.name || d.properties?.name_en;
              const data = getStateData(name, selectedCountryId);
              const liveClimate = getLiveClimate(name);
              const fillColor = getFeatureFillColor(liveClimate || liveWeatherCacheRef.current.get(name)?.data, data.temp);
              onHover?.({ ...data, liveClimate, level: liveClimate ? 'State Live Weather Node' : 'State Modeled Node', color: fillColor }, [event.clientX, event.clientY]);
              d3.select(event.currentTarget).attr("stroke", "white").attr("stroke-width", 1.8/scale).raise();
            })
            .on("mouseleave", (event) => {
              onHover?.(null, null);
              d3.select(event.currentTarget).attr("stroke", "rgba(255,255,255,0.3)").attr("stroke-width", 0.6/scale);
            });
        }
      }
    } else {
      g.selectAll(".country")
        .style("pointer-events", "auto")
        .attr("aria-hidden", null)
        .attr("opacity", 1);
      svg.transition()
        .duration(1400)
        .ease(d3.easeCubicInOut)
        .call(zoomRef.current.transform, d3.zoomIdentity);
    }
  }, [selectedCountryId, selectedStateId, worldData, provincesData, districtsData, mitigation, liveClimateById]);

  return (
    <div className={`w-full h-full relative bg-[#040811] overflow-hidden map-grid`}>
      {error && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-2xl p-10 text-center">
          <Activity className="w-16 h-16 text-blue-500 mx-auto mb-6 animate-pulse" />
          <p className="text-white font-black uppercase tracking-[0.4em] text-xs max-w-sm leading-relaxed">
            {error}
          </p>
        </div>
      )}
      {isGeoLoading && !error && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md p-10 text-center">
          <Activity className="w-14 h-14 text-blue-500 mx-auto mb-6 animate-pulse" />
          <h3 className="text-sm font-black text-white uppercase tracking-[0.4em] mb-3">Loading World Map</h3>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">
            Fetching country, state, and district boundaries
          </p>
        </div>
      )}
      <svg ref={svgRef} className="w-full h-full" onClick={() => { onCountrySelect(null); onStateSelect(null); }} />
    </div>
  );
};

export default WorldMap;
