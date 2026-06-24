/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { useAppStore } from "../../store/useAppStore";
import { Fort } from "../../types";
import { useFortData } from "../../hooks/useFortData";
import { Compass, MapPin, Eye } from "lucide-react";
import { TOKENS } from "../../styles/tokens";

// Standard MapLibre CSS is required
import "maplibre-gl/dist/maplibre-gl.css";

interface MapViewProps {
  onSelectFort: (fort: Fort) => void;
  searchQuery?: string;
}

export default function MapView({ onSelectFort, searchQuery = "" }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [webGlSupported, setWebGlSupported] = useState(true);
  const [mapError, setMapError] = useState(false);
  const { publishedForts } = useFortData();
  const selectedFortId = useAppStore((state) => state.selectedFortId);
  const setSelectedFortId = useAppStore((state) => state.setSelectedFortId);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [id: string]: any }>({});

  // Filter States
  const [showAllLandmarks, setShowAllLandmarks] = useState(false);
  const [selectedType, setSelectedType] = useState<"all" | "hill" | "sea" | "plateau" | "hill-jungle">("all");
  const [onlyUnesco, setOnlyUnesco] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Use a ref for onSelectFort to prevent re-initializing MapLibre when onSelectFort changes
  const onSelectFortRef = useRef(onSelectFort);
  useEffect(() => {
    onSelectFortRef.current = onSelectFort;
  }, [onSelectFort]);

  // Detect WebGL support on mount
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const supports = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
      if (!supports) {
        setWebGlSupported(false);
      }
    } catch (e) {
      setWebGlSupported(false);
    }
  }, []);

  // Initialize MapLibre GL Map once
  useEffect(() => {
    if (!webGlSupported || mapError || !mapContainerRef.current) return;

    let map: any;
    let isCancelled = false;

    // Inline HTTPS Styles
    const cartoVoyagerStyle = {
      version: 8,
      sources: {
        "carto-voyager-tiles": {
          type: "raster",
          tiles: [
            "https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
            "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
            "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
            "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
          ],
          tileSize: 256,
          attribution: "© OpenStreetMap contributors, © CARTO",
        },
      },
      layers: [
        {
          id: "carto-voyager-layer",
          type: "raster",
          source: "carto-voyager-tiles",
          minzoom: 0,
          maxzoom: 19,
        },
      ],
    };

    const osmStyle = {
      version: 8,
      sources: {
        "osm-raster-tiles": {
          type: "raster",
          tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
          tileSize: 256,
          attribution: "© OpenStreetMap contributors",
        },
      },
      layers: [
        {
          id: "osm-raster-layer",
          type: "raster",
          source: "osm-raster-tiles",
          minzoom: 0,
          maxzoom: 19,
        },
      ],
    };

    import("maplibre-gl").then(({ default: maplibregl }) => {
      if (isCancelled) return;

      try {
        map = new maplibregl.Map({
          container: mapContainerRef.current!,
          style: cartoVoyagerStyle as any,
          center: [73.8567, 18.5204], // Centered slightly on Western Maharashtra (Pune region) where most forts are clustered
          zoom: 7.2,
          minZoom: 5.5,
          maxZoom: 12,
        });

        mapInstanceRef.current = map;

        // Add standard navigation controls
        map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");

        map.on("load", () => {
          if (isCancelled) return;
          setMapLoaded(true);
          map.resize();
        });

        let attemptedOSMFallback = false;

        map.on("error", (e: any) => {
          // Only treat style loading errors as fatal map errors
          const isStyleError = e.dataType === "style" || 
            (e.error && e.error.message && e.error.message.toLowerCase().includes("style"));
          
          if (!isStyleError) {
            // Ignore non-fatal warnings like missing glyphs, sprites, WebGL warnings, or tile load errors
            return;
          }

          console.warn("MapLibre GL fatal style error encountered:", e);
          
          if (!attemptedOSMFallback) {
            console.warn("Attempting fallback to standard OpenStreetMap tiles...");
            attemptedOSMFallback = true;
            try {
              map.setStyle(osmStyle);
              map.resize();
              return; // Wait to see if OSM loads
            } catch (err) {
              console.error("Failed to set OSM style fallback:", err);
            }
          }

          // If fallback already attempted, or setting style failed, go to SVG fallback
          console.warn("All online map options failed. Falling back to SVG view.");
          setMapError(true);
          setMapLoaded(false);
          mapInstanceRef.current = null;
        });
      } catch (err) {
        console.error("MapLibre initialization error:", err);
        setMapError(true);
        setMapLoaded(false);
        mapInstanceRef.current = null;
      }
    });

    return () => {
      isCancelled = true;
      if (map) {
        try {
          map.remove();
        } catch (err) {
          console.error("Error during map.remove() cleanup:", err);
        }
      }
      if (mapContainerRef.current) {
        mapContainerRef.current.innerHTML = '';
      }
      mapInstanceRef.current = null;
      setMapLoaded(false);
    };
  }, [webGlSupported, mapError]);

  // Resize observer to ensure map canvas automatically resizes to fill container
  useEffect(() => {
    const map = mapInstanceRef.current;
    const container = mapContainerRef.current;
    if (!map || !container || mapError || !webGlSupported) return;

    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.resize();
      }
    });

    resizeObserver.observe(container);

    // Initial resize trigger to fix initial top-left sizing bugs
    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.resize();
      }
    }, 100);

    return () => {
      resizeObserver.disconnect();
      clearTimeout(timer);
    };
  }, [mapLoaded, mapError, webGlSupported]);

  // Manage Markers reactively based on filters and selections using MapLibre's native clustering
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapLoaded || !map || mapError || !webGlSupported) return;

    // Filter publishedForts based on state
    const filteredForts = publishedForts.filter((fort) => {
      // 1. Scope selection
      const isCurated = fort.model.url !== "";
      if (!showAllLandmarks && !isCurated) {
        return false;
      }

      // 2. Type filter
      if (selectedType !== "all" && fort.type !== selectedType) {
        return false;
      }

      // 3. UNESCO filter
      if (onlyUnesco && !fort.unesco) {
        return false;
      }

      // 4. Search query (filter by name or district)
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        const nameMatches = fort.name.toLowerCase().includes(query);
        const districtMatches = fort.district.toLowerCase().includes(query);
        if (!nameMatches && !districtMatches) {
          return false;
        }
      }

      return true;
    });

    // Format the filtered forts into a GeoJSON FeatureCollection
    const geojson = {
      type: "FeatureCollection" as const,
      features: filteredForts.map((fort) => ({
        type: "Feature" as const,
        properties: {
          id: fort.id,
          name: fort.name,
          type: fort.type,
          unesco: fort.unesco,
          isSelected: fort.id === selectedFortId,
          fort: JSON.stringify(fort),
        },
        geometry: {
          type: "Point" as const,
          coordinates: [fort.coordinates.lng, fort.coordinates.lat] as [number, number],
        },
      })),
    };

    // Clean up any remaining custom HTML markers (if any were left)
    Object.keys(markersRef.current).forEach((id) => {
      if (markersRef.current[id]) {
        markersRef.current[id].remove();
      }
    });
    markersRef.current = {};

    const sourceId = "forts";

    const setupClustering = () => {
      if (!map.getSource(sourceId)) {
        // Add native MapLibre GeoJSON source with clustering enabled
        map.addSource(sourceId, {
          type: "geojson",
          data: geojson,
          cluster: true,
          clusterMaxZoom: 10, // Max zoom to cluster points on
          clusterRadius: 50,  // Radius of each cluster when clustering points
        });

        // Add cluster circle glow layer for a premium, immersive depth effect
        map.addLayer({
          id: "cluster-glow",
          type: "circle",
          source: sourceId,
          filter: ["has", "point_count"],
          paint: {
            "circle-color": [
              "step",
              ["get", "point_count"],
              "rgba(212, 140, 69, 0.15)",
              5,
              "rgba(197, 125, 54, 0.2)",
              15,
              "rgba(182, 110, 40, 0.25)"
            ],
            "circle-radius": [
              "step",
              ["get", "point_count"],
              26, // under 5 points
              5,
              32, // 5 to 15 points
              15,
              38  // 15+ points
            ],
            "circle-stroke-width": 1.5,
            "circle-stroke-color": [
              "step",
              ["get", "point_count"],
              "rgba(212, 140, 69, 0.35)",
              5,
              "rgba(197, 125, 54, 0.45)",
              15,
              "rgba(182, 110, 40, 0.55)"
            ],
          },
        });

        // Add cluster circle layer with elegant themed step styling
        map.addLayer({
          id: "clusters",
          type: "circle",
          source: sourceId,
          filter: ["has", "point_count"],
          paint: {
            "circle-color": [
              "step",
              ["get", "point_count"],
              "#D48C45", // Low count: brand gold
              5,
              "#C57D36", // Medium count: rich dark gold
              15,
              "#B66E28"  // High count: bronze
            ],
            "circle-radius": [
              "step",
              ["get", "point_count"],
              18, // under 5 points
              5,
              22, // 5 to 15 points
              15,
              26  // 15+ points
            ],
            "circle-stroke-width": 2,
            "circle-stroke-color": "#1A1A1A",
            "circle-stroke-opacity": 0.8,
          },
        });

        // Add cluster count symbol layer inside the circles
        map.addLayer({
          id: "cluster-count",
          type: "symbol",
          source: sourceId,
          filter: ["has", "point_count"],
          layout: {
            "text-field": "{point_count_abbreviated}",
            "text-font": ["Open Sans Regular", "Arial Unicode MS Regular"],
            "text-size": 12,
            "text-allow-overlap": true,
            "text-ignore-placement": true,
          },
          paint: {
            "text-color": "#FFFFFF",
          },
        });

        // Add selected point pulse glow background
        map.addLayer({
          id: "unclustered-point-glow",
          type: "circle",
          source: sourceId,
          filter: ["and", ["!", ["has", "point_count"]], ["==", ["get", "isSelected"], true]],
          paint: {
            "circle-color": "rgba(212, 140, 69, 0.3)",
            "circle-radius": 15,
            "circle-stroke-width": 1.5,
            "circle-stroke-color": "rgba(212, 140, 69, 0.6)",
          }
        }, "unclustered-point");

        // Add unclustered points circle layer with distinct styling based on fort type & selection
        map.addLayer({
          id: "unclustered-point",
          type: "circle",
          source: sourceId,
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": [
              "case",
              ["get", "isSelected"],
              "#D48C45", // Selected: gold
              ["==", ["get", "type"], "sea"],
              "#3B82F6", // Sea fort: blue
              "#1A1A1A"  // Hill/other fort: dark charcoal
            ],
            "circle-radius": [
              "case",
              ["get", "isSelected"],
              9,
              6
            ],
            "circle-stroke-width": [
              "case",
              ["get", "isSelected"],
              3,
              2
            ],
            "circle-stroke-color": [
              "case",
              ["get", "isSelected"],
              "#FFFFFF",
              "#D48C45"
            ],
          },
        });

        // Add unclustered labels symbol layer with beautiful stone-beige or high contrast colors
        map.addLayer({
          id: "unclustered-label",
          type: "symbol",
          source: sourceId,
          filter: ["!", ["has", "point_count"]],
          layout: {
            "text-field": ["get", "name"],
            "text-font": ["Open Sans Regular", "Arial Unicode MS Regular"],
            "text-size": 11,
            "text-offset": [0, 1.5],
            "text-anchor": "top",
          },
          paint: {
            "text-color": [
              "case",
              ["get", "isSelected"],
              "#D48C45",
              "#1A1A1A"
            ],
            "text-halo-color": "#FFFFFF",
            "text-halo-width": 1.5,
          },
        });

        // Click handler for clusters
        map.on("click", "clusters", (e: any) => {
          const features = map.queryRenderedFeatures(e.point, {
            layers: ["clusters"],
          });
          if (!features || !features.length) return;
          const clusterId = features[0].properties.cluster_id;
          const source = map.getSource(sourceId) as any;
          if (source && source.getClusterExpansionZoom) {
            source.getClusterExpansionZoom(clusterId, (err: any, zoom: number) => {
              if (err) return;
              map.easeTo({
                center: (features[0].geometry as any).coordinates,
                zoom: Math.min(zoom, 12),
                duration: 800,
              });
            });
          }
        });

        // Click handler for single points
        map.on("click", "unclustered-point", (e: any) => {
          const features = map.queryRenderedFeatures(e.point, {
            layers: ["unclustered-point"],
          });
          if (!features || !features.length) return;
          try {
            const fort = JSON.parse(features[0].properties.fort);
            setSelectedFortId(fort.id);
            onSelectFortRef.current(fort);
          } catch (err) {
            console.error("Failed to parse clicked fort feature properties:", err);
          }
        });

        // Cursor styling on hover
        const changeCursor = () => {
          map.getCanvas().style.cursor = "pointer";
        };
        const resetCursor = () => {
          map.getCanvas().style.cursor = "";
        };

        map.on("mouseenter", "clusters", changeCursor);
        map.on("mouseleave", "clusters", resetCursor);
        map.on("mouseenter", "unclustered-point", changeCursor);
        map.on("mouseleave", "unclustered-point", resetCursor);
      } else {
        const source = map.getSource(sourceId) as any;
        if (source) {
          source.setData(geojson);
        }
      }
    };

    setupClustering();
  }, [mapLoaded, publishedForts, showAllLandmarks, selectedType, onlyUnesco, selectedFortId, setSelectedFortId, searchQuery]);

  // Pan map on external selection changes
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedFortId || !mapLoaded || mapError || !webGlSupported) return;
    const fort = publishedForts.find((f) => f.id === selectedFortId);
    if (fort) {
      // Make sure the selected fort's parent group filter is automatically enabled so the marker is visible!
      const isCurated = fort.model.url !== "";
      if (!isCurated && !showAllLandmarks) {
        setShowAllLandmarks(true);
      }

      const center = mapInstanceRef.current.getCenter();
      const dist = Math.sqrt(
        Math.pow(center.lng - fort.coordinates.lng, 2) +
        Math.pow(center.lat - fort.coordinates.lat, 2)
      );
      if (dist > 0.01) {
        mapInstanceRef.current.easeTo({
          center: [fort.coordinates.lng, fort.coordinates.lat],
          zoom: isCurated ? 8.8 : 9.5,
          duration: 800,
        });
      }
    }
  }, [selectedFortId, publishedForts, mapLoaded]);

  // Fallback Projection helper for SVG Map
  const projectCoords = (lng: number, lat: number) => {
    const width = 800;
    const height = 600;
    
    const minLng = 72.2;
    const maxLng = 81.2;
    const minLat = 15.3;
    const maxLat = 22.4;

    const x = ((lng - minLng) / (maxLng - minLng)) * width;
    const y = height - ((lat - minLat) / (maxLat - minLat)) * height;
    
    return { x, y };
  };

  const handleSvgMarkerClick = (fort: Fort) => {
    setSelectedFortId(fort.id);
    onSelectFort(fort);
  };

  // SVG Fallback Filtered List
  const svgFilteredForts = publishedForts.filter((fort) => {
    const isCurated = fort.model.url !== "";
    if (!showAllLandmarks && !isCurated) {
      return false;
    }
    if (selectedType !== "all" && fort.type !== selectedType) {
      return false;
    }
    if (onlyUnesco && !fort.unesco) {
      return false;
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      const nameMatches = fort.name.toLowerCase().includes(query);
      const districtMatches = fort.district.toLowerCase().includes(query);
      if (!nameMatches && !districtMatches) {
        return false;
      }
    }
    return true;
  });

  // SVG Fallback Renderer
  if (!webGlSupported || mapError) {
    return (
      <div className="relative w-full h-full bg-stone-beige flex flex-col justify-between overflow-hidden p-4">
        {/* Fallback Banner */}
        <div className="absolute top-4 left-4 z-10 px-4 py-2 bg-[#1A1A1A] text-stone-beige text-xs rounded border border-[#D48C45]/40 shadow-md max-w-sm flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#D48C45]" />
          <span>
            {(!webGlSupported) ? "WebGL2 not supported" : "Map server unreachable"}. Rerouting to Vector Map.
          </span>
        </div>

        {/* HUD Overlay inside SVG Map too! */}
        <div className="absolute top-16 left-4 z-20 w-64 bg-[#1A1A1A]/95 p-4 rounded-lg border border-[#D48C45]/30 text-stone-beige space-y-3 text-xs">
          <div className="text-[9px] font-mono uppercase tracking-widest text-[#D48C45] font-bold">Vector Map Controls</div>
          <div className="flex gap-1 bg-[#2A2A2A] p-0.5 rounded-lg border border-stone-beige/10">
            <button onClick={() => setShowAllLandmarks(false)} className={`flex-1 min-h-[44px] py-2 px-2.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer ${!showAllLandmarks ? "bg-[#D48C45] text-white shadow" : "text-[#B0AAA4] hover:text-stone-beige"}`}>3D ONLY</button>
            <button onClick={() => setShowAllLandmarks(true)} className={`flex-1 min-h-[44px] py-2 px-2.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer ${showAllLandmarks ? "bg-[#D48C45] text-white shadow" : "text-[#B0AAA4] hover:text-stone-beige"}`}>ALL {publishedForts.length}</button>
          </div>
          <label htmlFor="svg-unesco" className="flex items-center gap-2 cursor-pointer text-[10px] min-h-[44px] py-1 select-none">
            <input type="checkbox" checked={onlyUnesco} onChange={(e) => setOnlyUnesco(e.target.checked)} className="accent-[#D48C45] cursor-pointer w-4 h-4 rounded" id="svg-unesco" />
            <span className="font-semibold text-stone-beige/95">UNESCO Sites Only</span>
          </label>
        </div>

        {/* Dynamic Vector Map of Maharashtra */}
        <div className="flex-1 w-full max-w-4xl mx-auto flex items-center justify-center relative">
          <svg
            viewBox="0 0 800 600"
            className="w-full h-full max-h-[85vh] text-[#1A1A1A] select-none opacity-90 transition-opacity"
            aria-label="Vector Map of Maharashtra State"
          >
            {/* Ambient grid lines */}
            <g className="stroke-[#1A1A1A]/5 stroke-[0.5]" strokeDasharray="5,5">
              <line x1="100" y1="0" x2="100" y2="600" />
              <line x1="200" y1="0" x2="200" y2="600" />
              <line x1="300" y1="0" x2="300" y2="600" />
              <line x1="400" y1="0" x2="400" y2="600" />
              <line x1="500" y1="0" x2="500" y2="600" />
              <line x1="600" y1="0" x2="600" y2="600" />
              <line x1="700" y1="0" x2="700" y2="600" />
              <line x1="0" y1="100" x2="800" y2="100" />
              <line x1="0" y1="200" x2="800" y2="200" />
              <line x1="0" y1="300" x2="800" y2="300" />
              <line x1="0" y1="400" x2="800" y2="400" />
              <line x1="0" y1="500" x2="800" y2="500" />
            </g>

            {/* Simulated Maharashtra land mass */}
            <path
              d="M 120,440 L 100,410 L 80,360 L 95,290 L 125,240 L 170,180 L 250,150 L 340,110 L 410,120 L 480,95 L 530,110 L 620,130 L 710,120 L 760,160 L 780,240 L 740,290 L 680,310 L 620,320 L 530,350 L 450,420 L 320,490 L 220,530 L 140,540 L 140,490 Z"
              className="fill-stone-beige/55 stroke-[#1A1A1A]/15 stroke-2 shadow-inner"
            />

            {/* Arabian sea highlight */}
            <text x="40" y="450" className="fill-[#D48C45]/45 text-sm italic font-display tracking-widest">
              ARABIAN SEA
            </text>

            <text x="650" y="100" className="fill-[#1A1A1A]/20 text-xs font-mono">
              LAT: 15.6°N - 22.1°N
            </text>
            <text x="650" y="120" className="fill-[#1A1A1A]/20 text-xs font-mono">
              LNG: 72.6°E - 80.9°E
            </text>

            {/* Major region highlights */}
            <g className="fill-[#1A1A1A]/10 text-[10px] font-mono select-none pointer-events-none uppercase tracking-widest">
              <text x="140" y="320">Konkan Coast</text>
              <text x="320" y="240">Western Ghats (Sahyadris)</text>
              <text x="500" y="260">Deccan Plateau</text>
            </g>

            {/* Fort Interactive Markers */}
            {svgFilteredForts.map((fort) => {
              const { x, y } = projectCoords(fort.coordinates.lng, fort.coordinates.lat);
              const isSelected = selectedFortId === fort.id;
              const isCurated = fort.model.url !== "";

              return (
                <g
                  key={fort.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Fort Marker: ${fort.name}`}
                  className="cursor-pointer outline-none group focus:scale-110 transition-transform origin-center"
                  onClick={() => handleSvgMarkerClick(fort)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSvgMarkerClick(fort);
                    }
                  }}
                >
                  {/* Transparent touch target padding circle for exact 44x44px minimum touch target size */}
                  <circle
                    cx={x}
                    cy={y}
                    r="22"
                    className="fill-transparent stroke-transparent cursor-pointer pointer-events-auto"
                  />
                  {/* Subtle pulsing background behind selected pin */}
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r="16"
                      className="fill-[#D48C45]/20 stroke-[#D48C45]/40 stroke-1 animate-pulse"
                    />
                  )}

                  {/* Marker Pin */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? (isCurated ? "10" : "8") : (isCurated ? "7" : "4.5")}
                    className={`${
                      isSelected ? "fill-[#D48C45] stroke-stone-beige" : "fill-[#1A1A1A] stroke-[#D48C45]/60 group-hover:fill-[#D48C45] group-focus:fill-[#D48C45] group-focus:stroke-[#D48C45]"
                    } stroke-2 transition-all shadow`}
                  />

                  {/* Icon details inside selected marker */}
                  {isSelected && isCurated && (
                    <text
                      x={x}
                      y={y + 3}
                      textAnchor="middle"
                      className="fill-stone-beige text-[9px] pointer-events-none font-bold"
                    >
                      {fort.type === "sea" ? "⚓" : "🏰"}
                    </text>
                  )}

                  {/* Text labels beside marker */}
                  {(isSelected || isCurated) && (
                    <text
                      x={x + (isSelected ? 14 : 10)}
                      y={y + 4}
                      className={`${
                        isSelected ? "fill-[#D48C45] font-bold text-xs" : "fill-[#1A1A1A] group-hover:fill-[#D48C45] group-focus:fill-[#D48C45] group-focus:font-semibold text-[10px]"
                      } font-sans transition-colors`}
                    >
                      {fort.name}
                    </text>
                  )}

                  {/* Hover label for non-curated markers */}
                  {!isCurated && !isSelected && (
                    <g className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-150 pointer-events-none">
                      <rect
                        x={x + 10}
                        y={y - 12}
                        width={fort.name.length * 6 + 10}
                        height="18"
                        rx="4"
                        className="fill-[#1A1A1A]/95 stroke-stone-beige/20 stroke-1"
                      />
                      <text
                        x={x + 15}
                        y={y + 1}
                        className="fill-stone-beige text-[9px] font-sans"
                      >
                        {fort.name}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="w-full max-w-4xl mx-auto flex items-center justify-between text-[11px] font-mono border-t border-[#1A1A1A]/10 pt-3">
          <div className="flex gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A] border border-[#D48C45]"></span>
              Hill Fort
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A] border border-blue-400"></span>
              Sea / Island Fort
            </span>
          </div>
          <span className="text-[#1A1A1A]/50 select-none">Maharashtra Forts Fallback Vector Map</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative" id="map-view-container">
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* HUD Floating Filter Panel */}
      <div className={`absolute top-4 left-4 z-10 w-72 backdrop-blur-md p-4 space-y-3.5 select-none text-stone-beige pointer-events-auto ${TOKENS.borders.panel} ${TOKENS.shadows.epic}`}>
        <div className="flex items-center justify-between border-b border-stone-beige/10 pb-1.5">
          <span className={`${TOKENS.typography.caption} text-[#D48C45]`}>
            MAP CONTROLS
          </span>
          <span className="text-[9px] font-mono px-1.5 py-0.5 bg-black/40 rounded border border-stone-beige/15 text-[#B0AAA4] font-bold">
            {
              publishedForts.filter((f) => {
                const isCurated = f.model.url !== "";
                if (!showAllLandmarks && !isCurated) return false;
                if (selectedType !== "all" && f.type !== selectedType) return false;
                if (onlyUnesco && !f.unesco) return false;
                return true;
              }).length
            } SHOWN
          </span>
        </div>

        {/* 1. Scope Selector */}
        <div className="space-y-1">
          <label className={`${TOKENS.typography.caption} text-[#B0AAA4] block`}>
            Catalog Scope
          </label>
          <div className="flex bg-[#242424] p-0.5 rounded-lg border border-stone-beige/10">
            <button
              onClick={() => setShowAllLandmarks(false)}
              className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-[10px] font-mono font-bold rounded-md cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} ${
                !showAllLandmarks
                  ? "bg-[#D48C45] text-white shadow"
                  : "text-[#B0AAA4] hover:text-stone-beige"
              }`}
            >
              3D MODELS ONLY
            </button>
            <button
              onClick={() => setShowAllLandmarks(true)}
              className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-[10px] font-mono font-bold rounded-md cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} ${
                showAllLandmarks
                  ? "bg-[#D48C45] text-white shadow"
                  : "text-[#B0AAA4] hover:text-stone-beige"
              }`}
            >
              ALL {publishedForts.length} FORTS
            </button>
          </div>
        </div>

        {/* 2. Type Selector */}
        <div className="space-y-1">
          <label className={`${TOKENS.typography.caption} text-[#B0AAA4] block`}>
            Fortress Type
          </label>
          <div className="grid grid-cols-5 gap-1 text-[10px]">
            {(["all", "hill", "sea", "plateau", "hill-jungle"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`min-h-[44px] flex items-center justify-center py-2 px-1 text-[9px] font-mono rounded border cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} ${
                  selectedType === t
                    ? "bg-[#D48C45]/20 border-[#D48C45] text-[#D48C45] font-bold"
                    : "bg-[#242424]/60 border-stone-beige/10 text-[#B0AAA4] hover:border-stone-beige/20 hover:text-stone-beige"
                }`}
              >
                {t === "all"
                  ? "ALL"
                  : t === "hill"
                  ? "🏰 HILL"
                  : t === "sea"
                  ? "⚓ SEA"
                  : t === "plateau"
                  ? "⛰️ PLAT"
                  : "🪵 JGL"}
              </button>
            ))}
          </div>
        </div>

        {/* 3. UNESCO Toggle & Clear */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-[10px] text-stone-beige font-sans select-none min-h-[44px] py-1">
            <input
              type="checkbox"
              checked={onlyUnesco}
              onChange={(e) => setOnlyUnesco(e.target.checked)}
              className="rounded border-stone-beige/20 bg-black text-[#D48C45] focus:ring-[#D48C45]/40 w-4 h-4 cursor-pointer accent-[#D48C45]"
            />
            <span className="font-semibold text-stone-beige/95">UNESCO Sites Only (★)</span>
          </label>

          {(selectedType !== "all" || onlyUnesco || showAllLandmarks) && (
            <button
              onClick={() => {
                setSelectedType("all");
                setOnlyUnesco(false);
                setShowAllLandmarks(false);
              }}
              className={`min-h-[44px] px-3 py-2 flex items-center justify-center text-[10px] font-mono text-[#D48C45] hover:underline cursor-pointer ${TOKENS.accessibility.focusRing}`}
            >
              RESET
            </button>
          )}
        </div>
      </div>

      {/* Compass/Orientation Indicator overlays the map */}
      <div className="absolute bottom-6 left-6 z-10 p-3 bg-[#1A1A1A]/80 text-stone-beige rounded-lg border border-[#D48C45]/40 shadow-lg select-none pointer-events-none flex items-center gap-2 text-xs">
        <Compass className="w-4 h-4 text-[#D48C45] animate-spin-slow" />
        <span className="font-mono">GEOGRAPHIC ORIENTATION: NORTH UP</span>
      </div>
    </div>
  );
}
