/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Html } from "@react-three/drei";
import { Hotspot as HotspotType } from "../../types";
import { Landmark, Check, Star } from "lucide-react";

interface HotspotProps {
  hotspot: HotspotType;
  isSelected: boolean;
  isVisited: boolean;
  onSelect: () => void;
}

export default function Hotspot({ hotspot, isSelected, isVisited, onSelect }: HotspotProps) {
  return (
    <Html
      position={hotspot.position}
      center
      distanceFactor={18} // Scale size based on camera distance for professional LOD appearance
      className="pointer-events-none"
    >
      <div className="pointer-events-auto select-none">
        {/* Clickable Hotspot Pin Container */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="relative min-w-[44px] min-h-[44px] flex flex-col items-center justify-center group focus:outline-none focus:ring-2 focus:ring-[#D48C45] focus:ring-offset-2 focus:ring-offset-[#1A1A1A] rounded-xl cursor-pointer"
          aria-label={`Hotspot: ${hotspot.title}. ${isVisited ? "Visited" : "Unvisited"}`}
          title={hotspot.title}
        >
          {/* Glowing Beacon Effect (Respects reduced motion via CSS classes) */}
          <span className="absolute flex h-10 w-10 items-center justify-center pointer-events-none">
            {!isVisited && (
              <span className={`absolute inline-flex h-full w-full rounded-full bg-laterite opacity-45 animate-pulse-slow`}></span>
            )}
            {isSelected && (
              <span className="absolute inline-flex h-[130%] w-[130%] rounded-full bg-accent opacity-30 animate-ping"></span>
            )}
          </span>

          {/* Core circular pin */}
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center border-2 shadow-xl transition-all ${
              isSelected
                ? "bg-accent border-stone-beige text-stone-beige scale-110 ring-4 ring-accent/30"
                : isVisited
                ? "bg-basalt border-stone-beige text-stone-beige opacity-85 hover:opacity-100 hover:scale-105"
                : "bg-laterite border-stone-beige text-stone-beige hover:scale-105"
            }`}
          >
            {isSelected ? (
              <Star className="w-4 h-4 fill-stone-beige" />
            ) : isVisited ? (
              <Check className="w-4 h-4 text-stone-beige" />
            ) : (
              <Landmark className="w-4 h-4" />
            )}
          </div>

          {/* Floating Text Tooltip Tag */}
          <div
            className={`mt-1.5 px-2 py-0.5 rounded text-[10px] font-sans font-medium whitespace-nowrap border shadow-md transition-all ${
              isSelected
                ? "bg-accent text-stone-beige border-stone-beige/25 scale-105"
                : "bg-basalt/95 text-stone-beige/90 border-stone-beige/10 group-hover:bg-basalt group-hover:text-stone-beige"
            }`}
          >
            {hotspot.title}
          </div>
        </button>
      </div>
    </Html>
  );
}
