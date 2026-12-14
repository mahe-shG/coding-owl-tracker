'use client';

import React, { useEffect, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import type { OwlMood } from '@/types/coding-owl';
import { cn } from '@/lib/utils';

interface OwlMascotProps {
  mood: OwlMood;
  speech: string;
  celebrationKey: number;
}

interface MoodVisualConfig {
  label: string;
  irisColor: string;
  glowColor: string;
  browRotate: number; // degrees for left brow (right mirrors)
  browY: number;
  upperLidCoverage: number; // 0 (wide) to 0.72 (slit)
  lowerLidCoverage: number;
  pupilRx: number;
  pupilRy: number;
  badgeTone: string;
}

const MOOD_CONFIG: Record<OwlMood, MoodVisualConfig> = {
  calm: {
    label: 'STATE 01 / CALM',
    irisColor: '#FFB020',
    glowColor: 'rgba(255, 176, 32, 0.22)',
    browRotate: -4,
    browY: 0,
    upperLidCoverage: 0.34,
    lowerLidCoverage: 0.14,
    pupilRx: 7.5,
    pupilRy: 9.5,
    badgeTone: 'text-[#FFB020] border-[#FFB020]/30 bg-[#FFB020]/10',
  },
  watching: {
    label: 'STATE 02 / WATCHING',
    irisColor: '#FFB020',
    glowColor: 'rgba(255, 176, 32, 0.36)',
    browRotate: 6,
    browY: -3,
    upperLidCoverage: 0.06,
    lowerLidCoverage: 0.04,
    pupilRx: 8.5,
    pupilRy: 11.5,
    badgeTone: 'text-[#FFB020] border-[#FFB020]/40 bg-[#FFB020]/12',
  },
  disappointed: {
    label: 'STATE 03 / DISAPPOINTED',
    irisColor: '#A8792A',
    glowColor: 'rgba(168, 121, 42, 0.16)',
    browRotate: -12,
    browY: 4,
    upperLidCoverage: 0.56,
    lowerLidCoverage: 0.12,
    pupilRx: 6,
    pupilRy: 7.5,
    badgeTone: 'text-[#C9973B] border-[#C9973B]/30 bg-[#C9973B]/10',
  },
  savage: {
    label: 'STATE 04 / SAVAGE',
    irisColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.32)',
    browRotate: 16,
    browY: 5,
    upperLidCoverage: 0.48,
    lowerLidCoverage: 0.32,
    pupilRx: 3.4,
    pupilRy: 12.5,
    badgeTone: 'text-[#F87171] border-[#EF4444]/40 bg-[#EF4444]/12',
  },
  feral: {
    label: 'STATE 05 / FERAL',
    irisColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.55)',
    browRotate: 22,
    browY: 6,
    upperLidCoverage: 0.54,
    lowerLidCoverage: 0.36,
    pupilRx: 2.3,
    pupilRy: 13.5,
    badgeTone: 'text-[#FCA5A5] border-[#EF4444]/60 bg-[#EF4444]/20',
  },
};

const EMBER_OFFSETS = [
  { id: 1, x: -42, delay: 0, dx: -10, dur: 1.5 },
  { id: 2, x: -34, delay: 0.14, dx: 8, dur: 1.7 },
  { id: 3, x: -48, delay: 0.28, dx: -6, dur: 1.4 },
  { id: 4, x: 42, delay: 0.05, dx: 10, dur: 1.55 },
  { id: 5, x: 35, delay: 0.18, dx: -8, dur: 1.65 },
  { id: 6, x: 47, delay: 0.32, dx: 7, dur: 1.45 },
];

export function OwlMascot({ mood, speech, celebrationKey }: OwlMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pupilX = useSpring(rawX, { stiffness: 180, damping: 22, mass: 0.6 });
  const pupilY = useSpring(rawY, { stiffness: 180, damping: 22, mass: 0.6 });

  const cfg = MOOD_CONFIG[mood];
  const isFeral = mood === 'feral';
  const isRedTint = mood === 'savage' || mood === 'feral';

  useEffect(() => {
    if (prefersReducedMotion) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxOffset = 7.5;
      const factor = Math.min(1, dist / 260);
      rawX.set((dx / dist) * maxOffset * factor);
      rawY.set((dy / dist) * maxOffset * factor);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReducedMotion, rawX, rawY]);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center py-3 select-none"
    >
      {/* Ambient radial halo behind the owl */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 h-44 w-64 rounded-full blur-3xl"
        animate={{
          backgroundColor: cfg.glowColor,
          scale: isFeral && !prefersReducedMotion ? [1, 1.12, 1] : 1,
          opacity: isFeral ? [0.75, 1, 0.75] : 0.85,
        }}
        transition={{
          duration: isFeral ? 1.4 : 0.6,
          repeat: isFeral && !prefersReducedMotion ? Infinity : 0,
          ease: 'easeInOut',
        }}
      />

      {/* Mood telemetry pill */}
      <div className="mb-2 flex items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]',
            cfg.badgeTone
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              isRedTint ? 'bg-[#EF4444]' : 'bg-[#FFB020]',
              (mood === 'watching' || isFeral) && !prefersReducedMotion && 'animate-pulse'
            )}
          />
          {cfg.label}
        </span>
      </div>

      {/* Detailed geometric SVG Owl Face */}
      <div className={cn('relative', isFeral && !prefersReducedMotion && 'feral-shake')}>
        {/* Restrained celebration amber particles */}
        {celebrationKey > 0 && !prefersReducedMotion && (
          <div
            key={celebrationKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            {EMBER_OFFSETS.map((ember) => (
              <motion.span
                key={`${celebrationKey}-${ember.id}`}
                initial={{ opacity: 0, x: ember.x, y: -4, scale: 0.6 }}
                animate={{
                  opacity: [0, 0.95, 0],
                  x: ember.x + ember.dx,
                  y: -58,
                  scale: [0.6, 1.1, 0.4],
                }}
                transition={{
                  duration: ember.dur,
                  delay: ember.delay,
                  ease: 'easeOut',
                }}
                className="absolute h-1.5 w-1.5 rounded-full bg-[#FFB020] shadow-[0_0_8px_#FFB020]"
              />
            ))}
          </div>
        )}

        {/* RGB split ghost SVG for feral state */}
        {isFeral && !prefersReducedMotion && (
          <svg
            aria-hidden="true"
            viewBox="0 0 260 156"
            className="pointer-events-none absolute inset-0 h-[132px] w-[220px] sm:h-[148px] sm:w-[248px] opacity-40 mix-blend-screen translate-x-[2.5px] -translate-y-[1px]"
          >
            <circle cx="84" cy="78" r="30" fill="none" stroke="#EF4444" strokeWidth="1.5" />
            <circle cx="176" cy="78" r="30" fill="none" stroke="#38BDF8" strokeWidth="1.5" />
            <path d="M40 42 L82 60 L130 50 L178 60 L220 42" fill="none" stroke="#EF4444" strokeWidth="1.5" />
          </svg>
        )}

        <svg
          role="img"
          aria-label={`Coding Owl surveillance face in ${mood} state`}
          viewBox="0 0 260 156"
          className="relative z-10 h-[132px] w-[220px] sm:h-[148px] sm:w-[248px] overflow-visible"
        >
          <defs>
            <clipPath id="owl-left-eye-clip">
              <circle cx="84" cy="78" r="28" />
            </clipPath>
            <clipPath id="owl-right-eye-clip">
              <circle cx="176" cy="78" r="28" />
            </clipPath>
            <radialGradient id="owl-iris-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={cfg.irisColor} stopOpacity="0.95" />
              <stop offset="68%" stopColor={cfg.irisColor} stopOpacity="0.55" />
              <stop offset="100%" stopColor="#07090C" stopOpacity="0.95" />
            </radialGradient>
            <linearGradient id="owl-plate-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#171D26" />
              <stop offset="100%" stopColor="#0A0D12" />
            </linearGradient>
          </defs>

          {/* Subtle optical crosshair ring */}
          <circle
            cx="130"
            cy="78"
            r="68"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="2 5"
          />
          <line x1="18" y1="78" x2="36" y2="78" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <line x1="224" y1="78" x2="242" y2="78" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

          {/* Architectural owl ear tufts & cranial silhouette */}
          <path
            d="M34 32 L68 50 L130 42 L192 50 L226 32 L214 78 C214 114 178 138 130 144 C82 138 46 114 46 78 Z"
            fill="url(#owl-plate-grad)"
            stroke="rgba(255,255,255,0.11)"
            strokeWidth="1.2"
          />

          {/* Facial disc fine inner line */}
          <path
            d="M52 78 C52 54 74 44 130 56 C186 44 208 54 208 78 C208 106 176 128 130 134 C84 128 52 106 52 78 Z"
            fill="#090C10"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
          />

          {/* Feather bridge / forehead chevrons */}
          <path
            d="M118 46 L130 60 L142 46"
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="1.2"
          />
          <path
            d="M123 38 L130 47 L137 38"
            fill="none"
            stroke={isRedTint ? 'rgba(239,68,68,0.45)' : 'rgba(255,176,32,0.35)'}
            strokeWidth="1"
          />

          {/* LEFT EYE */}
          <g>
            {/* Outer orbital socket */}
            <circle
              cx="84"
              cy="78"
              r="32"
              fill="#06080B"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.2"
            />
            <circle
              cx="84"
              cy="78"
              r="29"
              fill="none"
              stroke={cfg.irisColor}
              strokeOpacity="0.35"
              strokeWidth="0.8"
              strokeDasharray="3 3"
            />

            <g clipPath="url(#owl-left-eye-clip)">
              {/* Iris */}
              <circle cx="84" cy="78" r="28" fill="url(#owl-iris-grad)" />
              {/* Reticle ticks inside iris */}
              <circle
                cx="84"
                cy="78"
                r="19"
                fill="none"
                stroke="#07090C"
                strokeOpacity="0.4"
                strokeWidth="1"
                strokeDasharray="1 4"
              />

              {/* Cursor-tracking pupil */}
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <motion.ellipse
                  cx="84"
                  cy="78"
                  fill="#050608"
                  animate={{ rx: cfg.pupilRx, ry: cfg.pupilRy }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                />
                {/* Specular glint */}
                <circle cx="79" cy="71" r="2.2" fill="#FFFFFF" fillOpacity="0.72" />
                <circle cx="89" cy="83" r="1" fill="#FFFFFF" fillOpacity="0.35" />
              </motion.g>

              {/* Upper eyelid */}
              <motion.rect
                x="52"
                width="64"
                height="58"
                fill="#0D1117"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                animate={{ y: 48 - 58 + cfg.upperLidCoverage * 58 }}
                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              />
              {/* Lower eyelid */}
              <motion.rect
                x="52"
                width="64"
                height="48"
                fill="#0D1117"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
                animate={{ y: 108 - cfg.lowerLidCoverage * 48 }}
                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              />
            </g>

            {/* Left Brow Plate */}
            <motion.path
              d="M44 46 L114 54"
              stroke={isRedTint ? '#EF4444' : '#D5DCE6'}
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{ originX: '84px', originY: '50px' }}
              animate={{ rotate: cfg.browRotate, y: cfg.browY }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
            />
          </g>

          {/* RIGHT EYE */}
          <g>
            <circle
              cx="176"
              cy="78"
              r="32"
              fill="#06080B"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.2"
            />
            <circle
              cx="176"
              cy="78"
              r="29"
              fill="none"
              stroke={cfg.irisColor}
              strokeOpacity="0.35"
              strokeWidth="0.8"
              strokeDasharray="3 3"
            />

            <g clipPath="url(#owl-right-eye-clip)">
              <circle cx="176" cy="78" r="28" fill="url(#owl-iris-grad)" />
              <circle
                cx="176"
                cy="78"
                r="19"
                fill="none"
                stroke="#07090C"
                strokeOpacity="0.4"
                strokeWidth="1"
                strokeDasharray="1 4"
              />

              <motion.g style={{ x: pupilX, y: pupilY }}>
                <motion.ellipse
                  cx="176"
                  cy="78"
                  fill="#050608"
                  animate={{ rx: cfg.pupilRx, ry: cfg.pupilRy }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                />
                <circle cx="171" cy="71" r="2.2" fill="#FFFFFF" fillOpacity="0.72" />
                <circle cx="181" cy="83" r="1" fill="#FFFFFF" fillOpacity="0.35" />
              </motion.g>

              <motion.rect
                x="144"
                width="64"
                height="58"
                fill="#0D1117"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                animate={{ y: 48 - 58 + cfg.upperLidCoverage * 58 }}
                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              />
              <motion.rect
                x="144"
                width="64"
                height="48"
                fill="#0D1117"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
                animate={{ y: 108 - cfg.lowerLidCoverage * 48 }}
                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              />
            </g>

            {/* Right Brow Plate */}
            <motion.path
              d="M216 46 L146 54"
              stroke={isRedTint ? '#EF4444' : '#D5DCE6'}
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{ originX: '176px', originY: '50px' }}
              animate={{ rotate: -cfg.browRotate, y: cfg.browY }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
            />
          </g>

          {/* Precision geometric beak */}
          <path
            d="M122 94 L138 94 L130 116 Z"
            fill="#19202B"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.2"
          />
          <line
            x1="130"
            y1="94"
            x2="130"
            y2="115"
            stroke={isRedTint ? 'rgba(239,68,68,0.5)' : 'rgba(255,176,32,0.45)'}
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Speech telemetry line in JetBrains Mono */}
      <div className="mt-2 min-h-[2.25rem] max-w-md px-4 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${mood}-${speech}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'font-mono text-xs leading-relaxed',
              isRedTint ? 'text-[#FCA5A5]' : 'text-[#A9B3C2]'
            )}
          >
            <span className={isRedTint ? 'text-[#EF4444]' : 'text-[#FFB020]'}>&gt;_ </span>
            {speech}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
