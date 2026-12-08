"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { foleyAudio } from "@/lib/audio";

export type TransitionTheme = "default" | "chicken" | "nattukozhi" | "wholesale";

interface TransitionContextValue {
  navigateWithTransition: (
    href: string,
    label?: string,
    theme?: TransitionTheme
  ) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  toggleMute: () => void;
  replayIntro: () => void;
  introCompleted: boolean;
  markIntroCompleted: () => void;
  introOpen: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function TransitionProvider({
  children,
  halalVerified,
  halalBadgeText,
}: {
  children: React.ReactNode;
  halalVerified: boolean;
  halalBadgeText: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState("AJ AZEEM JABBAR");
  const [transitionTheme, setTransitionTheme] = useState<TransitionTheme>("default");
  const [isMuted, setIsMuted] = useState(true);
  const [introOpen, setIntroOpen] = useState(false);
  const [introCompleted, setIntroCompleted] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("skipIntro") === "1") {
      setIntroCompleted(true);
      return;
    }
    if (
      window.location.pathname === "/" &&
      sessionStorage.getItem("aj_intro_seen") !== "1"
    ) {
      setIntroOpen(true);
    } else {
      setIntroCompleted(true);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) foleyAudio.stopAll();
      return next;
    });
  }, []);

  const markIntroCompleted = useCallback(() => {
    setIntroOpen(false);
    setIntroCompleted(true);
    foleyAudio.stopAll();
    if (typeof window !== "undefined") {
      sessionStorage.setItem("aj_intro_seen", "1");
    }
  }, []);

  const replayIntro = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("aj_intro_seen");
    }
    setIntroCompleted(false);
    setIntroOpen(true);
  }, []);

  const navigateWithTransition = useCallback(
    (href: string, label?: string, theme: TransitionTheme = "default") => {
      // Skip cinematic curtain for same-page hash anchors, cart actions, or admin
      if (href === pathname || href.startsWith("#") || href.startsWith("/admin")) {
        router.push(href);
        return;
      }

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        router.push(href);
        return;
      }

      if (timerRef.current) window.clearTimeout(timerRef.current);

      const resolvedLabel =
        label ||
        (href === "/chicken"
          ? "CHICKEN"
          : href === "/nattukozhi"
          ? "நாட்டுக்கோழி"
          : href === "/wholesale"
          ? "WHOLESALE"
          : href === "/delivery"
          ? "HOME DELIVERY"
          : href === "/about"
          ? "OUR CRAFT"
          : href === "/contact"
          ? "SALAMANGALAM"
          : "AJ AZEEM JABBAR");

      const resolvedTheme: TransitionTheme =
        theme !== "default"
          ? theme
          : href === "/nattukozhi"
          ? "nattukozhi"
          : href === "/chicken"
          ? "chicken"
          : href === "/wholesale"
          ? "wholesale"
          : "default";

      setTransitionLabel(resolvedLabel);
      setTransitionTheme(resolvedTheme);
      setIsTransitioning(true);
      foleyAudio.playTransitionCue(isMuted);

      // Push route behind the branded curtain at ~1050ms, complete total ~2.5s
      window.setTimeout(() => {
        router.push(href);
      }, 950);

      timerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 2450);
    },
    [pathname, router, isMuted]
  );

  return (
    <TransitionContext.Provider
      value={{
        navigateWithTransition,
        isMuted,
        setIsMuted,
        toggleMute,
        replayIntro,
        introCompleted,
        markIntroCompleted,
        introOpen,
      }}
    >
      {children}

      {/* Reusable Branded Section Transition (~2.5s cinematic continuity, skippable) */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            key="branded-route-curtain"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.58, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center px-6"
            style={{
              backgroundColor:
                transitionTheme === "nattukozhi" ? "#23160E" : "#080808",
            }}
            role="status"
            aria-live="polite"
          >
            {/* Subtle background rooster cutting-board silhouette continuity */}
            <motion.img
              src={
                transitionTheme === "nattukozhi"
                  ? "/images/nattukozhi-hero.jpg"
                  : "/images/intro-rooster-cut.jpg"
              }
              alt=""
              initial={{ scale: 1.08, opacity: 0.14 }}
              animate={{ scale: 1.0, opacity: 0.26 }}
              transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ backgroundColor: "rgba(8, 8, 8, 0.72)" }}
            />

            <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
              {/* Blade swipe gold hairline */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                className="mb-8 h-[2px] w-40 origin-left bg-[#C99B55]"
              />

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-3 text-sm tracking-[0.2em] text-[#C99B55]"
              >
                AJ AZEEM JABBAR
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.28 }}
                className={`font-display text-4xl font-bold text-[#F8F6F1] sm:text-6xl ${
                  transitionTheme === "nattukozhi" ? "font-tamil" : ""
                }`}
              >
                {transitionLabel}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className="mt-4 text-sm text-[#D4CFC4]"
              >
                {halalVerified
                  ? `${halalBadgeText} · FRESHNESS. QUALITY. TRUST.`
                  : "FRESHNESS. QUALITY. TRUST. · SALAMANGALAM"}
              </motion.p>

              <button
                type="button"
                onClick={() => {
                  if (timerRef.current) window.clearTimeout(timerRef.current);
                  setIsTransitioning(false);
                }}
                className="mt-10 border border-[#C99B55]/50 px-4 py-1.5 text-xs text-[#F8F6F1] transition hover:bg-[#C99B55] hover:text-[#080808]"
              >
                Continue immediately
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

export function useCinematicTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error("useCinematicTransition must be used within TransitionProvider");
  }
  return ctx;
}
