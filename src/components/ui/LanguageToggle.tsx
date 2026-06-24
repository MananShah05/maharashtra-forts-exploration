/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useAppStore, LanguageCode } from "../../store/useAppStore";
import { TOKENS } from "../../styles/tokens";

interface LanguageToggleProps {
  availableLanguages?: {
    en?: string;
    hi?: string;
    mr?: string;
  };
  compact?: boolean;
}

export default function LanguageToggle({ availableLanguages = { en: "default" }, compact = false }: LanguageToggleProps) {
  const activeLanguage = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);

  const languages: { code: LanguageCode; label: string; local: string }[] = [
    { code: "en", label: "English", local: "EN" },
    { code: "mr", label: "Marathi", local: "मराठी" },
    { code: "hi", label: "Hindi", local: "हिंदी" },
  ];

  // Check which languages are actually available for this asset (FR-6)
  const isAvailable = (code: LanguageCode): boolean => {
    // English is always the baseline fallback
    if (code === "en") return true;
    return !!availableLanguages[code as keyof typeof availableLanguages];
  };

  const handleLanguageChange = (code: LanguageCode) => {
    if (!isAvailable(code)) {
      console.warn(`Language ${code} narration not available. Falling back to English.`);
      setLanguage("en");
      return;
    }
    setLanguage(code);
  };

  return (
    <div className="flex flex-col space-y-1">
      {!compact && (
        <span className={`${TOKENS.typography.caption} text-[#D48C45] block`}>
          Narration Language
        </span>
      )}
      <div 
        className="flex rounded-xl bg-[#242424] p-1 border border-[#3A3A3A] w-full"
        role="radiogroup"
        aria-label="Select audio narration language"
      >
        {languages.map((lang) => {
          const available = isAvailable(lang.code);
          const isSelected = activeLanguage === lang.code && available;

          return (
            <button
              key={lang.code}
              role="radio"
              aria-checked={isSelected}
              disabled={!available}
              onClick={() => handleLanguageChange(lang.code)}
              className={`flex-1 min-h-[44px] flex items-center justify-center py-2 px-3 text-xs rounded-lg font-medium ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer ${
                isSelected
                  ? "bg-[#D48C45] text-white shadow-sm font-bold"
                  : available
                  ? "text-stone-beige/70 hover:text-stone-beige hover:bg-[#2A2A2A] focus:bg-[#2A2A2A]"
                  : "text-[#B0AAA4]/25 cursor-not-allowed opacity-30"
              }`}
              title={
                available
                  ? `Switch to ${lang.label}`
                  : `${lang.label} narration unavailable for this hotspot`
              }
            >
              <span className="font-sans block text-center leading-none">
                {compact ? lang.local : `${lang.label} (${lang.local})`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
