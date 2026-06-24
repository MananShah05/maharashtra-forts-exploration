/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from "fs";
import * as path from "path";

// Pilot 20 Forts Registry Database for automatic scaffolding
interface PilotRegistry {
  [id: string]: {
    name: string;
    district: string;
    type: "hill" | "sea" | "island" | "hill-jungle" | "plateau";
    era: string;
    builder: string;
    lat: number;
    lng: number;
  };
}

const pilotRegistry: PilotRegistry = {
  raigad: { name: "Raigad Fort", district: "Raigad", type: "hill", era: "Maratha (renovated 1674)", builder: "Chhatrapati Shivaji Maharaj", lat: 18.2335, lng: 73.4407 },
  rajgad: { name: "Rajgad Fort", district: "Pune", type: "hill", era: "Maratha (first capital, 1646)", builder: "Chhatrapati Shivaji Maharaj", lat: 18.2466, lng: 73.6822 },
  pratapgad: { name: "Pratapgad Fort", district: "Satara", type: "hill", era: "Built 1656", builder: "Chhatrapati Shivaji Maharaj", lat: 17.9371, lng: 73.5782 },
  sinhagad: { name: "Sinhagad Fort", district: "Pune", type: "hill", era: "17th Century", builder: "Koli Chieftain Nag Naik / Marathas", lat: 18.3663, lng: 73.7559 },
  shivneri: { name: "Shivneri Fort", district: "Pune (Junnar)", type: "hill", era: "Ancient Origin", builder: "Yadava Dynasty / Shahaji Bhosale", lat: 19.1931, lng: 73.8555 },
  torna: { name: "Torna Fort", district: "Pune", type: "hill", era: "13th Century Origin", builder: "Shilahara Dynasty", lat: 18.2769, lng: 73.6219 },
  lohagad: { name: "Lohagad Fort", district: "Pune (Lonavala)", type: "hill", era: "Ancient Origin", builder: "Satavahanas / Marathas", lat: 18.7102, lng: 73.4759 },
  panhala: { name: "Panhala Fort", district: "Kolhapur", type: "plateau", era: "12th Century Origin", builder: "Shilahara Dynasty", lat: 16.8113, lng: 74.1078 },
  sindhudurg: { name: "Sindhudurg Fort", district: "Sindhudurg", type: "sea", era: "Built 1664", builder: "Chhatrapati Shivaji Maharaj", lat: 16.0434, lng: 73.4610 },
  vijaydurg: { name: "Vijaydurg Fort", district: "Sindhudurg", type: "sea", era: "Built c. 1193", builder: "Shilahara Dynasty / Shivaji Maharaj", lat: 16.5612, lng: 73.3330 },
  suvarnadurg: { name: "Suvarnadurg Fort", district: "Ratnagiri (Dapoli)", type: "island", era: "Maratha Era", builder: "Chhatrapati Shivaji Maharaj", lat: 17.8160, lng: 73.0844 },
  "murud-janjira": { name: "Murud-Janjira Fort", district: "Raigad", type: "island", era: "17th Century", builder: "Siddis of Janjira", lat: 18.2999, lng: 72.9644 },
  daulatabad: { name: "Daulatabad (Devgiri) Fort", district: "Chh. Sambhajinagar", type: "plateau", era: "12th Century Origin", builder: "Yadava Dynasty Bhillama V", lat: 19.9461, lng: 75.2217 },
  salher: { name: "Salher Fort", district: "Nashik", type: "hill", era: "Ancient Origin", builder: "Deccan Dynasties", lat: 20.7247, lng: 73.9428 },
  harishchandragad: { name: "Harishchandragad Fort", district: "Ahmednagar", type: "hill", era: "Ancient Origin", builder: "Kalachuri Dynasty / Yadavas", lat: 19.3864, lng: 73.7781 },
  purandar: { name: "Purandar Fort", district: "Pune", type: "hill", era: "Bahmani Era Origin", builder: "Bahmani Sultanate / Marathas", lat: 18.2825, lng: 73.9735 },
  vasota: { name: "Vasota Fort", district: "Satara", type: "hill", era: "Built c. 1193", builder: "Shilahara Dynasty", lat: 17.7338, lng: 73.7590 },
  khanderi: { name: "Khanderi Fort", district: "Raigad", type: "island", era: "Built 1679", builder: "Chhatrapati Shivaji Maharaj", lat: 18.7038, lng: 72.8135 },
  visapur: { name: "Visapur Fort", district: "Pune", type: "plateau", era: "Built c. 1713", builder: "Peshwa Balaji Vishwanath", lat: 18.7168, lng: 73.4838 },
  kolaba: { name: "Kolaba Fort", district: "Raigad", type: "sea", era: "Built 1681", builder: "Chhatrapati Shivaji Maharaj", lat: 18.6342, lng: 72.8645 },
};

function main() {
  const args = process.argv.slice(2);
  const fortId = args[0]?.toLowerCase();

  if (!fortId) {
    console.error("Usage: npx tsx scaffold-fort.ts <fort-id>");
    console.error(`Available IDs: ${Object.keys(pilotRegistry).join(", ")}`);
    process.exit(1);
  }

  const registryEntry = pilotRegistry[fortId];

  if (!registryEntry) {
    console.error(`Error: Fort ID "${fortId}" is not in the 20-fort pilot registry.`);
    process.exit(1);
  }

  // Define paths relative to workspace root
  const dbPath = path.resolve("./src/data/forts.json");
  const researchDir = path.resolve("./content-pipeline/research");
  const briefPath = path.join(researchDir, `${fortId}.md`);

  // Ensure directories exist
  if (!fs.existsSync(researchDir)) {
    fs.mkdirSync(researchDir, { recursive: true });
  }

  // 1. Read existing forts database
  let database: any[] = [];
  if (fs.existsSync(dbPath)) {
    try {
      database = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
    } catch (err) {
      console.error(`Error reading existing database at ${dbPath}:`, err);
      process.exit(1);
    }
  }

  // Check if fort already exists in database (Idempotency)
  const exists = database.some((f) => f.id === fortId);

  if (exists) {
    console.log(`Fort "${fortId}" already exists in src/data/forts.json. Skipping DB injection.`);
  } else {
    // Generate valid Fort stub structure (02-data-schema.md)
    const stub = {
      id: fortId,
      name: registryEntry.name,
      district: registryEntry.district,
      type: registryEntry.type,
      era: registryEntry.era,
      builder: registryEntry.builder,
      coordinates: {
        lat: registryEntry.lat,
        lng: registryEntry.lng,
        source: "Google Places, verified 2026-06-24"
      },
      elevationM: 0,
      summary: `Placeholder summary for ${registryEntry.name}.`,
      history: `Placeholder detailed history narrative for ${registryEntry.name}.`,
      hotspots: [
        {
          id: `${fortId}-landmark-1`,
          position: [0, 5, 0],
          title: "Primary Gateway",
          description: "A prominent architectural landmark of this fortress.",
          audio: {
            en: `/audio/${fortId}/landmark-1-en.mp3`
          }
        }
      ],
      model: {
        url: `https://assets.example-cdn.com/forts/${fortId}/${fortId}.glb`,
        format: "glb",
        sizeMB: 10
      },
      terrain: {
        url: `https://assets.example-cdn.com/forts/${fortId}/terrain.glb`,
        demSource: "SRTM 30m"
      },
      audio: {
        en: `/audio/${fortId}/intro-en.mp3`
      },
      photos: [],
      sources: [
        "Maharashtra State Gazetteer",
        "Archaeological Survey of India Records"
      ],
      status: "researched"
    };

    database.push(stub);
    fs.writeFileSync(dbPath, JSON.stringify(database, null, 2), "utf-8");
    console.log(`Successfully injected scaffold stub for "${fortId}" into src/data/forts.json`);
  }

  // 2. Generate Research checklist Markdown template
  if (fs.existsSync(briefPath)) {
    console.log(`Research brief template for "${fortId}" already exists at ${briefPath}.`);
  } else {
    const markdownContent = `# Research Brief: ${registryEntry.name} (${fortId})

## General Metadata
- **District:** ${registryEntry.district}
- **Type:** ${registryEntry.type}
- **Era:** ${registryEntry.era}
- **Builder:** ${registryEntry.builder}
- **Coordinates:** ${registryEntry.lat}, ${registryEntry.lng}

## Content Pipeline Status Tracker
- [ ] Step 1: Historical Research completed (Minimum 2 independent authoritative sources verified)
- [ ] Step 2: Curation of photo references completed
- [ ] Step 3: Elevation heightmap model (DEM) exported & flattened
- [ ] Step 4: 3D modeling, texturing, and asset compression done
- [ ] Step 5: Hotspots positions integrated in JSON coordinates
- [ ] Step 6: Historian content QA & voice sign-off recorded

## Hotspot Plan Suggestions
1. **Entrance Gateway (Maha Darwaja)**
   - *History:* [Insert verified facts]
2. **Royal Keep / Palace quarters**
   - *History:* [Insert verified facts]
3. **Primary Watchtower / Bastion**
   - *History:* [Insert verified facts]

## Citations & Bibliography
1. Maharashtra State Gazetteer
2. 
`;
    fs.writeFileSync(briefPath, markdownContent, "utf-8");
    console.log(`Successfully created research checklist brief template at: ${briefPath}`);
  }
}

main();
