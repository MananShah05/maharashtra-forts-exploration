/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useProgress } from "@react-three/drei";
import { Fort } from "../../types";
import { Shield, Landmark, MapPin, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LoadingScreenProps {
  fort: Fort;
}

export default function LoadingScreen({ fort }: LoadingScreenProps) {
  const { active, progress, item, loaded, total } = useProgress();

  const progressPercent = Math.min(100, Math.max(0, Math.round(progress || 0)));

  // Dynamic context tips based on loading phase
  let phaseTitle = "Initializing";
  let phaseDescription = fort.summary;

  if (progressPercent >= 25 && progressPercent < 60) {
    phaseTitle = "Reconstructing Architecture";
    phaseDescription = `Loading architectural schematics for ${fort.name}. This ${fort.type === "sea" ? "sea fort" : "hill fort"} represents ${fort.hotspots.length} major historical checkpoints.`;
  } else if (progressPercent >= 60 && progressPercent < 90) {
    phaseTitle = "Applying Textures & Lighting";
    phaseDescription = "Applying realistic terrain, laterite/basalt stone shaders, and sunset dome reflections.";
  } else if (progressPercent >= 90) {
    phaseTitle = "Deploying Interactive Landmarks";
    phaseDescription = `Positioning ${fort.hotspots.length} major historical checkpoints for interactive narration.`;
  }

  // Format current loading item name elegantly
  const formatItemName = (fullPath: string) => {
    if (!fullPath) return "Assembling geometry...";
    const parts = fullPath.split("/");
    const fileName = parts[parts.length - 1];
    return fileName.length > 30 ? `...${fileName.slice(-27)}` : fileName;
  };

  return (
    <div className="absolute inset-0 bg-basalt flex flex-col items-center justify-center z-50 p-6 text-stone-beige select-none overflow-hidden">
      {/* Background ambient radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,140,69,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-lg flex flex-col items-center text-center space-y-8 relative z-10">
        
        {/* Animated Fort Seal / Icon Frame */}
        <div className="relative">
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              rotate: [0, 5, -5, 0] 
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 6, 
              ease: "easeInOut" 
            }}
            className="p-5 bg-[#1F1D1B] rounded-2xl border border-[#D48C45]/30 shadow-2xl relative z-10"
          >
            {fort.type === "sea" ? (
              <Layers className="w-12 h-12 text-[#D48C45]" />
            ) : (
              <Shield className="w-12 h-12 text-[#D48C45]" />
            )}
          </motion.div>
          {/* Pulsing ring indicator */}
          <div className="absolute inset-0 rounded-2xl bg-[#D48C45]/20 animate-ping opacity-25 scale-110 pointer-events-none" />
        </div>

        {/* Title and Metadata */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#D48C45] uppercase flex items-center justify-center gap-1.5">
            <Landmark className="w-3.5 h-3.5" /> MAHARASHTRA HERITAGE ENGINE
          </span>
          <h2 className="text-2xl font-serif font-semibold text-[#E6E1DC] tracking-tight">
            {fort.name}
          </h2>
          <div className="flex items-center justify-center gap-1.5 text-xs text-stone-beige/60 font-medium">
            <MapPin className="w-3 h-3 text-laterite" />
            <span>{fort.district} District</span>
            <span className="text-stone-beige/20">•</span>
            <span className="capitalize">{fort.type} Fortress</span>
          </div>
        </div>

        {/* Loading Progress Bar & Counters */}
        <div className="w-full space-y-3 bg-[#1F1D1B]/80 p-5 rounded-2xl border border-stone-beige/5 backdrop-blur-sm shadow-xl">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-stone-beige/40 uppercase tracking-widest text-[9px] font-bold">
              SYSTEM TRANSMISSION
            </span>
            <span className="text-[#D48C45] font-bold">{progressPercent}%</span>
          </div>

          {/* Progress Bar Track */}
          <div className="w-full h-2 bg-stone-beige/10 rounded-full overflow-hidden border border-stone-beige/5 relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              className="h-full bg-gradient-to-r from-laterite via-[#D48C45] to-[#E6E1DC] rounded-full shadow-[0_0_8px_rgba(212,140,69,0.5)]"
              transition={{ ease: "easeOut", duration: 0.2 }}
            />
          </div>

          <div className="flex justify-between items-center text-[10px] font-mono text-stone-beige/50">
            <span className="truncate max-w-[240px] text-left">
              {active ? `File: ${formatItemName(item)}` : "All assets compiled."}
            </span>
            <span>
              {loaded > 0 || total > 0 ? `${loaded} / ${total} files` : "Connecting..."}
            </span>
          </div>
        </div>

        {/* Dynamic Contextual Info Box */}
        <div className="p-5 bg-basalt/95 rounded-2xl border border-[#D48C45]/10 w-full min-h-[110px] flex flex-col justify-center text-center shadow-lg relative overflow-hidden">
          {/* Minimalist border accent line */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-[2px] bg-[#D48C45]/30" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={phaseTitle}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-1.5"
            >
              <h4 className="text-[11px] font-mono text-[#D48C45] tracking-widest uppercase font-bold">
                {phaseTitle}
              </h4>
              <p className="text-xs md:text-sm leading-relaxed text-stone-beige/85 italic font-sans max-w-sm mx-auto">
                "{phaseDescription}"
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Ambient Loader Status indicator */}
        <div className="flex items-center gap-2 text-[9px] font-mono text-stone-beige/30 tracking-[0.15em] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D48C45] animate-ping" />
          <span>INITIALIZING 3D ENGINE • HARDWARE ACCELERATION CHECKED</span>
        </div>
      </div>
    </div>
  );
}
