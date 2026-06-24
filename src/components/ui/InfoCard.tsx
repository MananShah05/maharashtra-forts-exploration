/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../../store/useAppStore";
import { useFortData } from "../../hooks/useFortData";
import { motion, AnimatePresence } from "motion/react";
import { X, Calendar, User, Shield, Compass, Navigation, ArrowRight, Award } from "lucide-react";
import { TOKENS } from "../../styles/tokens";
import ImageCarousel from "./ImageCarousel";

interface InfoCardProps {
  inline?: boolean;
}

export default function InfoCard({ inline = false }: InfoCardProps) {
  const navigate = useNavigate();
  const selectedFortId = useAppStore((state) => state.selectedFortId);
  const setSelectedFortId = useAppStore((state) => state.setSelectedFortId);
  const { getFortById } = useFortData();

  const fort = selectedFortId ? getFortById(selectedFortId) : null;
  const cardRef = useRef<HTMLDivElement>(null);

  // Close card when pressing Escape (Accessibility rule)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedFortId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setSelectedFortId]);

  // Focus the close button on mount and restore focus to the triggering element on close/unmount (WCAG 2.1)
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (fort) {
      const prevActiveElement = document.activeElement as HTMLElement;
      
      // Determine if the previously active element is already inside this dialog
      const isInsideCard = cardRef.current?.contains(prevActiveElement) || 
                           prevActiveElement?.id === "fort-info-card" || 
                           prevActiveElement?.closest("#fort-info-card");
      
      const timer = setTimeout(() => {
        if (closeButtonRef.current) {
          closeButtonRef.current.focus();
        }
      }, 50);

      return () => {
        clearTimeout(timer);
        if (prevActiveElement && !isInsideCard && typeof prevActiveElement.focus === "function") {
          prevActiveElement.focus();
        }
      };
    }
  }, [fort]);

  if (!fort) return null;

  const handleExplore = () => {
    setSelectedFortId(null); // Clear selected state so map returns to neutral
    navigate(`/fort/${fort.id}`);
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={cardRef}
        id="fort-info-card"
        role="dialog"
        aria-labelledby="fort-title"
        aria-describedby="fort-desc"
        initial={inline ? { opacity: 0, x: -30 } : { y: 100, opacity: 0 }}
        animate={inline ? { opacity: 1, x: 0 } : { y: 0, opacity: 1 }}
        exit={inline ? { opacity: 0, x: -30 } : { y: 100, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 180 }}
        className={
          inline
            ? "w-full flex-1 flex flex-col overflow-hidden bg-transparent text-[#E6E1DC]"
            : `fixed bottom-0 left-0 w-full md:bottom-auto md:top-24 md:left-6 md:w-[420px] text-[#E6E1DC] z-40 max-h-[80vh] md:max-h-[calc(100vh-140px)] flex flex-col overflow-hidden ${TOKENS.borders.panel}`
        }
      >
        {/* Card Header & Images */}
        <div className="relative h-44 w-full overflow-hidden bg-basalt">
          <ImageCarousel
            photos={fort.photos || []}
            alt={fort.name}
            fallbackIcon={<Shield className="w-12 h-12" />}
          />
          {/* Subtle overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-basalt via-basalt/25 to-transparent pointer-events-none"></div>

          {/* District badge */}
          <div className="absolute top-4 left-4 px-2.5 py-1 bg-laterite text-basalt font-mono text-[10px] uppercase tracking-wider rounded-md border border-white/10 font-bold">
            {fort.district} District
          </div>

          {/* Close button */}
          <button
            ref={closeButtonRef}
            onClick={() => setSelectedFortId(null)}
            className={`absolute top-4 right-4 w-11 h-11 flex items-center justify-center bg-basalt/85 text-stone-beige hover:text-[#D48C45] rounded-full border border-stone-beige/10 hover:bg-basalt ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer`}
            aria-label="Close details panel"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Floating title inside image zone */}
          <div className="absolute bottom-4 left-4 right-4">
            <span className="text-[10px] font-mono font-medium text-laterite uppercase tracking-widest block mb-0.5">
              {fort.type} FORT {!fort.model.url ? " · 3D PROCEDURAL RECONSTRUCTION" : " · CURATED MODEL"}
            </span>
            <h2
              id="fort-title"
              className={`${TOKENS.typography.headingLg} truncate`}
            >
              {fort.name}
            </h2>
          </div>
        </div>

        {/* Card Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {fort.unesco && (
            <div className="p-3.5 bg-amber-500/10 rounded-xl border border-amber-500/30 flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono text-amber-500 uppercase tracking-wider block font-bold">
                  UNESCO World Heritage Site
                </span>
                <span className="text-xs text-[#E6E1DC] leading-snug block mt-0.5">
                  Recognized in 2025 as part of the <span className="text-amber-400 font-semibold">Maratha Military Landscapes of India</span>.
                </span>
              </div>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-[#242424] rounded-xl border border-[#3A3A3A] flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#D48C45] shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] font-mono text-stone-beige/50 uppercase tracking-wider block">Historical Era</span>
                <span className="text-xs font-semibold text-stone-beige tracking-tight line-clamp-2">{fort.era}</span>
              </div>
            </div>

            <div className="p-3 bg-[#242424] rounded-xl border border-[#3A3A3A] flex items-start gap-2.5">
              <User className="w-4 h-4 text-[#D48C45] shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] font-mono text-[#B0AAA4] uppercase tracking-wider block">Key Architect</span>
                <span className="text-xs font-semibold text-stone-beige tracking-tight line-clamp-2">{fort.builder}</span>
              </div>
            </div>
          </div>

          {/* Description Block */}
          <div className="space-y-2">
            <h3 className={`${TOKENS.typography.caption} text-[#D48C45] block`}>Historical Summary</h3>
            <p id="fort-desc" className={TOKENS.typography.body}>
              {fort.summary}
            </p>
          </div>

          {/* Quick Stats list */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-stone-beige/50 font-mono">Geographic coordinates</span>
              <span className="font-mono text-[#B0AAA4] flex items-center gap-1">
                <Navigation className="w-3 h-3 text-[#D48C45]" />
                {fort.coordinates.lat.toFixed(4)}°N, {fort.coordinates.lng.toFixed(4)}°E
              </span>
            </div>
            {fort.elevationM && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-beige/50 font-mono">Approx. elevation</span>
                <span className="font-mono text-[#B0AAA4] flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[#D48C45]" />
                  {fort.elevationM} meters ASL
                </span>
              </div>
            )}
            <div className="flex justify-between items-center text-xs">
              <span className="text-stone-beige/50 font-mono">Primary material</span>
              <span className="font-sans text-xs font-medium text-[#B0AAA4]">
                {fort.type === "sea" ? "Laterite & Lead alloy" : "Basalt rock cut"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 bg-[#1A1A1A] border-t border-[#2A2A2A] flex gap-3">
          <button
            onClick={handleExplore}
            className={`flex-1 py-3.5 px-4 bg-[#D48C45] hover:bg-[#D48C45]/90 text-stone-beige hover:text-white font-mono text-xs uppercase tracking-widest font-bold rounded-lg flex items-center justify-center gap-2 ${TOKENS.shadows.glow} ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer`}
          >
            <span>Enter 3D Exploration</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
