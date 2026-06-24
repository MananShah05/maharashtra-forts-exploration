/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from "zustand";

export type LanguageCode = "en" | "hi" | "mr";

interface AppState {
  selectedFortId: string | null;
  language: LanguageCode;
  isSceneLoading: boolean;
  activeHotspotId: string | null;
  visitedHotspotIds: string[]; // List of visited hotspot IDs to track progress
  setSelectedFortId: (id: string | null) => void;
  setLanguage: (lang: LanguageCode) => void;
  setIsSceneLoading: (loading: boolean) => void;
  setActiveHotspotId: (id: string | null) => void;
  markHotspotAsVisited: (id: string) => void;
  resetVisitedHotspots: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedFortId: null,
  language: "en",
  isSceneLoading: false,
  activeHotspotId: null,
  visitedHotspotIds: [],

  setSelectedFortId: (id) => set({ selectedFortId: id }),
  setLanguage: (lang) => set({ language: lang }),
  setIsSceneLoading: (loading) => set({ isSceneLoading: loading }),
  setActiveHotspotId: (id) => set({ activeHotspotId: id }),
  markHotspotAsVisited: (id) =>
    set((state) => {
      if (state.visitedHotspotIds.includes(id)) {
        return {};
      }
      return { visitedHotspotIds: [...state.visitedHotspotIds, id] };
    }),
  resetVisitedHotspots: () => set({ visitedHotspotIds: [], activeHotspotId: null }),
}));
