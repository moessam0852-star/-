import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

interface SugarcaneStalkSvgProps {
  className?: string;
}

export function SugarcaneStalkSvg({ className = '' }: SugarcaneStalkSvgProps) {
  return (
    <svg
      viewBox="0 0 120 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Main stalk segments */}
      <path
        d="M60 374V24"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Nodes */}
      <rect x="52" y="318" width="16" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
      <rect x="52" y="256" width="16" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
      <rect x="52" y="194" width="16" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
      <rect x="52" y="132" width="16" height="5" rx="2.5" fill="currentColor" opacity="0.85" />
      <rect x="52" y="70" width="16" height="5" rx="2.5" fill="currentColor" opacity="0.85" />

      {/* Graceful leaves */}
      <path
        d="M58 258C38 242 18 222 8 190C24 202 44 216 58 244"
        fill="currentColor"
        opacity="0.5"
      />
      <path
        d="M62 196C84 180 104 156 114 122C94 136 74 154 62 184"
        fill="currentColor"
        opacity="0.55"
      />
      <path
        d="M58 134C34 114 14 86 6 50C26 68 46 92 58 122"
        fill="currentColor"
        opacity="0.52"
      />
      <path
        d="M62 72C82 54 98 32 106 8C86 22 70 40 62 62"
        fill="currentColor"
        opacity="0.48"
      />
      <path
        d="M60 30C46 16 32 8 16 6C30 14 44 24 58 38"
        fill="currentColor"
        opacity="0.45"
      />
    </svg>
  );
}

export function SugarcaneDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center py-4 overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <div className="h-px flex-1 bg-gradient-to-l from-[#D6C7B2] via-[#D6C7B2]/60 to-transparent" />
      <svg
        viewBox="0 0 120 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-28 h-8 mx-4 text-[#2F5233]/35 shrink-0 animate-cane-leaf"
      >
        <path
          d="M10 16H110"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect x="42" y="12.5" width="3" height="7" rx="1.5" fill="currentColor" />
        <rect x="75" y="12.5" width="3" height="7" rx="1.5" fill="currentColor" />
        <path
          d="M60 16C52 8 42 5 30 6C40 12 49 15 58 16"
          fill="currentColor"
          opacity="0.7"
        />
        <path
          d="M60 16C68 24 78 27 90 26C80 20 71 17 62 16"
          fill="currentColor"
          opacity="0.7"
        />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-r from-[#D6C7B2] via-[#D6C7B2]/60 to-transparent" />
    </div>
  );
}

interface ParallaxCaneBackdropProps {
  side?: 'right' | 'left' | 'both';
  intensity?: number;
}

export function ParallaxCaneBackdrop({
  side = 'both',
  intensity = 42,
}: ParallaxCaneBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const yUp = useTransform(scrollYProgress, [0, 1], [intensity, -intensity]);
  const yDown = useTransform(scrollYProgress, [0, 1], [-intensity * 0.7, intensity * 0.7]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {(side === 'right' || side === 'both') && (
        <motion.div
          style={prefersReducedMotion ? undefined : { y: yUp }}
          className="hidden sm:block absolute -right-6 bottom-4 w-28 md:w-36 text-[#2F5233]/[0.06]"
        >
          <SugarcaneStalkSvg className="w-full h-auto animate-cane-sway" />
        </motion.div>
      )}

      {(side === 'left' || side === 'both') && (
        <motion.div
          style={prefersReducedMotion ? undefined : { y: yDown }}
          className="hidden sm:block absolute -left-6 top-6 w-24 md:w-32 text-[#2F5233]/[0.055] -scale-x-100"
        >
          <SugarcaneStalkSvg className="w-full h-auto animate-cane-sway-slow" />
        </motion.div>
      )}
    </div>
  );
}
