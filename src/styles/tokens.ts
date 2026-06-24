/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared Design Tokens for the 'Immersive UI' System.
 * Ensures strict visual consistency, layout compliance, and accessibility support.
 */
export const TOKENS = {
  // Brand color definitions matching index.css variable layers
  colors: {
    basalt: "#0F0F0F",         // Immersive deep canvas backdrop
    laterite: "#D48C45",       // Sacred laterite gold accent
    stoneBeige: "#E6E1DC",     // High-contrast readable body text
    panelBg: "#1A1A1A",        // Solid tactile panels
    panelBgMuted: "#242424",   // Subtle card backgrounds
    panelBorder: "#2A2A2A",    // Accessible divider borders
    panelBorderMuted: "#3A3A3A",
    textMuted: "#B0AAA4",      // High contrast subtext
    heritageMaroon: "#4A2C2A", // Royal header banner hue
    activeAccent: "#D48C45",
  },

  // Consistent typography sets combining family, weight, and responsive tracking
  typography: {
    display: "font-display font-bold tracking-tight text-stone-beige",
    sans: "font-sans text-stone-beige",
    mono: "font-mono text-xs uppercase tracking-widest text-laterite",
    body: "text-sm leading-relaxed text-[#B0AAA4] font-sans",
    caption: "text-[9px] font-mono uppercase tracking-widest font-semibold",
    headingMd: "text-lg md:text-xl font-display font-bold tracking-tight text-[#E6E1DC] leading-none",
    headingLg: "text-2xl font-display font-semibold text-stone-beige tracking-tight",
  },

  // Focus visible outline for pure keyboard navigation (WCAG 2.1 compliance)
  accessibility: {
    focusRing: "focus:outline-none focus:ring-2 focus:ring-[#D48C45] focus:ring-offset-2 focus:ring-offset-[#1A1A1A]",
    touchTarget: "min-h-[44px] min-w-[44px]", // Bulletproof tactile mobile dimensions
    screenReaderOnly: "sr-only",
  },

  // Reusable card design patterns and container border radiuses
  borders: {
    panel: "border border-[#2A2A2A] rounded-2xl bg-[#1A1A1A]/95 shadow-2xl backdrop-blur-md",
    card: "border border-[#3A3A3A] rounded-xl bg-[#242424] transition-all",
    badge: "border border-[#D48C45]/20 bg-[#D48C45]/10 text-[#D48C45] rounded-lg px-2.5 py-1.5",
  },

  // Smooth transitions to prevent flashing or cognitive overload
  transitions: "transition-all duration-300 ease-out",

  // Shadow tokens for authentic tactical layered overlap
  shadows: {
    glow: "shadow-[0_0_15px_rgba(212,140,69,0.3)]",
    epic: "shadow-2xl shadow-black/80",
  }
} as const;
