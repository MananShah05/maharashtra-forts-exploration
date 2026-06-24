/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import { Shield } from "lucide-react";

// Lazy-load routes for modular code-splitting and minimum bundle size (Prompt 1 / Prompt 3 rule)
const MapPage = lazy(() => import("./routes/MapPage"));
const FortPage = lazy(() => import("./routes/FortPage"));

// Global fallback screen for loading components in transit
function GlobalLoader() {
  return (
    <div className="w-screen h-screen bg-basalt flex flex-col items-center justify-center text-stone-beige select-none">
      <div className="flex flex-col items-center space-y-4">
        <div className="p-3 bg-laterite rounded-full border border-stone-beige/10 animate-pulse">
          <Shield className="w-8 h-8" />
        </div>
        <div className="flex items-center gap-1.5 font-mono text-xs text-stone-beige/50">
          <span className="w-1.5 h-1.5 bg-laterite rounded-full animate-ping"></span>
          <span>RETRIEVING MEMORY CORE...</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Suspense fallback={<GlobalLoader />}>
        <Routes>
          {/* Main Map Page routing */}
          <Route path="/" element={<MapPage />} />
          
          {/* Immersive Fort Scene routing */}
          <Route path="/fort/:id" element={<FortPage />} />
          
          {/* Fallback route reroutes to map */}
          <Route path="*" element={<MapPage />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
