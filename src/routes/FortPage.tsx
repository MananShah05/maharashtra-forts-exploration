/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useFortData } from "../hooks/useFortData";
import { useAppStore } from "../store/useAppStore";
import { Hotspot, Fort } from "../types";
import FortScene from "../components/fort-scene/FortScene";
import HotspotPanel from "../components/ui/HotspotPanel";
import ImageCarousel from "../components/ui/ImageCarousel";
import { ArrowLeft, Landmark, BookOpen, MapPin, Eye, Volume2, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { trackEvent } from "../utils/analytics";

export default function FortPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getFortById } = useFortData();
  const setIsSceneLoading = useAppStore((state) => state.setIsSceneLoading);
  const resetVisitedHotspots = useAppStore((state) => state.resetVisitedHotspots);

  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);
  const [webGlSupported, setWebGlSupported] = useState(true);

  const fort = id ? getFortById(id) : null;

  // 1. Detect WebGL2 support on mount
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const supports = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
      setWebGlSupported(supports);
    } catch (e) {
      setWebGlSupported(false);
    }
  }, []);

  const setSelectedFortId = useAppStore((state) => state.setSelectedFortId);
  const loadStartTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    loadStartTimeRef.current = Date.now();
  }, [id]);

  // 2. Set Zustand loading state
  useEffect(() => {
    setIsSceneLoading(true);
    if (id) {
      setSelectedFortId(id);
    }
    // Reset visited hotspots history when entering a new scene
    resetVisitedHotspots();
    
    const timer = setTimeout(() => {
      setIsSceneLoading(false);
      // Track scene loaded for editorial/fallback view
      if (!webGlSupported && fort) {
        const loadTimeMs = Date.now() - loadStartTimeRef.current;
        trackEvent("fort_scene_loaded", {
          fortId: fort.id,
          fortName: fort.name,
          loadTimeMs,
          devicePixelRatio: window.devicePixelRatio,
        });
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [id, setIsSceneLoading, resetVisitedHotspots, setSelectedFortId, webGlSupported, fort]);

  if (!fort) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#0F0F0F] text-[#E6E1DC] p-6">
        <div className="p-4 bg-[#D48C45]/10 text-[#D48C45] rounded-full border border-[#D48C45]/20 mb-4 animate-bounce">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-display font-semibold tracking-tight text-stone-beige mb-2">
          Fort Not Found
        </h2>
        <p className="text-sm text-[#B0AAA4] text-center max-w-sm mb-6 leading-relaxed">
          The requested fortress is either outside the 20-fort pilot catalog or remains under historical research.
        </p>
        <button
          onClick={() => navigate("/")}
          className="min-h-[44px] px-5 bg-[#D48C45] hover:bg-[#D48C45]/90 text-stone-beige font-mono text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#D48C45] cursor-pointer font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Maharashtra Map</span>
        </button>
      </div>
    );
  }

  const handleSelectHotspot = (hotspot: Hotspot | null) => {
    setActiveHotspot(hotspot);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-basalt flex flex-col">
      {/* HUD Exit/Back Button - Always reachable */}
      <div className="absolute top-4 left-4 z-30 pointer-events-auto">
        <button
          onClick={() => navigate("/")}
          className="min-h-[44px] px-4 py-2.5 bg-[#1A1A1A]/90 hover:bg-[#242424] text-[#E6E1DC] hover:text-[#D48C45] rounded-xl border border-[#2A2A2A] shadow-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#D48C45] flex items-center justify-center gap-2 max-w-xs backdrop-blur-md cursor-pointer"
          aria-label="Exit exploration and return to map"
        >
          <ArrowLeft className="w-4 h-4 text-[#D48C45]" />
          <span className="text-xs font-mono uppercase tracking-widest font-semibold pr-1">Exit</span>
        </button>
      </div>

      {/* Floating Info Header (Top-Right HUD overlay) */}
      <div className="absolute top-4 right-4 z-25 pointer-events-none hidden md:flex flex-col items-end gap-1">
        <div className="px-4 py-2.5 bg-[#1A1A1A]/90 text-stone-beige border border-[#2A2A2A] shadow-lg rounded-xl max-w-sm backdrop-blur-md flex flex-col items-end">
          <span className="text-[9px] font-mono text-[#D48C45] uppercase tracking-widest leading-none mb-1">
            Now Exploring
          </span>
          <h1 className="text-lg font-display font-bold leading-none mb-0.5">
            {fort.name}
          </h1>
          <span className="text-[10px] font-mono text-stone-beige/50">
            {fort.district} District · {fort.era}
          </span>
        </div>
      </div>

      {/* Primary Canvas or Graceful Fallback Container */}
      <main className="flex-1 w-full h-full relative" aria-label={`3D Explorer viewport for ${fort.name}`}>
        {webGlSupported ? (
          /* High-Fidelity 3D Scene Viewport */
          <FortScene
            fort={fort}
            activeHotspot={activeHotspot}
            onSelectHotspot={handleSelectHotspot}
          />
        ) : (
          /* Graceful Editorial Fallback Viewport (For restricted iframe/offline/low-end systems) */
          <div className="w-full h-full bg-[#0F0F0F] text-[#E6E1DC] overflow-y-auto p-6 md:p-12">
            <div className="max-w-4xl mx-auto pt-24 md:pt-16 space-y-10">
              
              {/* Fallback alert banner */}
              <div className="p-4 bg-[#D48C45]/10 text-[#D48C45] rounded-xl border border-[#D48C45]/20 flex items-center gap-3">
                <Eye className="w-5 h-5 shrink-0" />
                <p className="text-xs font-sans leading-relaxed">
                  <strong>WebGL hardware acceleration unavailable</strong>. Loading high-performance editorial layout. You can still inspect all historical hotspots and listen to audio narration.
                </p>
              </div>

              {/* Title & Metadata Block */}
              <div className="space-y-3">
                <span className="text-xs font-mono text-[#D48C45] uppercase tracking-widest font-semibold block">
                  Fortress Catalog Profile
                </span>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-stone-beige tracking-tight">
                  {fort.name}
                </h1>
                <p className="text-md text-[#B0AAA4] italic">
                  {fort.district} District · Built/Renovated by {fort.builder}
                </p>
              </div>

              {/* Hero Photo & Info split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Hero Photo Card */}
                <div className="h-64 md:h-80 rounded-2xl overflow-hidden shadow-xl border border-[#2A2A2A] bg-basalt">
                  <ImageCarousel
                    photos={fort.photos || []}
                    alt={fort.name}
                    fallbackIcon={<Landmark className="w-16 h-16" />}
                  />
                </div>

                {/* Main historical thesis card */}
                <div className="p-6 bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl shadow-md flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[#D48C45]">
                      <BookOpen className="w-4 h-4" />
                      <span className="text-[10px] font-mono uppercase tracking-widest font-semibold">Historical Overview</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#B0AAA4] font-sans">
                      {fort.history}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#2A2A2A] mt-4 text-[11px] font-mono text-stone-beige/50 space-y-1">
                    <div>ERA: {fort.era}</div>
                    <div>TYPE: {fort.type} fortification</div>
                    {fort.elevationM && <div>ALTITUDE: {fort.elevationM}m ASL</div>}
                  </div>
                </div>
              </div>

              {/* Interactive Fallback Hotspot Directory */}
              {fort.hotspots.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-[#2A2A2A]">
                  <h2 className="text-lg font-display font-bold text-stone-beige flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#D48C45]" />
                    <span>Explore Historical Landmarks ({fort.hotspots.length})</span>
                  </h2>
                  <p className="text-xs text-[#B0AAA4] leading-relaxed max-w-xl">
                    Select a landmark below to inspect its unique historical defense mechanisms, hear professional audio narration, and explore the heritage details.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {fort.hotspots.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => handleSelectHotspot(h)}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group focus:outline-none cursor-pointer ${
                          activeHotspot?.id === h.id
                            ? "bg-[#D48C45] text-white border-[#D48C45] shadow-lg font-bold"
                            : "bg-[#242424] hover:bg-[#2A2A2A] text-stone-beige border-[#3A3A3A] hover:border-[#D48C45]/30"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`p-2 rounded-lg ${
                            activeHotspot?.id === h.id ? "bg-[#1A1A1A] text-white" : "bg-[#D48C45]/10 text-[#D48C45]"
                          }`}>
                            <Volume2 className="w-4 h-4" />
                          </span>
                          <div>
                            <h4 className="font-semibold text-sm leading-snug">{h.title}</h4>
                            <span className={`text-[10px] font-mono leading-none ${
                              activeHotspot?.id === h.id ? "text-white/60" : "text-[#B0AAA4]/60"
                            }`}>
                              Interactive narration available
                            </span>
                          </div>
                        </div>
                        <span className="text-xs opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">➔</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Source citations lists */}
              <div className="pt-6 border-t border-[#2A2A2A] space-y-3">
                <h3 className="text-xs font-mono text-[#D48C45] uppercase tracking-widest font-semibold">
                  Primary Research Citations
                </h3>
                <ul className="list-disc pl-5 text-xs text-[#B0AAA4] space-y-1">
                  {fort.sources.map((source, idx) => (
                    <li key={`source-${idx}`} className="leading-relaxed">
                      {source}
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>
        )}
      </main>

      {/* Slide-in details overlay for chosen hotspot */}
      {activeHotspot && (
        <HotspotPanel
          hotspot={activeHotspot}
          onClose={() => handleSelectHotspot(null)}
        />
      )}
    </div>
  );
}
