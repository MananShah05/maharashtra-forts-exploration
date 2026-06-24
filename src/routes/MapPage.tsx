/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useMemo } from "react";
import MapView from "../components/map/MapView";
import InfoCard from "../components/ui/InfoCard";
import Hero from "../components/ui/Hero";
import FortSearch from "../components/ui/FortSearch";
import { useFortData } from "../hooks/useFortData";
import { useAppStore } from "../store/useAppStore";
import { Fort } from "../types";
import { Compass, List, ChevronRight, Map, Award, Search, X, ChevronUp, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ALL_FORTS_DIRECTORY, DirectoryFort } from "../data/allFortsList";
import { TOKENS } from "../styles/tokens";

export default function MapPage() {
  const { publishedForts } = useFortData();
  const curatedForts = useMemo(() => publishedForts.filter((f) => f.model.url !== ""), [publishedForts]);
  const selectedFortId = useAppStore((state) => state.selectedFortId);
  const setSelectedFortId = useAppStore((state) => state.setSelectedFortId);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  
  const [activeTab, useStateActiveTab] = useState<"3d" | "all">("3d");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDirectoryFort, setSelectedDirectoryFort] = useState<DirectoryFort | null>(null);

  // Allow tab changes to also clear or keep search queries depending on preference
  const setActiveTab = (tab: "3d" | "all") => {
    useStateActiveTab(tab);
  };

  const filteredCuratedForts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return curatedForts;
    return curatedForts.filter(
      (f) => f.name.toLowerCase().includes(q) || f.district.toLowerCase().includes(q)
    );
  }, [curatedForts, searchQuery]);

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return ALL_FORTS_DIRECTORY;
    return ALL_FORTS_DIRECTORY.filter((f) => f.name.toLowerCase().includes(q));
  }, [searchQuery]);

  const handleSelectFort = useCallback((fort: Fort) => {
    setSelectedFortId(fort.id);
  }, [setSelectedFortId]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0F0F0F] flex flex-col md:flex-row animate-fadeIn">
      
      {/* Desktop Unified Left Sidebar Panel (0 overlapping, clean structural containment) */}
      <div className="hidden md:flex flex-col w-[420px] h-full bg-[#1A1A1A] border-r border-[#2A2A2A] shadow-2xl z-30 shrink-0 overflow-hidden">
        {/* Sidebar Header Hero */}
        <Hero inline={true} />

        {/* Dynamic Sidebar Content */}
        <div className="flex-1 overflow-hidden flex flex-col relative min-h-0">
          <AnimatePresence mode="wait">
            {!selectedFortId ? (
              <motion.div
                key="catalog"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col p-4 overflow-hidden min-h-0"
              >
                {/* Collapsible Hero Summary section */}
                <div className="rounded-xl bg-gradient-to-br from-[#4A2015] via-[#2A1510] to-[#1A1A1A] border border-[#D48C45]/20 mb-3 shrink-0 overflow-hidden">
                  <div 
                    onClick={() => setSummaryOpen(!summaryOpen)}
                    className="flex items-center justify-between p-3 cursor-pointer select-none hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#D48C45] animate-spin-slow" />
                      <span className="text-[10px] font-mono text-[#D48C45] uppercase tracking-widest block font-semibold">
                        Interactive Heritage Explorer
                      </span>
                    </div>
                    {summaryOpen ? (
                      <ChevronUp className="w-4 h-4 text-stone-beige/50" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-beige/50" />
                    )}
                  </div>

                  <AnimatePresence initial={false}>
                    {summaryOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="px-3.5 pb-3.5 border-t border-[#D48C45]/15 pt-3 space-y-2.5"
                      >
                        <h2 className="text-xl font-display font-bold text-[#E6E1DC] tracking-tight">
                          Maharashtra Forts
                        </h2>
                        <p className="text-xs text-[#B0AAA4] leading-relaxed font-sans">
                          Explore the legendary fortifications of the Sahyadris and Konkan coast built and reinforced by Chhatrapati Shivaji Maharaj.
                        </p>
                        <div className="flex items-center gap-1.5 text-[9px] font-mono text-[#D48C45] bg-[#D48C45]/10 px-2 py-1 rounded border border-[#D48C45]/15 w-fit">
                          <span>SELECT A FORTRESS TO BEGIN</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Master Search Component */}
                <FortSearch
                  value={searchQuery}
                  onChange={setSearchQuery}
                  resultCount={activeTab === "3d" ? filteredCuratedForts.length : filteredDirectory.length}
                  totalCount={activeTab === "3d" ? curatedForts.length : ALL_FORTS_DIRECTORY.length}
                />

                {/* Segmented Tab Switcher */}
                <div className="flex bg-[#242424] p-1 rounded-xl border border-[#3A3A3A] mb-3 shrink-0">
                  <button
                    onClick={() => setActiveTab("3d")}
                    className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-xs font-mono font-bold rounded-lg ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer ${
                      activeTab === "3d"
                        ? "bg-laterite text-white shadow"
                        : "text-stone-beige/60 hover:text-stone-beige"
                    }`}
                  >
                    3D EXPLORERS
                  </button>
                  <button
                    onClick={() => setActiveTab("all")}
                    className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-xs font-mono font-bold rounded-lg ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer ${
                      activeTab === "all"
                        ? "bg-laterite text-white shadow"
                        : "text-stone-beige/60 hover:text-stone-beige"
                    }`}
                  >
                    ALL FORTS INDEX
                  </button>
                </div>

                {activeTab === "3d" ? (
                  <>
                    <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-2 mb-3 shrink-0">
                      <span className="text-[10px] font-mono text-[#E6E1DC]/65 uppercase tracking-widest font-semibold">
                        Interactive 3D Catalogs ({filteredCuratedForts.length} Flagship Forts)
                      </span>
                    </div>

                    {/* Scrollable Fort Catalog */}
                    <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-0">
                      {filteredCuratedForts.map((fort) => (
                        <button
                          key={fort.id}
                          onClick={() => handleSelectFort(fort)}
                          className={`w-full text-left p-3 rounded-xl bg-[#242424] border border-[#3A3A3A] hover:border-[#D48C45]/40 hover:bg-[#2A2A2A] flex items-center justify-between group cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{fort.type === "sea" ? "⚓" : "🏰"}</span>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h4 className="font-semibold text-sm group-hover:text-[#D48C45] transition-colors text-stone-beige">
                                  {fort.name}
                                </h4>
                                {fort.unesco && (
                                  <span className="px-1.5 py-0.5 bg-amber-500/15 text-amber-500 rounded text-[8px] font-bold font-mono tracking-wider border border-amber-500/30 flex items-center gap-0.5" title="UNESCO World Heritage Site">
                                    ★ UNESCO
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-[#B0AAA4] block">
                                {fort.district} District · {fort.type}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-stone-beige/30 group-hover:text-[#D48C45] group-hover:translate-x-0.5 transition-all" />
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Directory list grouped by alphabet */}
                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
                      {searchQuery === "" && (
                        <div className="p-3 bg-[#D48C45]/5 rounded-xl border border-[#D48C45]/15 text-[10px] text-[#B0AAA4] leading-relaxed mb-2 font-sans">
                          <span className="font-semibold text-[#D48C45]">2025 World Heritage Recognition:</span> In 2025, <span className="text-[#D48C45] font-semibold">11 critical Maratha fortifications</span> were recognized as a UNESCO World Heritage Site under the designation <span className="italic font-medium">Maratha Military Landscapes of India</span>. Explore the comprehensive directory below!
                        </div>
                      )}
 
                      {(() => {
                        if (filteredDirectory.length === 0) {
                          return (
                            <div className="text-center py-8 text-xs text-stone-beige/40 font-mono">
                              NO FORTS MATCHED SEARCH
                            </div>
                          );
                        }
 
                        // Group by starting letter
                        const groups: { [key: string]: DirectoryFort[] } = {};
                        filteredDirectory.forEach(f => {
                          const letter = f.letter;
                          if (!groups[letter]) groups[letter] = [];
                          groups[letter].push(f);
                        });
 
                        return Object.keys(groups).sort().map(letter => (
                          <div key={letter} className="space-y-1.5">
                            <div className="text-[10px] font-mono text-[#D48C45] font-bold tracking-widest border-b border-[#2A2A2A] pb-1 uppercase">
                              Section {letter}
                            </div>
                            <div className="grid grid-cols-1 gap-1.5">
                              {groups[letter].map((df, idx) => {
                                // Find if we have a matching pilot 3D fort
                                const matchingPilot = publishedForts.find(p => p.name.toLowerCase() === df.name.toLowerCase() || p.id === df.name.toLowerCase().replace(" fort", "").replace(" (devgiri)", "").trim());
                                
                                return (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      if (matchingPilot) {
                                        handleSelectFort(matchingPilot);
                                      } else {
                                        setSelectedDirectoryFort(df);
                                      }
                                    }}
                                    className={`w-full text-left py-3 px-3.5 min-h-[44px] rounded-lg bg-[#242424]/40 border border-[#2A2A2A] hover:border-laterite/30 hover:bg-[#242424] flex items-center justify-between group cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing}`}
                                  >
                                    <div className="flex items-center gap-2 max-w-[80%]">
                                      <span className="text-xs group-hover:text-laterite transition-colors font-medium text-stone-beige/90 truncate">
                                        {df.name}
                                      </span>
                                      {df.isUnesco && (
                                        <span className="px-1 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[7.5px] font-bold font-mono tracking-wider rounded flex-shrink-0" title="UNESCO World Heritage Site">
                                          ★ UNESCO
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[9px] font-mono text-stone-beige/30 group-hover:text-laterite transition-colors">
                                      {matchingPilot ? "VIEW 3D →" : "INFO ℹ"}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col overflow-hidden min-h-0"
              >
                <InfoCard inline={true} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* On Mobile, float elements with defensive safety space (mutually exclusive) */}
      <div className="md:hidden">
        {/* Floating Hero - Only shown if no fort is active, avoiding overlaps */}
        {!selectedFortId && (
          <Hero onOpenCatalog={() => setSidebarOpen(true)} inline={false} />
        )}
        {/* Floating Mobile InfoCard - Slides up from bottom when active */}
        {selectedFortId && (
          <InfoCard inline={false} />
        )}
      </div>

      <main className="flex-1 h-full relative" aria-label="Interactive Map Zone">
        <MapView searchQuery={searchQuery} onSelectFort={handleSelectFort} />
      </main>

      {/* Slide-out Sidebar Drawer for Mobile View */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#0F0F0F]/80 z-45 md:hidden"
            />
            {/* Sidebar content */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-[#1A1A1A] text-[#E6E1DC] border-l border-[#2A2A2A] z-50 p-5 shadow-2xl flex flex-col md:hidden"
            >
              <div className="flex justify-between items-center border-b border-[#2A2A2A] pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Map className="w-5 h-5 text-[#D48C45]" />
                  <h3 className="font-display font-semibold text-lg text-stone-beige">Fort Catalog</h3>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="w-11 h-11 flex items-center justify-center rounded-xl border border-[#2A2A2A] hover:bg-[#242424] text-stone-beige hover:text-[#D48C45] transition-all focus:outline-none focus:ring-2 focus:ring-[#D48C45] cursor-pointer"
                  aria-label="Close catalog drawer"
                >
                  ✕
                </button>
              </div>

              {/* Mobile Search Component */}
              <div className="mb-4">
                <FortSearch
                  value={searchQuery}
                  onChange={setSearchQuery}
                  resultCount={activeTab === "3d" ? filteredCuratedForts.length : filteredDirectory.length}
                  totalCount={activeTab === "3d" ? curatedForts.length : ALL_FORTS_DIRECTORY.length}
                />
              </div>

              {/* Segmented Tab Switcher (Mobile) */}
              <div className="flex bg-[#242424] p-1 rounded-xl border border-[#3A3A3A] mb-3 shrink-0">
                <button
                  onClick={() => setActiveTab("3d")}
                  className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-xs font-mono font-bold rounded-lg cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} ${
                    activeTab === "3d"
                      ? "bg-laterite text-white shadow"
                      : "text-stone-beige/60 hover:text-stone-beige"
                  }`}
                >
                  3D EXPLORERS
                </button>
                <button
                  onClick={() => setActiveTab("all")}
                  className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-xs font-mono font-bold rounded-lg cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} ${
                    activeTab === "all"
                      ? "bg-laterite text-white shadow"
                      : "text-stone-beige/60 hover:text-stone-beige"
                  }`}
                >
                  ALL INDEX
                </button>
              </div>

              {activeTab === "3d" ? (
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {filteredCuratedForts.map((fort) => (
                    <button
                      key={fort.id}
                      onClick={() => {
                        handleSelectFort(fort);
                        setSidebarOpen(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl bg-[#242424] border border-[#3A3A3A] hover:border-[#D48C45]/30 hover:bg-[#2A2A2A] flex items-center justify-between cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing}`}
                    >
                      <div className="flex items-center gap-2.5 max-w-[85%]">
                        <span className="text-base">{fort.type === "sea" ? "⚓" : "🏰"}</span>
                        <div>
                          <div className="flex items-center gap-1">
                            <h4 className="font-semibold text-sm text-stone-beige truncate">{fort.name}</h4>
                            {fort.unesco && (
                              <span className="px-1 py-0.5 bg-amber-500/10 text-amber-500 rounded text-[7px] font-mono font-bold border border-amber-500/20">
                                UNESCO
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-[#B0AAA4] block">
                            {fort.district} · {fort.type}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-stone-beige/30" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                  <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                    {(() => {
                      if (filteredDirectory.length === 0) {
                        return (
                          <div className="text-center py-6 text-xs text-stone-beige/40 font-mono">
                            NO MATCHES FOUND
                          </div>
                        );
                      }

                      // Group by letter
                      const groups: { [key: string]: DirectoryFort[] } = {};
                      filteredDirectory.forEach(f => {
                        const letter = f.letter;
                        if (!groups[letter]) groups[letter] = [];
                        groups[letter].push(f);
                      });

                      return Object.keys(groups).sort().map(letter => (
                        <div key={letter} className="space-y-1.5">
                          <div className="text-[9px] font-mono text-[#D48C45] font-bold tracking-widest border-b border-[#2A2A2A] pb-0.5 uppercase">
                            {letter}
                          </div>
                          <div className="grid grid-cols-1 gap-1">
                            {groups[letter].map((df, idx) => {
                              const matchingPilot = publishedForts.find(p => p.name.toLowerCase() === df.name.toLowerCase() || p.id === df.name.toLowerCase().replace(" fort", "").replace(" (devgiri)", "").trim());
                              
                              return (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    if (matchingPilot) {
                                      handleSelectFort(matchingPilot);
                                      setSidebarOpen(false);
                                    } else {
                                      setSelectedDirectoryFort(df);
                                      // On mobile, keep drawer open so backdrop of modal doesn't break flow, or close it
                                      setSidebarOpen(false);
                                    }
                                  }}
                                  className={`w-full text-left py-3 px-3.5 min-h-[44px] rounded-lg bg-[#242424]/40 border border-[#2A2A2A] hover:bg-[#242424] flex items-center justify-between cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing}`}
                                >
                                  <div className="flex items-center gap-1.5 max-w-[80%]">
                                    <span className="text-xs text-stone-beige/90 truncate">{df.name}</span>
                                    {df.isUnesco && (
                                      <span className="px-1 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[6.5px] font-mono font-bold rounded">
                                        ★
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[8px] font-mono text-laterite">
                                    {matchingPilot ? "3D" : "INFO"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Alphabetical directory fort details popup */}
      <AnimatePresence>
        {selectedDirectoryFort && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDirectoryFort(null)}
              className="fixed inset-0 bg-[#0F0F0F]/90 z-50 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <div className="fixed inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="w-full max-w-md bg-[#1A1A1A] border border-[#3A3A3A] rounded-2xl p-6 shadow-2xl relative pointer-events-auto"
              >
                {/* Header Close button */}
                <button
                  onClick={() => setSelectedDirectoryFort(null)}
                  className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center bg-[#242424] hover:bg-[#2A2A2A] text-stone-beige hover:text-[#D48C45] rounded-full border border-stone-beige/10 transition-all focus:outline-none focus:ring-2 focus:ring-[#D48C45] cursor-pointer"
                >
                  ✕
                </button>

                <div className="space-y-5">
                  <div>
                    <span className="text-[10px] font-mono text-[#D48C45] uppercase tracking-widest block mb-1 font-bold">
                      Section {selectedDirectoryFort.letter} · Historical Landmark
                    </span>
                    <h3 className="text-2xl font-serif font-bold text-stone-beige leading-tight">
                      {selectedDirectoryFort.name}
                    </h3>
                  </div>

                  {selectedDirectoryFort.isUnesco && (
                    <div className="p-4 bg-amber-500/10 rounded-xl border border-amber-500/30 flex items-start gap-3">
                      <Award className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-mono text-amber-500 uppercase tracking-wider block font-bold">
                          UNESCO World Heritage Designation
                        </span>
                        <span className="text-xs text-[#E6E1DC] leading-relaxed block mt-1">
                          Officially inscribed in 2025 as part of the <span className="text-amber-400 font-semibold font-sans">Maratha Military Landscapes of India</span>, validating its international military-architectural value.
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 bg-[#242424]/40 p-4 rounded-xl border border-[#2A2A2A] text-xs leading-relaxed text-[#B0AAA4] font-sans">
                    <p>
                      {selectedDirectoryFort.name} is a vital part of the extensive defensive landscape of Maharashtra, situated in the Western Ghats (Sahyadris) or Konkan shoreline.
                    </p>
                    {selectedDirectoryFort.locationDetails && (
                      <div className="pt-2.5 border-t border-[#3A3A3A] text-[11px] font-mono text-[#D48C45] flex items-center gap-1.5">
                        <span>ℹ {selectedDirectoryFort.locationDetails}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 bg-laterite/5 rounded-xl border border-laterite/20 text-[11px] text-[#B0AAA4] italic text-center">
                    "This fort's high-fidelity 3D model and drone terrain rendering is currently in our catalog's modeling pipeline."
                  </div>

                  <button
                    onClick={() => setSelectedDirectoryFort(null)}
                    className="w-full min-h-[44px] flex items-center justify-center py-3 bg-[#242424] hover:bg-[#2A2A2A] text-stone-beige hover:text-laterite font-mono text-xs uppercase tracking-widest font-bold rounded-xl border border-[#3A3A3A] transition-all focus:outline-none focus:ring-2 focus:ring-laterite cursor-pointer"
                  >
                    Close Landmark Sheet
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
