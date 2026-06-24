/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from "react";
import { useAppStore } from "../../store/useAppStore";
import { Hotspot } from "../../types";
import { motion, AnimatePresence } from "motion/react";
import { X, Landmark, Trophy, Info } from "lucide-react";
import NarrationPlayer from "./NarrationPlayer";
import LanguageToggle from "./LanguageToggle";
import { trackEvent } from "../../utils/analytics";
import { TOKENS } from "../../styles/tokens";

interface HotspotPanelProps {
  hotspot: Hotspot;
  onClose: () => void;
}

export default function HotspotPanel({ hotspot, onClose }: HotspotPanelProps) {
  const activeLanguage = useAppStore((state) => state.language);
  const markHotspotAsVisited = useAppStore((state) => state.markHotspotAsVisited);
  const selectedFortId = useAppStore((state) => state.selectedFortId);
  const panelRef = useRef<HTMLDivElement>(null);

  // Auto-mark as visited on mount
  useEffect(() => {
    if (hotspot) {
      markHotspotAsVisited(hotspot.id);
    }
  }, [hotspot, markHotspotAsVisited]);

  // Track hotspot opened event
  useEffect(() => {
    if (hotspot) {
      trackEvent("hotspot_opened", {
        fortId: selectedFortId || "",
        hotspotId: hotspot.id,
        hotspotTitle: hotspot.title,
        language: activeLanguage,
      });
    }
  }, [hotspot.id, selectedFortId, activeLanguage]);

  // Escape key support to dismiss panel (A11y rule)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Focus close button on mount for quick keyboard dismiss
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    }
  }, [hotspot]);

  // Get localized audio file if exists (FR-6 fallback logic)
  const getAudioSource = (): string => {
    if (!hotspot.audio) return "";
    
    // Check if the currently selected language is supported by this hotspot's audio track
    const langSrc = hotspot.audio[activeLanguage];
    if (langSrc) return langSrc;

    // Fallback silently to English audio
    return hotspot.audio.en || "";
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={panelRef}
        id="hotspot-details-panel"
        role="dialog"
        aria-labelledby="hotspot-panel-title"
        initial={{ x: "100%", y: 0, opacity: 0 }}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={{ x: "100%", y: 0, opacity: 0 }}
        transition={{ type: "spring", damping: 24, stiffness: 150 }}
        className={`fixed bottom-0 right-0 w-full md:bottom-6 md:right-6 md:w-[420px] text-[#E6E1DC] z-40 max-h-[75vh] md:max-h-[calc(100vh-140px)] flex flex-col overflow-hidden ${TOKENS.borders.panel}`}
      >
        {/* Panel Header */}
        <div className="p-5 border-b border-[#2A2A2A] flex items-start justify-between bg-[#1A1A1A]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#242424] text-stone-beige rounded-xl border border-[#3A3A3A]">
              <Landmark className="w-5 h-5 text-[#D48C45]" />
            </div>
            <div>
              <span className={`${TOKENS.typography.caption} text-[#D48C45] block`}>
                HISTORICAL HOTSPOT
              </span>
              <h3 id="hotspot-panel-title" className="text-lg font-display font-bold text-stone-beige tracking-tight">
                {hotspot.title}
              </h3>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            onClick={onClose}
            className={`w-11 h-11 flex items-center justify-center rounded-xl border border-[#2A2A2A] hover:bg-[#242424] text-stone-beige hover:text-[#D48C45] ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer`}
            aria-label="Close hotspot panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Panel Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Detailed Historical Narrative */}
          <div className="space-y-1.5">
            <span className={`${TOKENS.typography.caption} text-stone-beige/50 block`}>
              Sourced Narrative
            </span>
            <p className={TOKENS.typography.body}>
              {hotspot.description}
            </p>
          </div>

          {/* Narration language control */}
          {hotspot.audio && (
            <div className="py-2.5 border-t border-b border-[#2A2A2A]">
              <LanguageToggle availableLanguages={hotspot.audio} />
            </div>
          )}

          {/* Narration player engine */}
          <div className="pt-2">
            <NarrationPlayer
              text={hotspot.description}
              audioSrc={getAudioSource()}
              lang={activeLanguage}
              onComplete={() => {
                trackEvent("narration_completed", {
                  fortId: selectedFortId || "",
                  hotspotId: hotspot.id,
                  hotspotTitle: hotspot.title,
                  language: activeLanguage,
                });
              }}
            />
          </div>
        </div>

        {/* Panel Footer */}
        <div className="px-5 py-3.5 bg-[#1A1A1A] border-t border-[#2A2A2A] flex items-center gap-2 text-[10px] font-mono text-[#B0AAA4]">
          <Info className="w-3.5 h-3.5 text-[#D48C45]" />
          <span>Verified historical claim. Source citations in details.</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
