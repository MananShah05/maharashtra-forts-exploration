/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Landmark, Compass, ChevronUp, ChevronDown, Sparkles, List } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TOKENS } from "../../styles/tokens";

interface HeroProps {
  onOpenCatalog?: () => void;
  inline?: boolean;
}

export default function Hero({ onOpenCatalog, inline = false }: HeroProps) {
  const [isOpen, setIsOpen] = useState(!inline); // start closed if inline to save vertical space, or open

  return (
    <motion.div
      initial={inline ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={inline ? "w-full z-35 pointer-events-auto shrink-0" : "absolute top-4 left-4 right-4 md:right-auto md:w-[420px] z-35 pointer-events-auto"}
    >
      <div className={inline ? "overflow-hidden bg-[#1A1A1A] border-b border-[#2A2A2A]" : `overflow-hidden ${TOKENS.borders.panel}`}>
        {/* Header Ribbon / Toggle Area */}
        <div 
          className="flex items-center justify-between p-4 bg-gradient-to-r from-[#4A2C2A] to-[#1A1A1A] border-b border-[#D48C45]/15"
        >
          <div 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-3 cursor-pointer select-none hover:opacity-90 transition-opacity flex-1"
          >
            <div className={`p-2 bg-[#D48C45] rounded-xl text-white ${TOKENS.shadows.glow}`}>
              <Landmark className="w-5 h-5 text-stone-beige" />
            </div>
            <div>
              <h1 className={TOKENS.typography.headingMd}>
                Maharashtra Forts Explorer
              </h1>
              <span className={`${TOKENS.typography.caption} text-[#D48C45] block mt-1`}>
                3D Tactical Heritage Catalog
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenCatalog && (
              <button
                onClick={onOpenCatalog}
                className={`h-11 px-3.5 hover:bg-white/10 text-[#E6E1DC] hover:text-[#D48C45] rounded-xl border border-[#3A3A3A] ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} flex items-center justify-center gap-1.5 md:hidden cursor-pointer`}
                aria-label="Open list of forts"
              >
                <List className="w-4 h-4" />
                <span className="text-[11px] font-mono font-medium">Catalog</span>
              </button>
            )}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className={`w-11 h-11 flex items-center justify-center rounded-xl hover:bg-white/10 text-stone-beige/75 ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer`}
              aria-label={isOpen ? "Collapse introduction banner" : "Expand introduction banner"}
            >
              {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Content Area */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              {/* Majestic subtle laterite gradient backdrop */}
              <div className="relative p-5 bg-gradient-to-br from-[#4A2015]/30 via-[#2A1510]/10 to-[#1A1A1A] space-y-4">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,140,69,0.08),transparent_50%)] pointer-events-none" />
                
                <p className={TOKENS.typography.body}>
                  Welcome to the digital gateway of India's grandest military architecture. 
                  Experience the defensive engineering, legendary escape routes, and sheer scaling 
                  grandeur of the Sahyadri mountains. Designed by the Maratha state to defy empires.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className={`flex items-center gap-1.5 ${TOKENS.borders.badge}`}>
                    <Compass className="w-3.5 h-3.5 animate-spin-slow" />
                    <span className="font-semibold uppercase tracking-wider">Select a bastion on the map to begin</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-stone-beige/40">
                    <Sparkles className="w-3 h-3 text-[#D48C45]/70" />
                    <span>WebGL Accelerated</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
