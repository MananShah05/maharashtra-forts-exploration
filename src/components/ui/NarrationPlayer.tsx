/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { Play, Pause, VolumeX, Volume2, HelpCircle } from "lucide-react";
import { TOKENS } from "../../styles/tokens";

interface NarrationPlayerProps {
  text: string;
  audioSrc: string;
  lang: "en" | "hi" | "mr";
  onComplete?: () => void;
}

export default function NarrationPlayer({ text, audioSrc, lang, onComplete }: NarrationPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [useSynthesisFallback, setUseSynthesisFallback] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Audio & Speech Synthesis
  useEffect(() => {
    // 1. Setup HTML5 Audio element
    const audio = new Audio();
    audio.src = audioSrc;
    audio.preload = "auto";
    audioRef.current = audio;

    // Handle audio completion
    const handleEnded = () => {
      setIsPlaying(false);
      if (onComplete) onComplete();
    };

    // If audio loading fails (expected for mock CDN links), failover to SpeechSynthesis
    const handleError = () => {
      console.warn(`Audio streaming failed for ${audioSrc}. Rerouting to local WebSpeech synthesis.`);
      setUseSynthesisFallback(true);
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    // 2. Setup WebSpeech Synthesis Utterance as a bulletproof backup
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Select appropriate voice based on selected language
      const voices = window.speechSynthesis.getVoices();
      let selectedVoice = null;
      if (lang === "mr") {
        selectedVoice = voices.find(v => v.lang.startsWith("mr") || v.lang.startsWith("hi")); // Marathi fallback to Hindi voices
      } else if (lang === "hi") {
        selectedVoice = voices.find(v => v.lang.startsWith("hi"));
      } else {
        selectedVoice = voices.find(v => v.lang.startsWith("en"));
      }
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      utterance.lang = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-US";
      utterance.rate = 0.95; // Slightly slower, majestic pace for history narration

      utterance.onend = () => {
        setIsPlaying(false);
        if (onComplete) onComplete();
      };

      utterance.onerror = (e) => {
        console.error("SpeechSynthesis error:", e);
        setIsPlaying(false);
      };

      synthUtteranceRef.current = utterance;
    }

    // Auto-play on hotspot mount (per prompt rules)
    const playTimer = setTimeout(() => {
      handlePlay();
    }, 400);

    return () => {
      clearTimeout(playTimer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener("ended", handleEnded);
        audioRef.current.removeEventListener("error", handleError);
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioSrc, text, lang]);

  // Adjust volume/mute settings
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
    if ("speechSynthesis" in window) {
      if (isMuted) {
        window.speechSynthesis.cancel();
        if (isPlaying) {
          setIsPlaying(false);
        }
      }
    }
  }, [isMuted]);

  const handlePlay = () => {
    if (isMuted) {
      // If user wants to hear it, unmute first
      setIsMuted(false);
    }

    if (useSynthesisFallback && "speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Stop any current speech
      if (synthUtteranceRef.current) {
        window.speechSynthesis.speak(synthUtteranceRef.current);
        setIsPlaying(true);
      }
    } else if (audioRef.current) {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.warn("Audio element play failed, falling back to synthesis.", err);
          setUseSynthesisFallback(true);
          // Retry playing via speech synthesis
          if (synthUtteranceRef.current) {
            window.speechSynthesis.speak(synthUtteranceRef.current);
            setIsPlaying(true);
          }
        });
    }
  };

  const handlePause = () => {
    if (useSynthesisFallback && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
    } else if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const togglePlayback = () => {
    if (isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  };

  return (
    <div className="bg-[#242424] border border-[#3A3A3A] rounded-xl p-4 flex flex-col space-y-3">
      {/* Player Header / Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            {isPlaying && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D48C45] opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isPlaying ? "bg-[#D48C45]" : "bg-stone-beige/30"}`}></span>
          </span>
          <span className={`${TOKENS.typography.caption} text-[#B0AAA4]`}>
            {isPlaying ? "Narration Active" : "Narration Idle"}
          </span>
        </div>

        {/* Indicator for synthesis fallback */}
        {useSynthesisFallback && (
          <div className="flex items-center gap-1 text-[9px] font-mono text-[#D48C45] bg-[#D48C45]/10 px-1.5 py-0.5 rounded border border-[#D48C45]/20" title="Audio streaming failed. Local WebSpeech active.">
            <HelpCircle className="w-2.5 h-2.5" />
            <span>AI Voice Synthesized</span>
          </div>
        )}
      </div>

      {/* Control Buttons row */}
      <div className="flex items-center gap-3">
        {/* Play/Pause */}
        <button
          onClick={togglePlayback}
          className={`h-11 w-11 rounded-full flex items-center justify-center text-stone-beige shadow-md ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer ${
            isPlaying ? "bg-[#D48C45] hover:bg-[#D48C45]/90" : "bg-[#1A1A1A] hover:bg-[#1A1A1A]/85 border border-[#3A3A3A]"
          }`}
          aria-label={isPlaying ? "Pause audio narration" : "Play audio narration"}
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-stone-beige" /> : <Play className="w-5 h-5 fill-stone-beige ml-0.5" />}
        </button>

        {/* Mute toggle */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`h-11 w-11 rounded-full flex items-center justify-center border ${TOKENS.transitions} ${TOKENS.accessibility.focusRing} cursor-pointer ${
            isMuted 
              ? "bg-[#D48C45]/20 border-[#D48C45]/40 text-[#D48C45]" 
              : "bg-[#1A1A1A] border-[#3A3A3A] text-stone-beige hover:bg-[#242424]"
          }`}
          aria-label={isMuted ? "Unmute narration" : "Mute narration"}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>

        {/* Interactive sound waves animation when playing */}
        {isPlaying && (
          <div className="flex items-end gap-0.5 h-4 px-2 select-none" aria-hidden="true">
            <span className="w-0.5 h-2.5 bg-[#D48C45] rounded-full animate-[pulse_1.2s_infinite]"></span>
            <span className="w-0.5 h-4 bg-[#D48C45] rounded-full animate-[pulse_0.8s_infinite_0.2s]"></span>
            <span className="w-0.5 h-1.5 bg-[#D48C45] rounded-full animate-[pulse_1s_infinite_0.4s]"></span>
            <span className="w-0.5 h-3 bg-[#D48C45] rounded-full animate-[pulse_0.9s_infinite_0.1s]"></span>
          </div>
        )}
      </div>

      {/* Transcript text (Accessible: always visible) */}
      <div className="pt-2 border-t border-[#3A3A3A]">
        <span className={`${TOKENS.typography.caption} text-[#D48C45] block mb-1`}>Narration Transcript</span>
        <blockquote className="text-xs italic leading-relaxed text-[#B0AAA4] border-l-2 border-[#D48C45]/40 pl-2.5">
          "{text}"
        </blockquote>
      </div>
    </div>
  );
}
