"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX, ArrowRight } from "lucide-react";
import { useCinematicTransition } from "@/components/providers/TransitionContext";
import { foleyAudio } from "@/lib/audio";

export function CinematicIntroOverlay({
  halalVerified,
  halalBadgeText,
}: {
  halalVerified: boolean;
  halalBadgeText: string;
}) {
  const { introOpen, markIntroCompleted, isMuted, toggleMute } =
    useCinematicTransition();
  const [phase, setPhase] = useState<"opener" | "cut" | "reveal">("opener");
  const [hasNativeVideo, setHasNativeVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!introOpen) return;

    // Respect reduced motion accessibility immediately
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      markIntroCompleted();
      return;
    }

    // Check if raw 1080p MP4 exists in public/videos/
    fetch("/videos/Rooster_slicing_raw_chicken_meat_c28c6e8d_1080p.mp4", {
      method: "HEAD",
    })
      .then((res) => {
        if (res.ok) setHasNativeVideo(true);
      })
      .catch(() => {});

    setPhase("opener");
    if (!isMuted) {
      foleyAudio.playIntroSequence(false);
    }

    const t1 = window.setTimeout(() => setPhase("cut"), 1450);
    const t2 = window.setTimeout(() => setPhase("reveal"), 2750);
    const t3 = window.setTimeout(() => {
      markIntroCompleted();
    }, 4400);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") markIntroCompleted();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener("keydown", onKeyDown);
      foleyAudio.stopAll();
    };
  }, [introOpen, markIntroCompleted]);

  // If user unmutes mid-intro, synchronize Foley cue right away
  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    toggleMute();
    if (!nextMuted) {
      foleyAudio.playIntroSequence(false);
      if (videoRef.current) {
        videoRef.current.muted = false;
        videoRef.current.play().catch(() => {});
      }
    } else {
      foleyAudio.stopAll();
      if (videoRef.current) {
        videoRef.current.muted = true;
      }
    }
  };

  return (
    <AnimatePresence>
      {introOpen && (
        <motion.div
          key="aj-signature-intro"
          initial={{ opacity: 1 }}
          exit={{ clipPath: "inset(0 0 100% 0)", opacity: 0.96 }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[150] flex flex-col justify-between overflow-hidden bg-[#080808] text-[#F8F6F1]"
          role="dialog"
          aria-label="AJ Azeem Jabbar cinematic introduction"
        >
          {/* Visual Layer: Uses native 1080p MP4 when present, seamlessly paired with high-res rooster cutting-board sequence */}
          <div className="absolute inset-0">
            {hasNativeVideo ? (
              <video
                ref={videoRef}
                src="/videos/Rooster_slicing_raw_chicken_meat_c28c6e8d_1080p.mp4"
                poster="/images/intro-rooster-opener.jpg"
                autoPlay
                muted={isMuted}
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <motion.img
                  src="/images/intro-rooster-opener.jpg"
                  alt="Rooster behind rustic wooden cutting board with whole raw chicken and chef knife"
                  initial={{ scale: 1.02, opacity: 0 }}
                  animate={{
                    scale: phase === "opener" ? 1.07 : 1.1,
                    opacity: phase === "opener" ? 0.92 : 0,
                  }}
                  transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <motion.img
                  src="/images/intro-rooster-cut.jpg"
                  alt="Rooster slicing raw chicken meat with forged steel knife on wooden cutting board"
                  initial={{ scale: 1.08, opacity: 0 }}
                  animate={{
                    scale: phase === "cut" ? 1.02 : phase === "reveal" ? 1.0 : 1.08,
                    opacity: phase === "cut" || phase === "reveal" ? 0.94 : 0,
                  }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </>
            )}

            {/* Controlled dark neutral cinematic scrim for type contrast */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(8,8,8,0.55) 0%, rgba(8,8,8,0.25) 45%, rgba(8,8,8,0.88) 100%)",
              }}
            />
          </div>

          {/* Top Bar Controls */}
          <div className="relative z-20 flex items-center justify-between gap-2 px-4 py-4 sm:px-10 sm:py-6">
            <span className="truncate text-[10px] font-medium tracking-[0.16em] text-[#C99B55] sm:text-xs">
              SALAMANGALAM · TN
            </span>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleToggleSound}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#F8F6F1]/25 bg-[#080808]/85 px-2.5 py-1.5 text-[11px] font-medium text-[#F8F6F1] transition hover:border-[#C99B55] hover:text-[#C99B55] sm:px-3.5 sm:py-2 sm:text-xs"
                aria-label={isMuted ? "Enable intro sound" : "Mute intro sound"}
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#C99B55]" />
                )}
                <span className="sm:hidden">{isMuted ? "Sound" : "Muted"}</span>
                <span className="hidden sm:inline">
                  {isMuted ? "Enable Sound" : "Sound Active"}
                </span>
              </button>

              <button
                type="button"
                onClick={markIntroCompleted}
                className="flex shrink-0 items-center gap-1 whitespace-nowrap bg-[#F8F6F1] px-3 py-1.5 text-[11px] font-semibold text-[#080808] transition hover:bg-[#C99B55] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
              >
                <span>Skip</span>
                <span className="hidden sm:inline">Intro</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </div>

          {/* Center / Lower Brand Reveal */}
          <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-10 sm:px-10 sm:pb-16">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: phase === "opener" ? 0.45 : 1 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 h-[2px] w-28 origin-left bg-[#C99B55] sm:mb-6 sm:w-32"
            />

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl font-bold tracking-tight text-[#F8F6F1] sm:text-6xl lg:text-7xl"
            >
              AJ AZEEM JABBAR
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mt-4"
            >
              <p className="text-xs font-medium tracking-[0.14em] text-[#C99B55] sm:text-lg">
                FRESHNESS. QUALITY. TRUST.
              </p>

              {/* Strictly gated: 100% HALAL displays ONLY when halalVerified is confirmed in Admin */}
              {halalVerified ? (
                <span className="border border-[#C99B55] bg-[#151515] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#F8F6F1] sm:text-xs">
                  {halalBadgeText}
                </span>
              ) : (
                <span className="text-[11px] tracking-[0.1em] text-[#D4CFC4] sm:text-xs">
                  CHICKEN & MUTTON STALL · PREPARED DAILY
                </span>
              )}
            </motion.div>

            {/* Progress hairline */}
            <div className="mt-8 h-[2px] w-full bg-[#F8F6F1]/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 4.3, ease: "linear" }}
                className="h-full w-full origin-left bg-[#C99B55]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
