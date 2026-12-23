"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Minimalist geometric "M" with a rising financial graph line & wallet fold, Grape-to-Fuchsia gradient */
export function MonExpGrapeLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={cn(
        "h-8 w-8 drop-shadow-[0_4px_12px_rgba(168,85,247,0.4)]",
        className
      )}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="grapeGradient"
          x1="4"
          y1="4"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      {/* Sleek wallet fold frame */}
      <rect
        x="3"
        y="5"
        width="42"
        height="38"
        rx="12"
        fill="url(#grapeGradient)"
        fillOpacity="0.14"
        stroke="url(#grapeGradient)"
        strokeWidth="1.75"
      />
      {/* Wallet flap notch */}
      <path
        d="M32 18H45V26H32C29.8 26 28 24.2 28 22C28 19.8 29.8 18 32 18Z"
        fill="url(#grapeGradient)"
        fillOpacity="0.22"
      />
      {/* Geometric "M" incorporating a rising financial graph line */}
      <path
        d="M11.5 33V16.5L20 25L27.5 17.5L36.5 14"
        stroke="url(#grapeGradient)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36.5 14V33"
        stroke="url(#grapeGradient)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Rising graph arrow tip */}
      <path
        d="M32.5 13.5L36.5 14L35.5 18"
        stroke="#f5d0fe"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Cute animated purple owl mascot sitting on the edge of the AI Insight card */
export function PurpleOwlMascot({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 72 72"
      fill="none"
      className={cn("h-14 w-14", className)}
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="owlBodyGrad" x1="14" y1="14" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      {/* Ear tufts */}
      <path d="M20 20L15 10L27 16Z" fill="#9333ea" />
      <path d="M52 20L57 10L45 16Z" fill="#c026d3" />
      {/* Body */}
      <rect x="16" y="15" width="40" height="44" rx="20" fill="url(#owlBodyGrad)" />
      {/* Belly */}
      <ellipse cx="36" cy="45" rx="12" ry="11" fill="#f5d0fe" fillOpacity="0.22" />
      {/* Eyes */}
      <circle cx="27" cy="30" r="7.5" fill="#09090b" />
      <circle cx="45" cy="30" r="7.5" fill="#09090b" />
      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
        transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
        style={{ originY: "30px" }}
      >
        <circle cx="28" cy="29.5" r="3" fill="#f4f4f5" />
        <circle cx="46" cy="29.5" r="3" fill="#f4f4f5" />
        <circle cx="29" cy="28.5" r="1" fill="#d946ef" />
        <circle cx="47" cy="28.5" r="1" fill="#d946ef" />
      </motion.g>
      {/* Beak */}
      <path d="M33 35L36 40L39 35Z" fill="#fbbf24" />
      {/* Feet */}
      <path d="M26 59L24 63M29 59L29 63M43 59L43 63M46 59L48 63" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
    </motion.svg>
  );
}

/** Playful cartoon sleeping piggy bank for empty/onboarding states */
export function SleepingPiggyIllustration({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 120 100"
      fill="none"
      className={cn("h-24 w-28", className)}
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="piggyGrad" x1="20" y1="25" x2="96" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ec4899" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {/* Coin slot */}
      <rect x="52" y="25" width="16" height="3.5" rx="1.75" fill="#18181b" />
      {/* Ears */}
      <path d="M35 34L28 21L44 28Z" fill="#9333ea" />
      <path d="M77 31L85 20L87 35Z" fill="#db2777" />
      {/* Body */}
      <ellipse cx="58" cy="54" rx="34" ry="26" fill="url(#piggyGrad)" />
      {/* Snout */}
      <ellipse cx="92" cy="54" rx="8" ry="11" fill="#f472b6" />
      <circle cx="91" cy="51" r="1.6" fill="#500724" />
      <circle cx="91" cy="57" r="1.6" fill="#500724" />
      {/* Sleeping closed eye */}
      <path d="M70 46C72 49 76 49 78 46" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Legs */}
      <rect x="37" y="75" width="9" height="10" rx="4" fill="#9333ea" />
      <rect x="68" y="75" width="9" height="10" rx="4" fill="#db2777" />
      {/* Floating Zzz */}
      <motion.text
        x="86"
        y="24"
        fill="#e879f9"
        fontSize="11"
        fontWeight="700"
        animate={{ opacity: [0.2, 1, 0.2], y: [24, 18, 24] }}
        transition={{ duration: 2.8, repeat: Infinity }}
      >
        Zzz
      </motion.text>
    </motion.svg>
  );
}

/** Playful cartoon floating rocket for empty lists */
export function FloatingRocketIllustration({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 110 110"
      fill="none"
      className={cn("h-24 w-24", className)}
      animate={{ y: [-4, 4, -4], rotate: [-2, 2, -2] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rocketGrad" x1="35" y1="16" x2="75" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      {/* Fins */}
      <path d="M38 58L24 72L39 74Z" fill="#7c3aed" />
      <path d="M72 58L86 72L71 74Z" fill="#c026d3" />
      {/* Body */}
      <path
        d="M55 16C68 28 73 46 71 72H39C37 46 42 28 55 16Z"
        fill="url(#rocketGrad)"
      />
      {/* Window */}
      <circle cx="55" cy="44" r="8.5" fill="#09090b" stroke="#f5d0fe" strokeWidth="2" />
      <circle cx="53" cy="42" r="2.2" fill="#e879f9" fillOpacity="0.6" />
      {/* Exhaust flame */}
      <motion.path
        d="M47 74L55 94L63 74Z"
        fill="#fbbf24"
        animate={{ scaleY: [0.85, 1.15, 0.85], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 0.7, repeat: Infinity }}
        style={{ originY: "74px" }}
      />
    </motion.svg>
  );
}

/** Gentle, non-judgmental shrugging cartoon character when a No-Spend Day is broken */
export function ShruggingMascot({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 110 90"
      fill="none"
      className={cn("h-20 w-24", className)}
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shrugGrad" x1="30" y1="15" x2="80" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      {/* Left & Right shrugging arms */}
      <motion.path
        d="M32 52C22 48 16 42 15 34"
        stroke="#c084fc"
        strokeWidth="5"
        strokeLinecap="round"
        animate={{ rotate: [0, -8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ originX: "32px", originY: "52px" }}
      />
      <motion.path
        d="M78 52C88 48 94 42 95 34"
        stroke="#e879f9"
        strokeWidth="5"
        strokeLinecap="round"
        animate={{ rotate: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ originX: "78px", originY: "52px" }}
      />
      {/* Body */}
      <circle cx="55" cy="48" r="24" fill="url(#shrugGrad)" />
      {/* Friendly eyes & small smile */}
      <circle cx="47" cy="44" r="2.6" fill="#09090b" />
      <circle cx="63" cy="44" r="2.6" fill="#09090b" />
      <path d="M49 54C52 56.5 58 56.5 61 54" stroke="#09090b" strokeWidth="2.2" strokeLinecap="round" />
    </motion.svg>
  );
}

/** Cute Robot Girl AI Assistant avatar with Grape/Purple gradient face, headset ears, and expressive eyes */
export function RobotGirlAvatar({
  isOpen = false,
  className,
}: {
  isOpen?: boolean;
  className?: string;
}) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      className={cn("h-8 w-8", className)}
      animate={{
        rotate: isOpen ? -8 : 0,
        scale: isOpen ? 1.06 : 1,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="robotGirlFaceGrad"
          x1="8"
          y1="8"
          x2="40"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
      </defs>

      {/* Headset band */}
      <path
        d="M11 23C11 14 16.8 8 24 8C31.2 8 37 14 37 23"
        stroke="#e879f9"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Cute robot headset ears */}
      <rect x="6.5" y="19" width="5" height="10" rx="2.5" fill="#c026d3" />
      <rect x="36.5" y="19" width="5" height="10" rx="2.5" fill="#8b5cf6" />
      {/* Tiny antenna */}
      <path d="M24 8V4.5" stroke="#f0abfc" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="4" r="2" fill="#f5d0fe" />

      {/* Circular face */}
      <circle cx="24" cy="25" r="14.5" fill="url(#robotGirlFaceGrad)" />
      {/* Visor / inner face sheen */}
      <rect
        x="13"
        y="17.5"
        width="22"
        height="15"
        rx="7.5"
        fill="#09090b"
        fillOpacity="0.72"
      />

      {/* Large friendly eyes (blink/wink expression when chat is open) */}
      <motion.g
        animate={
          isOpen
            ? { scaleY: [1, 0.15, 1] }
            : { scaleY: [1, 1, 0.12, 1, 1] }
        }
        transition={
          isOpen
            ? { duration: 0.35, repeat: 1 }
            : { duration: 4.5, repeat: Infinity, times: [0, 0.47, 0.5, 0.53, 1] }
        }
        style={{ originY: "23.5px" }}
      >
        <circle cx="19" cy="23.5" r="2.7" fill="#f5d0fe" />
        <circle cx="29" cy="23.5" r="2.7" fill="#f5d0fe" />
        <circle cx="19.8" cy="22.7" r="0.9" fill="#ffffff" />
        <circle cx="29.8" cy="22.7" r="0.9" fill="#ffffff" />
      </motion.g>

      {/* Subtle blush */}
      <circle cx="15.5" cy="26.5" r="1.4" fill="#f472b6" fillOpacity="0.55" />
      <circle cx="32.5" cy="26.5" r="1.4" fill="#f472b6" fillOpacity="0.55" />

      {/* Subtle smile (slightly happier curve when open) */}
      <path
        d={isOpen ? "M20 27.5C21.5 30 26.5 30 28 27.5" : "M20.5 28C22 29.8 26 29.8 27.5 28"}
        stroke="#f5d0fe"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
