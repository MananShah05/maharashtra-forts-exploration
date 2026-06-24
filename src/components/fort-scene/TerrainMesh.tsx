/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Fort } from "../../types";

interface TerrainMeshProps {
  fort: Fort;
}

export default function TerrainMesh({ fort }: TerrainMeshProps) {
  const oceanRef = useRef<THREE.Mesh>(null);
  const mountainRef = useRef<THREE.Mesh>(null);

  // Generate a procedural heightmap for the terrain based on fort type
  const { geometry } = useMemo(() => {
    const size = 120;
    const segments = 100;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2); // Orient horizontally

    const pos = geo.attributes.position;

    // First Pass: Generate high-resolution procedural heights based on fort geography
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      let height = 0;

      if (fort.type === "hill" || fort.type === "hill-jungle") {
        // High mountain peak at center, dropping off into deep ravines
        const distFromCenter = Math.sqrt(x * x + z * z);
        const baseHill = Math.max(0, 32 - distFromCenter * 0.52);
        
        // Add rocky jaggedness (Deccan geological fracture simulation)
        const noise1 = Math.sin(x * 0.12) * Math.cos(z * 0.12) * 4.5;
        const noise2 = Math.sin(x * 0.3) * Math.sin(z * 0.3) * 1.8;
        const noise3 = Math.cos(x * 0.55) * Math.cos(z * 0.55) * 0.6;

        height = baseHill + noise1 + noise2 + noise3;
        
        // Flatten the absolute peak where the fort structures would stand
        if (distFromCenter < 18) {
          const blendFactor = distFromCenter / 18;
          height = THREE.MathUtils.lerp(24.5 + (noise3 * 0.4), height, blendFactor);
        }
      } else if (fort.type === "sea" || fort.type === "island") {
        // Flat island in the center, surrounding is shallow
        const distFromCenter = Math.sqrt(x * x + z * z);
        const baseIsland = Math.max(0, 9 - distFromCenter * 0.28);
        
        // Rocky coast bumps
        const noise1 = Math.sin(x * 0.22) * Math.cos(z * 0.22) * 1.6;
        const noise2 = Math.cos(x * 0.45) * Math.cos(z * 0.45) * 0.5;
        
        height = baseIsland + noise1 + noise2;
        
        // Flatten fort area above sea level
        if (distFromCenter < 24) {
          height = Math.max(2.8, height);
        } else {
          // Sub-surface bathymetry
          height = Math.max(-5, height - 2.5);
        }
      } else { // plateau / coastal
        // Vertical step cliff
        const distFromCenter = Math.sqrt(x * x + z * z);
        const noise = Math.sin(x * 0.18) * Math.cos(z * 0.18) * 1.8;
        
        if (distFromCenter < 20) {
          height = 19 + noise; // high plateau
        } else if (distFromCenter < 24) {
          // Sharp vertical drop
          const t = (distFromCenter - 20) / 4;
          height = THREE.MathUtils.lerp(19, 2.5, t) + noise;
        } else {
          height = 2.5 + noise * 0.4; // low plain
        }
      }

      pos.setY(i, height);
    }

    // Second Pass: Compute exact normals to calculate precise slope angles for realistic material shading
    geo.computeVertexNormals();

    const normal = geo.attributes.normal;
    const colorArray = [];

    // Realistic Deccan Geological Color Palette
    const basaltColor = new THREE.Color("#2a2d30");     // Deep grey basalt trap rock
    const basaltDarkColor = new THREE.Color("#1a1c1d"); // Extremely weathered basalt
    const lateriteColor = new THREE.Color("#ac4e35");   // Rich iron-oxide red laterite
    const grassColor = new THREE.Color("#4a5d43");      // Weathered monsoon grass/moss green
    const valleyColor = new THREE.Color("#233022");     // Damp rich jungle/valley green
    const sandyColor = new THREE.Color("#d1c0a0");      // Arabian Sea littoral beach sand

    for (let i = 0; i < pos.count; i++) {
      const height = pos.getY(i);
      const ny = normal.getY(i); // Normal vector Y component
      const slope = 1.0 - ny;    // 0 = perfectly flat plateau, 1 = absolute vertical cliff

      let finalColor = valleyColor;

      if (fort.type === "sea" || fort.type === "island") {
        if (height <= 0) {
          finalColor = valleyColor.clone().lerp(new THREE.Color("#111816"), 0.5); // Sandy silt floor
        } else if (height < 1.8) {
          finalColor = sandyColor; // Sea-fort sandy beaches
        } else if (slope > 0.45) {
          // Rocky sea-fort bastions foundation cliffs (exposed red laterite and weathered basalt blocks)
          const banding = Math.sin(height * 1.2) * 0.5 + 0.5;
          finalColor = banding > 0.5 ? lateriteColor : basaltColor;
        } else if (height < 4) {
          finalColor = grassColor; // Coastal sea-moss
        } else {
          finalColor = basaltColor; // Heavy basalt rampart foundations
        }
      } else {
        // Hill fort / Mountain range vertex texturing
        if (height < 4.5) {
          finalColor = valleyColor; // Dense monsoon forest basin floor
        } else if (slope > 0.38) {
          // STEEP CLIFFS: Authentic Sahyadri Deccan Traps basalt layering (stratification)
          const wave = Math.sin(height * 0.8) * 0.5 + 0.5;
          
          if (wave > 0.7) {
            finalColor = lateriteColor; // Red soil stratification stratum
          } else if (wave > 0.3) {
            finalColor = basaltColor; // Classic dark gray basalt stratum
          } else {
            finalColor = basaltDarkColor; // Dark weathered horizontal shadow crevices
          }
        } else {
          // FLAT/GENTLE SLOPES: Soil and moss deposition
          if (height > 21) {
            // Summit plateau - soil layer with some sparse dry-grass patches
            const noiseSample = Math.sin(pos.getX(i) * 0.8) * Math.cos(pos.getZ(i) * 0.8);
            finalColor = noiseSample > 0 ? lateriteColor : grassColor;
          } else {
            // Mid-mountain slopes - lush monsoon greenery
            finalColor = grassColor;
          }
        }
      }

      colorArray.push(finalColor.r, finalColor.g, finalColor.b);
    }

    geo.setAttribute("color", new THREE.Float32BufferAttribute(colorArray, 3));
    geo.computeVertexNormals();

    return { geometry: geo };
  }, [fort.type]);

  // Ambient water animation for sea forts
  useFrame((state) => {
    if (oceanRef.current) {
      const elapsed = state.clock.getElapsedTime();
      // Wave moving effect
      oceanRef.current.position.y = Math.sin(elapsed * 0.8) * 0.15 - 0.2;
    }
  });

  return (
    <group>
      {/* Cinematic Dual-Color Lighting Setup (08-design.md / §3 / §5 constraints) */}
      <hemisphereLight
        color="#f4e3cf"         // Warm atmospheric sunset dome reflection
        groundColor="#211815"   // Dark earthy reflection from valleys
        intensity={0.65}
      />
      
      {/* Golden hour dramatic sun rays */}
      <directionalLight
        castShadow
        position={[30, 32, 18]}  // Lower angle for rich dramatic shadows
        intensity={1.75}
        color="#ffa652"          // Soft rich sunset gold orange glow
        shadow-mapSize-width={2048}  // High-fidelity ultra-crisp shadows
        shadow-mapSize-height={2048}
        shadow-camera-far={180}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0004}   // Smooth shadow edges without acne
      />

      {/* Atmospheric cool shadow fill light from sky hemisphere */}
      <directionalLight position={[-25, 12, -22]} intensity={0.42} color="#7ca5e3" />

      {/* Main Terrain Mesh */}
      <mesh ref={mountainRef} geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.88}
          metalness={0.08}
          flatShading={true} // Clean architectural facets
        />
      </mesh>

      {/* Decorative water body surrounding sea/island forts */}
      {(fort.type === "sea" || fort.type === "island") && (
        <mesh ref={oceanRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial
            color="#1b3c45" // Arabian Sea deep teal under sunset sky
            roughness={0.12}
            metalness={0.7}
            transparent
            opacity={0.82}
          />
        </mesh>
      )}

      {/* Ground plane shadow receiver for extra depth (for non-sea forts) */}
      {fort.type !== "sea" && fort.type !== "island" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
          <planeGeometry args={[300, 300]} />
          <meshStandardMaterial color="#141516" roughness={0.95} />
        </mesh>
      )}
    </group>
  );
}
