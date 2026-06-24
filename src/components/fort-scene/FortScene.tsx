/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useProgress } from "@react-three/drei";
import { useEffect, useRef, useState, useMemo } from "react";
import { Fort, Hotspot as HotspotType } from "../../types";
import { useAppStore } from "../../store/useAppStore";
import TerrainMesh from "./TerrainMesh";
import Hotspot from "./Hotspot";
import * as THREE from "three";
import { Compass, Eye, Shield, Landmark, Play, ArrowUp, ArrowLeft, CheckCircle2 } from "lucide-react";
import LoadingScreen from "./LoadingScreen";
import { trackEvent } from "../../utils/analytics";

interface FortSceneProps {
  fort: Fort;
  activeHotspot: HotspotType | null;
  onSelectHotspot: (hotspot: HotspotType | null) => void;
}

// Custom Saffron Flag component with independent high-frequency procedural wind-flutter
function SaffronFlag({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const flagRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (flagRef.current) {
      const t = state.clock.getElapsedTime();
      // Complex wave superposition representing turbulent Sahyadri mountain winds
      flagRef.current.rotation.y = Math.sin(t * 5.2 + position[0]) * 0.22 + Math.cos(t * 2.1 + position[1]) * 0.06;
      flagRef.current.rotation.z = Math.cos(t * 3.4 + position[2]) * 0.04 + Math.sin(t * 1.8) * 0.02;
      flagRef.current.scale.x = (1.0 + Math.sin(t * 5.8) * 0.025) * scale;
    }
  });

  return (
    <group position={position}>
      {/* Saffron standard flagpole */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.07 * scale, 0.1 * scale, 9 * scale, 8]} />
        <meshStandardMaterial color="#7a7f84" roughness={0.3} metalness={0.2} />
      </mesh>
      
      {/* Waving traditional Bhagwa Saffron Banner */}
      <mesh ref={flagRef} position={[0.9 * scale, 3.4 * scale, 0]} castShadow>
        <boxGeometry args={[1.8 * scale, 1.0 * scale, 0.03 * scale]} />
        <meshStandardMaterial 
          color="#ff5e00" // Traditional vibrant Maratha Saffron
          roughness={0.65} 
          metalness={0.05} 
        />
      </mesh>
    </group>
  );
}

// Procedural 3D model generator for fort structures (walls, bastions, gates, banners)
function ProceduralFortStructures({ fort }: { fort: Fort }) {
  // Basalt stone material
  const basaltMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#2f3133", // Deep Sahyadri basalt gray
    roughness: 0.8,
    metalness: 0.15,
    flatShading: true,
  }), []);

  // Laterite stone material (for sea forts)
  const lateriteMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#9e432f", // Rich ochre iron laterite block red
    roughness: 0.85,
    metalness: 0.08,
    flatShading: true,
  }), []);

  const stoneMat = useMemo(() => {
    return fort.type === "sea" ? lateriteMaterial : basaltMaterial;
  }, [fort.type, basaltMaterial, lateriteMaterial]);

  // Define structural placement based on fort type
  if (fort.type === "sea" || fort.type === "island") {
    return (
      <group>
        {/* Outer Circular Fortified Sea Walls */}
        <mesh position={[0, 4, 0]} material={stoneMat} castShadow receiveShadow>
          <torusGeometry args={[26, 4, 12, 48]} />
        </mesh>

        {/* Bastions at cardinal directions */}
        {[-26, 26].map((x, idx) => (
          <group key={`bastion-x-${idx}`}>
            <mesh position={[x, 5.5, 0]} material={stoneMat} castShadow receiveShadow>
              <cylinderGeometry args={[5, 5, 8, 12]} />
            </mesh>
            <mesh position={[x, 10, 0]} material={stoneMat} castShadow>
              <cylinderGeometry args={[4.2, 4.2, 2, 12, 1, true]} />
            </mesh>
            {/* Guards flag on each major bastion for added realism */}
            <SaffronFlag position={[x, 10.5, 0]} scale={0.6} />
          </group>
        ))}

        {[26, -26].map((z, idx) => (
          <group key={`bastion-z-${idx}`}>
            <mesh position={[0, 5.5, z]} material={stoneMat} castShadow receiveShadow>
              <cylinderGeometry args={[5, 5, 8, 12]} />
            </mesh>
            <mesh position={[0, 10, 0.1]} material={stoneMat} castShadow>
              <cylinderGeometry args={[4.2, 4.2, 2, 12, 1, true]} />
            </mesh>
            <SaffronFlag position={[0, 10.5, z]} scale={0.6} />
          </group>
        ))}

        {/* Hidden Gateway archway */}
        <mesh position={[-5, 4, -22]} material={stoneMat} castShadow receiveShadow>
          <boxGeometry args={[6, 7, 3]} />
        </mesh>

        {/* central Citadel quarters */}
        <mesh position={[0, 4.5, 0]} material={stoneMat} castShadow receiveShadow>
          <boxGeometry args={[12, 6, 12]} />
        </mesh>

        {/* Saffron Maratha standard royal flagpole at center */}
        <SaffronFlag position={[0, 6.5, 0]} scale={1.2} />
      </group>
    );
  }

  // Hill / Plateau fort procedural layout (walls, watch towers, bastions, summit citadel)
  return (
    <group>
      {/* Upper Citadel crowning the basalt mountain summit */}
      <mesh position={[0, 24, 0]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[16, 6, 14]} />
      </mesh>

      {/* Royal Coronation Throne Hall (Raj Sabhagriha) */}
      <mesh position={[0, 26.5, 6]} castShadow receiveShadow>
        <boxGeometry args={[8, 3, 4]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>

      {/* Primary protective gate complex (Maha Darwaja) guarding peak */}
      <group position={[-12, 18, -12]}>
        <mesh material={stoneMat} castShadow receiveShadow>
          <cylinderGeometry args={[4, 4, 12, 12]} />
        </mesh>
        {/* Bastion parapets */}
        <mesh position={[0, 6.5, 0]} material={stoneMat} castShadow>
          <cylinderGeometry args={[4.2, 4.2, 1.8, 12, 1, true]} />
        </mesh>
        <SaffronFlag position={[0, 7.5, 0]} scale={0.6} />
      </group>

      {/* Front defensive curtain walls following natural contours */}
      <mesh position={[-6, 17, -12]} rotation={[0, 0.2, 0.15]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[15, 8, 3.5]} />
      </mesh>

      {/* Eastern ridge watchtower (Hirkani Bastion) */}
      <group position={[20, 16, -5]}>
        <mesh material={stoneMat} castShadow receiveShadow>
          <cylinderGeometry args={[3.5, 4.2, 16, 10]} />
        </mesh>
        <mesh position={[0, 8.5, 0]} material={stoneMat} castShadow>
          <cylinderGeometry args={[3.8, 3.8, 2, 10, 1, true]} />
        </mesh>
        <SaffronFlag position={[0, 9.5, 0]} scale={0.6} />
      </group>

      <mesh position={[10, 19.5, -4]} rotation={[0, -0.4, -0.2]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[20, 6, 3]} />
      </mesh>

      {/* Saffron flag (Zari Patakha) waving on royal flagpole at summit */}
      <SaffronFlag position={[0, 26.5, 0]} scale={1.2} />

      {/* Atmospheric dynamic low-hanging clouds/valley fog */}
      <group position={[0, -5, 0]}>
        <mesh position={[-40, 2, -20]}>
          <sphereGeometry args={[15, 16, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.15} />
        </mesh>
        <mesh position={[30, -3, 35]}>
          <sphereGeometry args={[22, 16, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
        </mesh>
      </group>
    </group>
  );
}

// Custom camera management within R3F Canvas to allow auto-panning and manual flight override
function CameraManager({ activeHotspot }: { activeHotspot: HotspotType | null }) {
  const { camera } = useThree();
  const targetPosRef = useRef(new THREE.Vector3());

  // Handle smooth transition (camera lerping) to selected hotspot position
  useFrame(() => {
    if (activeHotspot) {
      targetPosRef.current.set(
        activeHotspot.position[0] - 8,
        activeHotspot.position[1] + 6,
        activeHotspot.position[2] + 12
      );
      camera.position.lerp(targetPosRef.current, 0.05);
    }
  });

  return null;
}

export default function FortScene({ fort, activeHotspot, onSelectHotspot }: FortSceneProps) {
  const { active, progress } = useProgress();
  const [loadingFinished, setLoadingFinished] = useState(false);
  const controlsRef = useRef<any>(null);
  const visitedHotspotIds = useAppStore((state) => state.visitedHotspotIds);

  const totalHotspots = fort.hotspots.length;
  const exploredCount = fort.hotspots.filter((h) => visitedHotspotIds.includes(h.id)).length;

  const loadStartTimeRef = useRef<number>(Date.now());

  // Reset load start time when fort changes
  useEffect(() => {
    loadStartTimeRef.current = Date.now();
  }, [fort.id]);

  useEffect(() => {
    if (loadingFinished) {
      const loadTimeMs = Date.now() - loadStartTimeRef.current;
      trackEvent("fort_scene_loaded", {
        fortId: fort.id,
        fortName: fort.name,
        loadTimeMs,
        devicePixelRatio: window.devicePixelRatio,
      });
    }
  }, [loadingFinished, fort.id, fort.name]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const dismissLoading = () => {
      timer = setTimeout(() => {
        setLoadingFinished(true);
      }, 700);
    };

    if (!active || progress >= 100) {
      dismissLoading();
    } else {
      setLoadingFinished(false);
      // Absolute safety timeout of 1.5 seconds in case loading states are stalled/untriggered
      const safetyTimer = setTimeout(() => {
        setLoadingFinished(true);
      }, 1500);
      return () => {
        clearTimeout(safetyTimer);
        if (timer) clearTimeout(timer);
      };
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [active, progress]);

  // Mobile "Fly Forward" controller
  const handleFlyForward = () => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const cam = controls.object;
    
    // Get camera directional look vector
    const direction = new THREE.Vector3();
    cam.getWorldDirection(direction);
    
    // Smoothly nudge camera forward along look axis
    cam.position.addScaledVector(direction, 3);
    controls.target.addScaledVector(direction, 3);
    controls.update();
  };

  // Safe camera angle and distance bounds (Prompt 3 constraints)
  const minCamDistance = 5;
  const maxCamDistance = fort.type === "sea" ? 70 : 85;

  return (
    <div className="relative w-full h-full bg-basalt" id="fort-scene-canvas-wrapper">
      
      {/* Custom loading screen overlays Canvas */}
      {!loadingFinished && <LoadingScreen fort={fort} />}

      {/* WebGL2 standard 3D Canvas */}
      <Canvas
        shadows
        camera={{
          position: [35, 45, 45], // Establishing wide shot (high and back)
          fov: 48,
        }}
        className="w-full h-full"
      >
        {/* Procedural Geo-accurate Terrain mesh */}
        <TerrainMesh fort={fort} />

        {/* Procedural fort battlements, citadels, gateways, and banners */}
        <ProceduralFortStructures fort={fort} />

        {/* Dynamic camera management */}
        <CameraManager activeHotspot={activeHotspot} />

        {/* Hotspots mapped in 3D */}
        {fort.hotspots.map((hotspot) => (
          <Hotspot
            key={hotspot.id}
            hotspot={hotspot}
            isSelected={activeHotspot?.id === hotspot.id}
            isVisited={visitedHotspotIds.includes(hotspot.id)}
            onSelect={() => onSelectHotspot(hotspot)}
          />
        ))}

        {/* Restricted orbital navigation to prevent clipping under terrain (08-design.md §5) */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.06}
          minDistance={minCamDistance}
          maxDistance={maxCamDistance}
          maxPolarAngle={Math.PI / 2 - 0.05} // Protect camera from sub-surface clipping
        />
      </Canvas>

      {/* Floating 3D HUD (Minimal - 08-design.md §3) */}
      <div className="absolute top-20 left-4 z-10 flex flex-col gap-2 pointer-events-none">
        
        {/* Safe-area spacer for notches */}
        <div className="h-[env(safe-area-inset-top)]" />

        {/* Hotspot explored status badge */}
        <div className="px-3.5 py-2 bg-hud-bg text-stone-beige rounded-xl border border-laterite/30 shadow-lg pointer-events-auto flex items-center gap-2.5 max-w-xs backdrop-blur-md">
          <div className="h-5 w-5 rounded-full bg-laterite flex items-center justify-center text-[10px] font-bold font-mono">
            {exploredCount}
          </div>
          <div>
            <span className="text-[9px] font-mono text-stone-beige/55 uppercase tracking-wider block leading-none mb-0.5">
              EXPLORATION STATE
            </span>
            <span className="text-xs font-semibold text-stone-beige">
              {exploredCount === totalHotspots && totalHotspots > 0 ? (
                <span className="text-green-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Fully Explored
                </span>
              ) : (
                `${exploredCount} of ${totalHotspots} landmarks visited`
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Compass / Orientation indicator inside HUD */}
      <div className="absolute bottom-4 right-4 z-10 pointer-events-none flex flex-col items-end gap-2.5">
        
        {/* On-screen Joypad/Zone Overlay for Mobile Traverse Fly-Forward (Prompt 3 rule) */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <button
            onClick={handleFlyForward}
            className="md:hidden h-12 w-28 bg-hud-bg hover:bg-basalt/90 border border-laterite/40 text-stone-beige rounded-full flex items-center justify-center gap-1.5 shadow-lg shadow-black/35 font-mono text-[10px] uppercase font-bold tracking-wider active:scale-95 transition-transform"
            aria-label="Fly forward inside fortress"
          >
            <ArrowUp className="w-4 h-4 text-laterite" />
            <span>Fly Forward</span>
          </button>
        </div>

        {/* Active Compass Pin */}
        <div className="px-3.5 py-2 bg-hud-bg text-stone-beige rounded-xl border border-laterite/30 shadow-lg flex items-center gap-2 backdrop-blur-md">
          <Compass className="w-4 h-4 text-laterite animate-pulse" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-stone-beige/80">3D Compass: N</span>
        </div>
      </div>
    </div>
  );
}
