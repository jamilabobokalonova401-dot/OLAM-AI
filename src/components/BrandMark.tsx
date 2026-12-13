import { motion } from "motion/react";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  animated?: boolean;
}

export function BrandMark({
  size = "md",
  className = "",
  animated = true,
}: BrandMarkProps) {
  const containerSize =
    size === "sm"
      ? "h-8 w-8"
      : size === "lg"
      ? "h-16 w-16"
      : "h-10 w-10";

  const svgSize =
    size === "sm" ? "h-5 w-5" : size === "lg" ? "h-10 w-10" : "h-6 w-6";

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/90 via-blue-600/90 to-cyan-500/90 shadow-lg shadow-cyan-950/50 ring-1 ring-white/20 ${containerSize} ${className}`}
      aria-hidden="true"
    >
      {animated && (
        <motion.div
          animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.96, 1.08, 0.96] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -inset-1.5 rounded-2xl bg-gradient-to-tr from-violet-500/40 via-blue-500/35 to-cyan-400/45 blur-md"
        />
      )}

      <motion.svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 ${svgSize}`}
        animate={animated ? { rotate: 360 } : undefined}
        transition={
          animated
            ? { duration: 28, repeat: Infinity, ease: "linear" }
            : undefined
        }
      >
        <defs>
          <linearGradient id="olamGlobeGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#A5F3FC" />
          </linearGradient>
        </defs>
        {/* Outer globe sphere */}
        <circle
          cx="18"
          cy="18"
          r="12"
          stroke="url(#olamGlobeGrad)"
          strokeWidth="1.75"
        />
        {/* Vertical meridian ellipse */}
        <ellipse
          cx="18"
          cy="18"
          rx="5.5"
          ry="12"
          stroke="url(#olamGlobeGrad)"
          strokeWidth="1.4"
          strokeOpacity="0.9"
        />
        {/* Horizontal equator & parallels */}
        <path
          d="M6.5 18H29.5M8.2 12.5H27.8M8.2 23.5H27.8"
          stroke="url(#olamGlobeGrad)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />
        {/* Diagonal orbital ring */}
        <ellipse
          cx="18"
          cy="18"
          rx="15.2"
          ry="5.2"
          transform="rotate(-24 18 18)"
          stroke="#67E8F9"
          strokeWidth="1.25"
          strokeDasharray="3 2.5"
          strokeOpacity="0.85"
        />
        {/* Core node */}
        <circle cx="18" cy="18" r="2.1" fill="#FFFFFF" />
      </motion.svg>
    </div>
  );
}
