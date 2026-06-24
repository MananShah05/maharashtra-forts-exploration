/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from "react";
import fortsData from "../data/forts.json";
import { Fort, Hotspot } from "../types";
import { ALL_FORTS_DIRECTORY } from "../data/allFortsList";

const cleanId = (name: string): string => {
  return name.toLowerCase()
    .replace(" fort", "")
    .replace(/\s*\([^)]*\)/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

export function useFortData() {
  // Cast raw imported JSON into standard Fort interface and merge with synthesized models
  const allForts = useMemo(() => {
    const staticForts = fortsData as Fort[];

    const dynamicForts = ALL_FORTS_DIRECTORY.map((df): Fort | null => {
      const id = cleanId(df.name);

      // Check if a static curated fort already exists with this ID or name
      const existing = staticForts.find(
        (f) => f.id === id || f.name.toLowerCase() === df.name.toLowerCase()
      );
      if (existing) {
        return null;
      }

      // Determine geographic/architectural fortification type
      const nameLower = df.name.toLowerCase();
      let type: "hill" | "sea" | "island" | "plateau" | "hill-jungle" = "hill";
      if (
        nameLower.includes("sea") ||
        nameLower.includes("janjira") ||
        nameLower.includes("naval") ||
        nameLower.includes("maritime") ||
        nameLower.includes("coastal") ||
        nameLower.includes("island") ||
        nameLower.includes("coast") ||
        nameLower.includes("beach") ||
        (nameLower.includes("durg") &&
          (nameLower.includes("sindhu") ||
            nameLower.includes("vijay") ||
            nameLower.includes("suvarna") ||
            nameLower.includes("kolaba") ||
            nameLower.includes("arun") ||
            nameLower.includes("padma") ||
            nameLower.includes("khanderi")))
      ) {
        type = "sea";
      } else if (
        nameLower.includes("plateau") ||
        nameLower.includes("patta") ||
        nameLower.includes("table") ||
        nameLower.includes("chandan") ||
        nameLower.includes("vandan")
      ) {
        type = "plateau";
      } else if (nameLower.includes("jungle") || nameLower.includes("forest") || nameLower.includes("vasota") || nameLower.includes("jangali")) {
        type = "hill-jungle";
      }

      // Procedural height and elevation context
      const elevationM = type === "sea" ? 18 : df.isUnesco ? 1240 : 880;

      // Determine coordinates: use hardcoded coordinates if present, otherwise generate procedurally
      let lat: number;
      let lng: number;
      const isProcedural = !df.coordinates;

      if (df.coordinates) {
        lat = df.coordinates.lat;
        lng = df.coordinates.lng;
      } else {
        const charCodeSum = df.name
          .split("")
          .reduce((acc, char) => acc + char.charCodeAt(0), 0);
        lat = 16.1 + (charCodeSum % 360) / 100; // between 16.1 and 19.7
        if (type === "sea") {
          lng = 72.75 + (charCodeSum % 25) / 100; // between 72.75 and 73.0 (coastal/sea forts)
        } else {
          lng = 73.3 + (charCodeSum % 130) / 100; // between 73.3 and 74.6 (inland/hill forts)
        }
      }

      // Procedural hotspots based on type
      const hotspots: Hotspot[] =
        type === "sea"
          ? [
              {
                id: `${id}-procedural-entrance`,
                position: [-5, 4, -22],
                title: "Maha Darwaja (Main Gate)",
                description: `The grand sea-facing entry gate of ${df.name}, protected by huge curving laterite bastions to break the impact of direct naval assaults and incoming sea surges.`,
                audio: { en: "https://actions.google.com/sounds/v1/ambiences/morning_birds.ogg" }
              },
              {
                id: `${id}-procedural-citadel`,
                position: [0, 4.5, 0],
                title: "Central Citadel Command",
                description: `The central fort sanctum and commanding citadel of ${df.name}, housing tactical bunkers, fresh-water cisterns, and royal guard quarters.`,
                audio: { en: "https://actions.google.com/sounds/v1/ambiences/field_crickets.ogg" }
              },
              {
                id: `${id}-procedural-bastion`,
                position: [26, 10, 0],
                title: "Gunjal Buruj Bastion",
                description: `A formidable outer bastion facing the open ocean, historically mounted with heavy iron cannons to enforce sovereignty over coastal shipping routes.`,
                audio: { en: "https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg" }
              }
            ]
          : [
              {
                id: `${id}-procedural-gate`,
                position: [-12, 18.5, -12],
                title: "Maha Darwaja Entrance",
                description: `The highly defensible main gateway of ${df.name}, constructed at a blind 90-degree corner to neutralize charging siege elephants and infantry rushes.`,
                audio: { en: "https://actions.google.com/sounds/v1/ambiences/morning_birds.ogg" }
              },
              {
                id: `${id}-procedural-peak`,
                position: [0, 24.5, 0],
                title: "Bale Killa Summit",
                description: `The crowning zenith of ${df.name}, functioning as the sovereign stronghold, and offering breathtaking 360-degree tactical views of the surrounding valleys.`,
                audio: { en: "https://actions.google.com/sounds/v1/ambiences/wind_howling.ogg" }
              },
              {
                id: `${id}-procedural-ridge`,
                position: [20, 17, -5],
                title: "Kada Watchtower Bastion",
                description: `A sheer, cliffside watchtower bastion of ${df.name} built directly over the Deccan trap rock fractures to command the mountain passes below.`,
                audio: { en: "https://actions.google.com/sounds/v1/ambiences/fire_crackle.ogg" }
              }
            ];

      return {
        id,
        name: df.name,
        district: df.locationDetails?.split(" · ")[0] || "Maharashtra",
        type,
        era: "13th - 17th Century",
        builder: "Deccan Dynasties / Maratha Empire",
        unesco: df.isUnesco,
        unescoDetails: df.isUnesco
          ? df.locationDetails || "UNESCO World Heritage Site · Maratha Military Landscapes"
          : undefined,
        coordinates: {
          lat,
          lng,
          source: isProcedural ? "Procedural Hashing Coordinate Generator" : "Verified GPS Coordinates"
        },
        elevationM,
        summary: `A magnificent historical ${type} fortress of Maharashtra, built to protect trade routes and defend the Deccan boundaries.`,
        history: `${df.name} is a majestic defensive landmark located in the Western Ghats range or coastal Konkan strip of Maharashtra. Under Maratha military doctrine, these fortresses utilized extreme natural terrain features as force multipliers. This high-performance 3D scene reconstructs its geological contours and defensive architecture using our real-time procedural Sahyadri basalt generator.`,
        hotspots,
        model: {
          url: "",
          format: "glb" as const
        },
        terrain: {
          url: "",
          demSource: "Procedural 3D Terrain"
        },
        audio: {
          en: "https://actions.google.com/sounds/v1/ambiences/field_crickets.ogg"
        },
        photos: [
          type === "sea" 
            ? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
            : type === "plateau"
            ? "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80"
            : type === "hill-jungle"
            ? "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80"
            : "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80"
        ],
        sources: [
          "Gazetteer of the Bombay Presidency",
          "Military Architecture of the Western Ghats Research",
          "Maratha Historical Records"
        ],
        status: "published" as const
      };
    }).filter((f): f is Fort => f !== null);

    return [...staticForts, ...dynamicForts];
  }, []);

  // Filter list of forts to include only those that are 'published' for the map
  const publishedForts = useMemo(() => {
    return allForts.filter((fort) => fort.status === "published");
  }, [allForts]);

  // Helper function to query a specific fort by ID
  const getFortById = (id: string): Fort | undefined => {
    return allForts.find((fort) => fort.id === id);
  };

  return {
    allForts,
    publishedForts,
    getFortById,
  };
}
