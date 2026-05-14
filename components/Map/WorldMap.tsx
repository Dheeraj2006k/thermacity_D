
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  Activity
} from 'lucide-react';
import { getCountryData, getStateData, getDistrictDataForState } from '../../services/data';
import { MitigationFactors } from '../../types';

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
}

const WorldMap: React.FC<WorldMapProps> = ({ 
  onCountrySelect, 
  onStateSelect, 
  onDistrictSelect,
  onHover,
  selectedCountryId, 
  selectedStateId, 
  selectedDistrictId,
  mitigation
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const zoomRef = useRef<any>(null);
  
  const [worldData, setWorldData] = useState<any>(null);
  const [provincesData, setProvincesData] = useState<any>(null);
  const [districtsData, setDistrictsData] = useState<any>(null);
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

  useEffect(() => {
    const loadGeoData = async () => {
      try {
        const [world, provinces, districts] = await Promise.all([
          fetch("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then(res => res.json()),
          fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson").then(res => res.json()),
          fetch("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_2_counties.geojson").then(res => res.json())
        ]);
        setWorldData(world);
        setProvincesData(provinces);
        setDistrictsData(districts);
      } catch (err: any) {
        setError("Establishing Satellite Uplink for Administrative Registry...");
      }
    };
    loadGeoData();
  }, []);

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
        const id = d.id || d.properties?.name || d.properties?.ISO_A3;
        const data = getCountryData(id, d.properties?.name);
        return colorScale(applyMitigation(data.uhiDelta));
      })
      .attr("stroke", "rgba(255,255,255,0.08)")
      .attr("stroke-width", 0.5)
      .on("click", (event, d: any) => {
        const id = d.id || d.properties?.name || d.properties?.ISO_A3;
        onCountrySelect(id);
        event.stopPropagation();
      })
      .on("mousemove", (event, d: any) => {
        if (selectedCountryId) return;
        const id = d.id || d.properties?.name || d.properties?.ISO_A3;
        const data = getCountryData(id, d.properties?.name);
        onHover?.({ ...data, level: 'National Node' }, [event.clientX, event.clientY]);
        d3.select(event.currentTarget).attr("stroke", "white").attr("stroke-width", 1).raise();
      })
      .on("mouseleave", (event) => {
        if (selectedCountryId) return;
        onHover?.(null, null);
        d3.select(event.currentTarget).attr("stroke", "rgba(255,255,255,0.08)").attr("stroke-width", 0.5);
      });

  }, [worldData, mitigation]);

  useEffect(() => {
    if (!svgRef.current || !gRef.current || !worldData || !zoomRef.current || !provincesData || !districtsData) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(gRef.current);
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const projection = d3.geoMercator().scale(width / 6.5).translate([width / 2, height / 1.5]);
    const path = d3.geoPath().projection(projection);

    g.selectAll(".state-outline, .district-node, .district-border, .province").remove();

    if (selectedCountryId) {
      const countryGeo = worldData.features.find((f: any) => f.id === selectedCountryId || f.properties?.name === selectedCountryId || f.properties?.ISO_A3 === selectedCountryId);
      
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
                const data = districtMetrics.find(dm => dm.name === name) || districtMetrics[i % districtMetrics.length];
                return colorScale(applyMitigation(data.uhiDelta));
              })
              .on("mousemove", (event, d: any) => {
                const name = d.properties?.name || d.properties?.NAME_2 || d.properties?.name_en;
                const data = districtMetrics.find(dm => dm.name === name) || districtMetrics[0];
                onHover?.({ ...data, level: 'District Administration' }, [event.clientX, event.clientY]);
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
            const pName = f.properties?.admin || f.properties?.adm0_name;
            const pISO = f.properties?.adm0_a3 || f.properties?.iso_a2;
            const tName = countryGeo.properties?.name;
            const tISO = countryGeo.id || countryGeo.properties?.ISO_A3;
            return pName === tName || pISO === tISO || pISO === tISO?.substring(0, 2);
          }) || [];

          g.selectAll(".province")
            .data(filteredProvinces)
            .join("path")
            .attr("class", "province cursor-pointer transition-colors duration-300 hover:brightness-125")
            .attr("d", path as any)
            .attr("fill", (d: any) => {
              const name = d.properties?.name || d.properties?.name_en;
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
              onHover?.({ ...data, level: 'State Administration' }, [event.clientX, event.clientY]);
              d3.select(event.currentTarget).attr("stroke", "white").attr("stroke-width", 1.8/scale).raise();
            })
            .on("mouseleave", (event) => {
              onHover?.(null, null);
              d3.select(event.currentTarget).attr("stroke", "rgba(255,255,255,0.3)").attr("stroke-width", 0.6/scale);
            });
        }
      }
    } else {
      g.selectAll(".country").transition().duration(800).attr("opacity", 1);
      svg.transition().duration(1200).call(zoomRef.current.transform, d3.zoomIdentity);
    }
  }, [selectedCountryId, selectedStateId, worldData, provincesData, districtsData, mitigation]);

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
      <svg ref={svgRef} className="w-full h-full" onClick={() => { onCountrySelect(null); onStateSelect(null); }} />
    </div>
  );
};

export default WorldMap;
