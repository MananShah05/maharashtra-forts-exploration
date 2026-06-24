/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from "fs";
import * as path from "path";

function validateDatabase() {
  const dbPath = path.resolve("./src/data/forts.json");

  if (!fs.existsSync(dbPath)) {
    console.error(`Error: Database file not found at ${dbPath}`);
    process.exit(1);
  }

  let forts: any[] = [];
  try {
    forts = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  } catch (err) {
    console.error(`Error: Failed to parse forts.json as JSON:`, err);
    process.exit(1);
  }

  const validStatuses = ["researched", "modeling", "integrated", "qa", "published"];
  const validTypes = ["hill", "sea", "island", "hill-jungle", "plateau"];

  const fortIds = new Set<string>();
  const errors: string[] = [];

  console.log(`Analyzing ${forts.length} fortress records...`);

  forts.forEach((fort, idx) => {
    const label = fort.name || fort.id || `Fort #${idx}`;

    // 1. Check ID duplicates
    if (!fort.id) {
      errors.push(`Fort at index ${idx} is missing a unique ID.`);
    } else {
      if (fortIds.has(fort.id)) {
        errors.push(`Duplicate Fort ID detected: "${fort.id}".`);
      }
      fortIds.add(fort.id);
    }

    // 2. Validate basic text properties
    if (!fort.name) errors.push(`[${label}] Missing required string: 'name'.`);
    if (!fort.district) errors.push(`[${label}] Missing required string: 'district'.`);
    if (!fort.summary) errors.push(`[${label}] Missing required string: 'summary'.`);
    if (!fort.history) errors.push(`[${label}] Missing required string: 'history'.`);
    if (!fort.era) errors.push(`[${label}] Missing required string: 'era'.`);
    if (!fort.builder) errors.push(`[${label}] Missing required string: 'builder'.`);

    // 3. Validate type
    if (!fort.type || !validTypes.includes(fort.type)) {
      errors.push(`[${label}] Invalid type: "${fort.type}". Must be one of: ${validTypes.join(", ")}`);
    }

    // 4. Validate coordinates
    if (!fort.coordinates || typeof fort.coordinates.lat !== "number" || typeof fort.coordinates.lng !== "number") {
      errors.push(`[${label}] Invalid coordinates structure. Must contain float 'lat' and 'lng'.`);
    }

    // 5. Validate status
    if (!fort.status || !validStatuses.includes(fort.status)) {
      errors.push(`[${label}] Invalid status: "${fort.status}". Must be one of: ${validStatuses.join(", ")}`);
    }

    // 6. Validate assets for "published" forts
    if (fort.status === "published") {
      // Must have English intro narration
      if (!fort.audio || !fort.audio.en) {
        errors.push(`[${label}] Published fort is missing a valid baseline English narration track 'audio.en'.`);
      }

      // Must have at least one hotspot
      if (!fort.hotspots || fort.hotspots.length === 0) {
        errors.push(`[${label}] Published fort must have at least one valid historical 'hotspot' to explore.`);
      }

      // Validate hotspots
      if (fort.hotspots && fort.hotspots.length > 0) {
        fort.hotspots.forEach((hs: any, hsIdx: number) => {
          const hsLabel = hs.title || hs.id || `Hotspot #${hsIdx}`;
          if (!hs.id) errors.push(`[${label} > ${hsLabel}] Missing unique ID.`);
          if (!hs.title) errors.push(`[${label} > ${hsLabel}] Missing title.`);
          if (!hs.description) errors.push(`[${label} > ${hsLabel}] Missing description text.`);
          if (!hs.position || hs.position.length !== 3 || hs.position.some((v: any) => typeof v !== "number")) {
            errors.push(`[${label} > ${hsLabel}] Position must be an array of three numbers [x, y, z].`);
          }
        });
      }
    }
  });

  // Display validation results
  if (errors.length > 0) {
    console.error("\n❌ VALIDATION FAILURE: One or more data records violated the schema:");
    errors.forEach((err) => console.error(`  - ${err}`));
    process.exit(1);
  } else {
    console.log("\n✅ VALIDATION SUCCESS: All fortress records conform strictly to the data schema.");
    process.exit(0);
  }
}

validateDatabase();
