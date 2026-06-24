/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { ChevronLeft, ChevronRight, Landmark } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ImageCarouselProps {
  photos: string[];
  alt: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
}

export default function ImageCarousel({
  photos,
  alt,
  className = "w-full h-full",
  fallbackIcon,
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!photos || photos.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-stone-beige/40 bg-basalt">
        {fallbackIcon || <Landmark className="w-12 h-12" />}
      </div>
    );
  }

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className={`relative overflow-hidden group ${className}`}>
      {/* Active Image */}
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={photos[currentIndex]}
          alt={`${alt} - View ${currentIndex + 1}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full object-cover opacity-80 transition-transform duration-700 hover:scale-105"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>

      {/* Subtle overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-basalt/40 via-transparent to-transparent pointer-events-none"></div>

      {/* Navigation Controls (Only if multiple photos exist) */}
      {photos.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-basalt/80 hover:bg-basalt text-stone-beige hover:text-[#D48C45] flex items-center justify-center border border-white/10 shadow-lg transition-all md:opacity-0 group-hover:opacity-100 cursor-pointer focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#D48C45]"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-basalt/80 hover:bg-basalt text-stone-beige hover:text-[#D48C45] flex items-center justify-center border border-white/10 shadow-lg transition-all md:opacity-0 group-hover:opacity-100 cursor-pointer focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#D48C45]"
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {photos.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx ? "bg-[#D48C45] w-3.5" : "bg-stone-beige/40 hover:bg-stone-beige/65"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
