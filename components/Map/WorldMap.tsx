
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  Activity
} from 'lucide-react';
import { getCountryData, getStateData, getDistrictDataForState, getStatesForCountry, normalizeCountryId } from '../../services/data';
import { fetchLiveWeatherCached, resolveLocationCoordinate, LiveWeatherResult } from '../../services/liveWeather';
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
  onCountryRegistryLoad
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const zoomRef = useRef<any>(null);
  
  const [worldData, setWorldData] = useState<any>(null);
  const [provincesData, setProvincesData] = useState<any>(null);
  const [districtsData, setDistrictsData] = useState<any>(null);
  const [liveClimateById, setLiveClimateById] = useState<Record<string, LiveWeatherResult>>({});
  const [isGeoLoading, setIsGeoLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * REFINED THERMAL COLOR PALETTE
   * Linear Blue to Red Gradient
   * Represents UHI intensity from 0.0 (Safe/Cool) to 10.0+ (Critical/Hot)
   */
  const thermalColors = [
    "#1e3a8a", // 0: Deep Blue (Sub-zero/Coolest baseline)
    "#3b82f6", // 2: Primary Blue
    "#60a5fa", // 4: Sky Blue
    "#93c5fd", // 6: Light Blue (Transition)
    "#fde047", // 7: Alert Yellow (Thermal pivot)
    "#f97316", // 8: Warning Orange
    "#ef4444", // 9: Critical Red
    "#7f1d1d"  // 10: Deep Red (Maximum Intensity)
  ];
  
  const colorScale = d3.scaleLinear<string>()
    .domain([0, 2, 4, 6, 7, 8, 9, 10])
    .range(thermalColors)
    .clamp(true);

  const applyMitigation = (uhi: number) => {
    const reduction = (mitigation.treeCover / 55) + (mitigation.coolRoofs / 110);
    return Math.max(0.1, uhi - reduction);
  };

  const getLiveClimate = (id?: string, name?: string): LiveWeatherResult | undefined => {
    return (id && liveClimateById[id]) || (name && liveClimateById[name]) || undefined;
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
    let isActive = true;
    const canonicalCountryId = selectedCountryId ? normalizeCountryId(selectedCountryId) : null;
    const visibleProvinceNames = canonicalCountryId ? getVisibleProvinceNames(canonicalCountryId) : [];
    const ids = selectedStateId
      ? getDistrictDataForState(selectedStateId).map(district => district.name)
      : canonicalCountryId
        ? [canonicalCountryId, ...(visibleProvinceNames.length ? visibleProvinceNames : getStatesForCountry(canonicalCountryId).map(state => state.name))]
        : ['IND', 'USA', 'CHN', 'BRA', 'EGY'];
    const uniqueIds = Array.from(new Set(ids));

    if (uniqueIds.length === 0) {
      setLiveClimateById({});
      return;
    }

    Promise.allSettled(
      uniqueIds.map(async id => {
        const location = await resolveLocationCoordinate(id, { state: selectedStateId, countryId: canonicalCountryId });
        if (!location) return null;
        const weather = await fetchLiveWeatherCached(location);
        return { id, weather };
      })
    ).then(results => {
      if (!isActive) return;
      const next: Record<string, LiveWeatherResult> = {};
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          next[result.value.id] = result.value.weather;
        }
      });
      setLiveClimateById(next);
    });

    return () => {
      isActive = false;
    };
  }, [selectedCountryId, selectedStateId, provincesData, worldData]);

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

    const zoom = d3.zoom().scaleExtent([1, 800000]).on("zoom", (event) => {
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
        if (liveClimate) return colorScale(liveClimate.heatRisk.score);
        const data = getCountryData(id, name);
        return colorScale(applyMitigation(data.uhiDelta));
      })
      .attr("stroke", "rgba(255,255,255,0.08)")
      .attr("stroke-width", 0.5)
      .on("click", (event, d: any) => {
        const id = getCountryFeatureId(d);
        onCountrySelect(id);
        event.stopPropagation();
      })
      .on("mousemove", (event, d: any) => {
        if (selectedCountryId) return;
        const id = getCountryFeatureId(d);
        const name = getCountryFeatureName(d);
        const data = getCountryData(id, name);
        const liveClimate = getLiveClimate(id, name);
        onHover?.({ ...data, liveClimate, level: liveClimate ? 'National Live Weather Node' : 'National Modeled Node' }, [event.clientX, event.clientY]);
        d3.select(event.currentTarget).attr("stroke", "white").attr("stroke-width", 1).raise();
      })
      .on("mouseleave", (event) => {
        if (selectedCountryId) return;
        onHover?.(null, null);
        d3.select(event.currentTarget).attr("stroke", "rgba(255,255,255,0.08)").attr("stroke-width", 0.5);
      });

  }, [worldData, mitigation, liveClimateById]);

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
        g.selectAll(".country").transition().duration(500).attr("opacity", 0.04);

        if (selectedStateId) {
          const stateGeo = provincesData.features.find((f: any) => f.properties?.name === selectedStateId || f.properties?.name_en === selectedStateId);
          
          if (stateGeo) {
            const bounds = path.bounds(stateGeo as any);
            const dx = bounds[1][0] - bounds[0][0];
            const dy = bounds[1][1] - bounds[0][1];
            const x = (bounds[0][0] + bounds[1][0]) / 2;
            const y = (bounds[0][1] + bounds[1][1]) / 2;
            const scale = Math.max(1, Math.min(600000, 0.85 / Math.max(dx / width, dy / height)));
            const translate = [width / 2 - scale * x, height / 2 - scale * y];

            svg.transition().duration(1500).ease(d3.easeCubicInOut).call(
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
                if (liveClimate) return colorScale(liveClimate.heatRisk.score);
                const data = districtMetrics.find(dm => dm.name === name) || districtMetrics[i % districtMetrics.length];
                return colorScale(applyMitigation(data.uhiDelta));
              })
              .on("mousemove", (event, d: any) => {
                const name = d.properties?.name || d.properties?.NAME_2 || d.properties?.name_en;
                const data = districtMetrics.find(dm => dm.name === name) || districtMetrics[0];
                const liveClimate = getLiveClimate(name);
                onHover?.({ ...data, liveClimate, level: liveClimate ? 'District Live Weather Node' : 'District Modeled Node' }, [event.clientX, event.clientY]);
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
          const scale = Math.max(1, Math.min(20000, 0.9 / Math.max(dx / width, dy / height)));
          const translate = [width / 2 - scale * x, height / 2 - scale * y];

          svg.transition().duration(1200).ease(d3.easeCubicInOut).call(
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
              if (liveClimate) return colorScale(liveClimate.heatRisk.score);
              const data = getStateData(name, selectedCountryId);
              return colorScale(applyMitigation(data.uhiDelta));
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
              onHover?.({ ...data, liveClimate, level: liveClimate ? 'State Live Weather Node' : 'State Modeled Node' }, [event.clientX, event.clientY]);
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
        .transition()
        .duration(800)
        .attr("opacity", 1);
      svg.transition().duration(1200).call(zoomRef.current.transform, d3.zoomIdentity);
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
