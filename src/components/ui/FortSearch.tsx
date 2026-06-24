/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, X, MapPin } from "lucide-react";
import { TOKENS } from "../../styles/tokens";

interface FortSearchProps {
  value: string;
  onChange: (value: string) => void;
  resultCount?: number;
  totalCount?: number;
}

const POPULAR_DISTRICTS = ["Raigad", "Pune", "Satara", "Sindhudurg", "Nashik"];

export default function FortSearch({
  value,
  onChange,
  resultCount,
  totalCount,
}: FortSearchProps) {
  return (
    <div className="bg-[#1A1A1A] p-3.5 rounded-xl border border-stone-beige/10 space-y-2.5 mb-3 shrink-0 transition-all shadow-md">
      {/* Title & Badge */}
      <div className="flex items-center justify-between">
        <label
          htmlFor="fort-search-input"
          className={`${TOKENS.typography.caption} text-[#D48C45] font-bold`}
        >
          Search Fortresses
        </label>
        {resultCount !== undefined && totalCount !== undefined && (
          <span className="text-[9px] font-mono px-2 py-0.5 bg-black/40 rounded-full border border-stone-beige/10 text-stone-beige/60">
            {resultCount} / {totalCount} Matches
          </span>
        )}
      </div>

      {/* Input Box */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-4 w-4 text-stone-beige/40" />
        </span>
        <input
          id="fort-search-input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by fortress name or district..."
          className={`w-full pl-9 pr-10 py-2.5 text-xs bg-[#242424] border border-[#3A3A3A] rounded-xl text-stone-beige placeholder-stone-beige/40 transition-all min-h-[44px] ${TOKENS.accessibility.focusRing}`}
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className={`absolute inset-y-0 right-0 w-11 flex items-center justify-center text-stone-beige/40 hover:text-stone-beige ${TOKENS.transitions} cursor-pointer`}
            aria-label="Clear search input"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Quick Filters */}
      <div className="space-y-1">
        <span className="text-[8px] font-mono text-stone-beige/45 uppercase tracking-wider block font-semibold">
          Quick District Filters
        </span>
        <div className="flex overflow-x-auto flex-nowrap gap-1.5 pt-0.5 pb-0.5 no-scrollbar">
          {POPULAR_DISTRICTS.map((district) => {
            const isActive = value.toLowerCase() === district.toLowerCase();
            return (
              <button
                key={district}
                onClick={() => onChange(isActive ? "" : district)}
                className={`min-h-[32px] flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono rounded-lg border cursor-pointer ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} ${
                  isActive
                    ? "bg-[#D48C45]/20 border-[#D48C45] text-[#D48C45] font-bold"
                    : "bg-[#242424]/60 border-stone-beige/10 text-stone-beige/60 hover:border-stone-beige/25 hover:text-stone-beige"
                }`}
                aria-label={`Filter by ${district} District`}
              >
                <MapPin className="w-3 h-3" />
                <span>{district}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
