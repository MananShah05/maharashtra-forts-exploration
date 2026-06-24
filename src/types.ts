/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Hotspot {
  id: string;
  position: [number, number, number]; // local 3D coordinates within the fort scene [x, y, z]
  title: string;
  description: string;                 // verified, citable history for this exact spot
  audio?: {
    en: string;
    hi?: string;
    mr?: string;
  };
}

export interface Fort {
  id: string;                 // kebab-case slug, e.g. "raigad"
  name: string;
  district: string;
  type: "hill" | "sea" | "island" | "hill-jungle" | "plateau";
  era: string;                 // e.g. "Maratha (1674)" or "Yadava, 12th century"
  builder: string;             // who built/commissioned it
  unesco?: boolean;            // whether it is a UNESCO World Heritage Site
  unescoDetails?: string;      // description of its UNESCO heritage status
  coordinates: {
    lat: number;
    lng: number;
    source: string;            // where the coordinate came from, e.g. "Google Places, verified 2026-06-24"
  };
  elevationM?: number;         // approximate elevation, for terrain context
  summary: string;             // 1-2 sentence info-card text
  history: string;             // longer paragraph for the fort's main history panel
  hotspots: Hotspot[];
  model: {
    url: string;                // CDN path to .glb
    format: "glb";
    sizeMB?: number;
  };
  terrain: {
    url: string;                // CDN path to terrain mesh/heightmap
    demSource: string;          // e.g. "SRTM 30m" or "Bhuvan DEM"
  };
  audio: {
    en: string;                  // CDN path to English narration track (intro)
    hi?: string;
    mr?: string;
  };
  photos: string[];              // reference photo URLs, used for the info card + research trail
  sources: string[];             // research citations
  status: "researched" | "modeling" | "integrated" | "qa" | "published";
}
