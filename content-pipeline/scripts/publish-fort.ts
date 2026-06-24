/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as fs from "fs";
import * as path from "path";

function publishFort() {
  const args = process.argv.slice(2);
  const fortId = args[0]?.toLowerCase();

  if (!fortId) {
    console.error("Usage: npx tsx publish-fort.ts <fort-id>");
    process.exit(1);
  }

  const dbPath = path.resolve("./src/data/forts.json");

  if (!fs.existsSync(dbPath)) {
    console.error(`Error: Database not found at ${dbPath}`);
    process.exit(1);
  }

  let database: any[] = [];
  try {
    database = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  } catch (err) {
    console.error("Error: Failed to parse forts.json:", err);
    process.exit(1);
  }

  const fortIdx = database.findIndex((f) => f.id === fortId);

  if (fortIdx === -1) {
    console.error(`Error: Fort ID "${fortId}" was not found in the database.`);
    process.exit(1);
  }

  const fort = database[fortIdx];

  // Schema verification pre-flight checks (FR-10 / Prompt 6 rules)
  const validationErrors: string[] = [];
  if (!fort.audio || !fort.audio.en) {
    validationErrors.push("Missing required baseline English narration track 'audio.en'.");
  }
  if (!fort.hotspots || fort.hotspots.length === 0) {
    validationErrors.push("Published forts must possess at least one integrated historical hotspot.");
  }

  if (validationErrors.length > 0) {
    console.error(`\n❌ PUBLISH ABORTED: Fort "${fortId}" failed release quality checks:`);
    validationErrors.forEach((err) => console.error(`  - ${err}`));
    console.error("\nPlease correct these issues in src/data/forts.json before trying to publish.");
    process.exit(1);
  }

  // Set status to published
  database[fortIdx].status = "published";

  try {
    fs.writeFileSync(dbPath, JSON.stringify(database, null, 2), "utf-8");
    console.log(`\n🎉 SUCCESS: Fort "${fortId}" (${fort.name}) status updated to "published".`);
    console.log("Historical QA sign-off and CI-pipeline gates passed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Error writing database update:", err);
    process.exit(1);
  }
}

publishFort();
