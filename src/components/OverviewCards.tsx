'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Clock, Flame, GitCommitHorizontal, Code2, ShieldAlert, Sparkles } from 'lucide-react';
import type { ChainDay, CodingOwlState, TeammateProfile } from '@/types/coding-owl';
import { formatLocalDateKey } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface AnimatedNumberProps {
  value: number;
  className?: string;
}

export function AnimatedNumber({ value, className }: AnimatedNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prefersReducedMotion) {
      prevRef.current = value;
      return;
    }

    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const duration = 520;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, prefersReducedMotion]);

  return (
    <span className={cn('tabular-nums', className)}>
      {prefersReducedMotion ? value : display}
    </span>
  );
}

interface MidnightClockProps {
  users: [TeammateProfile, TeammateProfile];
  isLoading?: boolean;
}

interface ClockTickEvent {
  id: string;
  hourOfDay: number;
  kind: 'commit' | 'solve';
  teammate: 'A' | 'B';
  teammateName: string;
  label: string;
  timeStr: string;
}

function subscribeClock(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function getClientClockEpochSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerClockEpochSeconds(): number {
  return 0;
}

export function MidnightClock({ users, isLoading }: MidnightClockProps) {
  const prefersReducedMotion = useReducedMotion();
  const epochSec = useSyncExternalStore(
    subscribeClock,
    getClientClockEpochSeconds,
    getServerClockEpochSeconds
  );
  const now = useMemo(() => (epochSec > 0 ? new Date(epochSec * 1000) : null), [epochSec]);
  const [hoveredTick, setHoveredTick] = useState<ClockTickEvent | null>(null);

  const todayKey = useMemo(
    () => (now ? formatLocalDateKey(now) : '2026-12-14'),
    [now]
  );

  const events = useMemo<ClockTickEvent[]>(() => {
    const list: ClockTickEvent[] = [];
    users.forEach((user, idx) => {
      const tag: 'A' | 'B' = idx === 0 ? 'A' : 'B';
      user.recentCommits.forEach((c) => {
        if (c.timestamp.startsWith(todayKey)) {
          const d = new Date(c.timestamp);
          const hh = String(d.getHours()).padStart(2, '0');
          const mm = String(d.getMinutes()).padStart(2, '0');
          list.push({
            id: c.id,
            hourOfDay: c.hourOfDay,
            kind: 'commit',
            teammate: tag,
            teammateName: user.name,
            label: `${c.repo} — ${c.message}`,
            timeStr: `${hh}:${mm}`,
          });
        }
      });
      user.recentProblems.forEach((p) => {
        if (p.timestamp.startsWith(todayKey)) {
          const d = new Date(p.timestamp);
          const hh = String(d.getHours()).padStart(2, '0');
          const mm = String(d.getMinutes()).padStart(2, '0');
          list.push({
            id: p.id,
            hourOfDay: p.hourOfDay,
            kind: 'solve',
            teammate: tag,
            teammateName: user.name,
            label: `LC: ${p.title} (${p.difficulty})`,
            timeStr: `${hh}:${mm}`,
          });
        }
      });
    });
    return list;
  }, [users, todayKey]);

  const secondsElapsed = now
    ? now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()
    : 22 * 3600 + 55 * 60;
  const totalDaySeconds = 86400;
  const secondsLeft = Math.max(0, totalDaySeconds - secondsElapsed);
  const progressRatio = secondsElapsed / totalDaySeconds;

  const hoursLeft = Math.floor(secondsLeft / 3600);
  const minsLeft = Math.floor((secondsLeft % 3600) / 60);
  const secsLeft = secondsLeft % 60;
  const countdownText = `${String(hoursLeft).padStart(2, '0')}:${String(minsLeft).padStart(2, '0')}:${String(secsLeft).padStart(2, '0')}`;

  const someoneIncomplete = !users[0].todayDone || !users[1].todayDone;
  const isCriticalWindow = secondsLeft < 3 * 3600 && someoneIncomplete;

  const size = 196;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  // Current time marker angle (-90 deg is 00:00 top)
  const currentAngleRad = ((secondsElapsed / totalDaySeconds) * 360 - 90) * (Math.PI / 180);
  const markerX = cx + Math.cos(currentAngleRad) * radius;
  const markerY = cy + Math.sin(currentAngleRad) * radius;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-4">
        <Skeleton className="h-44 w-44 rounded-full" />
        <Skeleton className="mt-3 h-4 w-32" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-between gap-2">
      <div className="flex w-full items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B95A5]">
          MIDNIGHT CLOCK / 24H
        </span>
        <Badge variant={isCriticalWindow ? 'amber' : someoneIncomplete ? 'neutral' : 'done'}>
          {isCriticalWindow
            ? 'CRITICAL < 3H'
            : someoneIncomplete
            ? 'WATCH ACTIVE'
            : 'LOCKED SAFE'}
        </Badge>
      </div>

      <div className="relative flex items-center justify-center">
        {isCriticalWindow && !prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-full border border-[#FFB020]/30"
            animate={{ scale: [0.96, 1.07, 0.96], opacity: [0.45, 0.1, 0.45] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-48 w-48 overflow-visible"
          role="img"
          aria-label={`24-hour midnight countdown ring: ${countdownText} remaining`}
        >
          {/* 24-hour subtle tick marks around outer perimeter */}
          {Array.from({ length: 24 }).map((_, h) => {
            const angle = ((h / 24) * 360 - 90) * (Math.PI / 180);
            const inner = h % 6 === 0 ? radius + 9 : radius + 11;
            const outer = radius + 15;
            return (
              <line
                key={h}
                x1={cx + Math.cos(angle) * inner}
                y1={cy + Math.sin(angle) * inner}
                x2={cx + Math.cos(angle) * outer}
                y2={cy + Math.sin(angle) * outer}
                stroke={h === 0 ? '#FFB020' : 'rgba(255,255,255,0.16)'}
                strokeWidth={h % 6 === 0 ? 1.5 : 0.8}
              />
            );
          })}

          {/* Midnight 00:00 label */}
          <text
            x={cx}
            y={cy - radius - 18}
            textAnchor="middle"
            className="fill-[#8B95A5] font-mono text-[8px] tracking-widest"
          >
            00:00
          </text>
          <text
            x={cx}
            y={cy + radius + 24}
            textAnchor="middle"
            className="fill-[#667080] font-mono text-[8px] tracking-widest"
          >
            12:00
          </text>

          {/* Background track */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="5"
          />

          {/* Elapsed day arc */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={
              isCriticalWindow
                ? '#FFB020'
                : someoneIncomplete
                ? '#D5DCE6'
                : '#22C55E'
            }
            strokeOpacity={isCriticalWindow ? 0.92 : 0.55}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${cx} ${cy})`}
          />

          {/* Plotted commit & solve event ticks */}
          {events.map((ev) => {
            const angle = ((ev.hourOfDay / 24) * 360 - 90) * (Math.PI / 180);
            const rTick = ev.teammate === 'A' ? radius - 11 : radius - 18;
            const x = cx + Math.cos(angle) * rTick;
            const y = cy + Math.sin(angle) * rTick;
            const isCommit = ev.kind === 'commit';
            return (
              <g
                key={ev.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredTick(ev)}
                onMouseLeave={() => setHoveredTick(null)}
                onFocus={() => setHoveredTick(ev)}
                onBlur={() => setHoveredTick(null)}
                tabIndex={0}
                role="button"
                aria-label={`${ev.timeStr} ${ev.teammateName} ${ev.label}`}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isCommit ? 3.5 : 3.2}
                  fill={ev.teammate === 'A' ? '#22C55E' : '#FFB020'}
                  stroke="#07090C"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}

          {/* Current time cursor dot */}
          <circle
            cx={markerX}
            cy={markerY}
            r="4.5"
            fill={isCriticalWindow ? '#FFB020' : '#F1F4F8'}
            stroke="#07090C"
            strokeWidth="1.5"
          />
        </svg>

        {/* Center countdown */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8B95A5]">
            UNTIL DEADLINE
          </span>
          <span
            className={cn(
              'mt-0.5 font-mono text-lg font-semibold tracking-tight tabular-nums',
              isCriticalWindow ? 'text-[#FFB020]' : 'text-[#F1F4F8]'
            )}
          >
            {countdownText}
          </span>
          <span className="mt-0.5 font-mono text-[10px] text-[#8B95A5] tabular-nums">
            {events.length} event{events.length === 1 ? '' : 's'} logged
          </span>
        </div>
      </div>

      {/* Hovered tick readout or legend */}
      <div className="flex min-h-[1.75rem] w-full items-center justify-center rounded border border-white/[0.06] bg-[#07090C]/70 px-2.5 py-1 text-center">
        {hoveredTick ? (
          <p className="truncate font-mono text-[10px] text-[#E6EBF2]">
            <span className="text-[#FFB020]">{hoveredTick.timeStr}</span> ·{' '}
            {hoveredTick.teammateName.split(' ')[0]} · {hoveredTick.label}
          </p>
        ) : (
          <div className="flex items-center gap-4 font-mono text-[10px] text-[#8B95A5]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              {users[0].name.split(' ')[0]} ticks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FFB020]" />
              {users[1].name.split(' ')[0]} ticks
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface StreakChainProps {
  chain: ChainDay[];
  crackingKey: number;
  lockInKey: number;
  isLoading?: boolean;
}

export function StreakChain({ chain, crackingKey, lockInKey, isLoading }: StreakChainProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hoveredDay, setHoveredDay] = useState<ChainDay | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [chain.length]);

  if (isLoading) {
    return (
      <div className="mission-panel rounded-lg p-4">
        <Skeleton className="mb-3 h-4 w-44" />
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 16 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-11 shrink-0 rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mission-panel rounded-lg p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B95A5]">
            THE CHAIN / {chain.length}-DAY INTEGRITY LOG
          </span>
          {hoveredDay && (
            <span className="rounded border border-white/[0.08] bg-[#07090C] px-2 py-0.5 font-mono text-[10px] text-[#E6EBF2] tabular-nums">
              {hoveredDay.date} ·{' '}
              <span
                className={cn(
                  hoveredDay.status === 'done'
                    ? 'text-[#4ADE80]'
                    : hoveredDay.status === 'partial'
                    ? 'text-[#FFB020]'
                    : 'text-[#F87171]'
                )}
              >
                {hoveredDay.status.toUpperCase()}
              </span>{' '}
              · A:{hoveredDay.teammateACommits}c/{hoveredDay.teammateASolves}s · B:
              {hoveredDay.teammateBCommits}c/{hoveredDay.teammateBSolves}s
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px] text-[#8B95A5]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#22C55E]" /> Both Done
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#FFB020]" /> Partial
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#EF4444]" /> Broken
          </span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex items-center gap-0.5 overflow-x-auto pb-2 pt-1"
        aria-label="Shared streak chain links"
      >
        {chain.map((day, idx) => {
          const isLast = idx === chain.length - 1;
          const isDone = day.status === 'done';
          const isPartial = day.status === 'partial';
          const isMissed = day.status === 'missed';

          const strokeColor = isDone
            ? '#22C55E'
            : isPartial
            ? '#FFB020'
            : '#EF4444';

          return (
            <motion.button
              key={`${day.date}-${isLast ? crackingKey : 0}-${isLast ? lockInKey : 0}`}
              type="button"
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay(null)}
              onFocus={() => setHoveredDay(day)}
              onBlur={() => setHoveredDay(null)}
              initial={
                isLast && crackingKey > 0 && !prefersReducedMotion
                  ? { scale: 1.18, rotate: -8 }
                  : isLast && lockInKey > 0 && !prefersReducedMotion
                  ? { scale: 0.85 }
                  : false
              }
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className={cn(
                'group relative flex shrink-0 flex-col items-center rounded px-0.5 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFB020]',
                isLast && 'bg-white/[0.03]'
              )}
              aria-label={`${day.date}: ${day.status}`}
            >
              {/* Glowing halo for current day at end */}
              {isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute inset-0 rounded blur-md opacity-40',
                    isDone
                      ? 'bg-[#22C55E]/35'
                      : isPartial
                      ? 'bg-[#FFB020]/35'
                      : 'bg-[#EF4444]/40'
                  )}
                />
              )}

              <svg
                viewBox="0 0 42 24"
                className="relative z-10 h-6 w-10"
                aria-hidden="true"
              >
                {isMissed ? (
                  <>
                    {/* Fractured / broken chain link */}
                    <path
                      d="M17 5 H10 C6.5 5 4 8 4 12 C4 16 6.5 19 10 19 H16"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M25 5 H32 C35.5 5 38 8 38 12 C38 16 35.5 19 32 19 H26"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {/* Fracture spark */}
                    <path
                      d="M21 3 L19 10 L23 13 L20 21"
                      fill="none"
                      stroke="#FCA5A5"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    {/* Intact interlocking capsule link */}
                    <rect
                      x="3"
                      y="5"
                      width="36"
                      height="14"
                      rx="7"
                      fill={
                        isDone
                          ? 'rgba(34, 197, 94, 0.12)'
                          : 'rgba(255, 176, 32, 0.14)'
                      }
                      stroke={strokeColor}
                      strokeWidth={isLast ? 2.4 : 2}
                    />
                    <line
                      x1="13"
                      y1="12"
                      x2="29"
                      y2="12"
                      stroke={strokeColor}
                      strokeOpacity="0.5"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </svg>

              <span
                className={cn(
                  'relative z-10 mt-0.5 font-mono text-[9px] tabular-nums',
                  isLast
                    ? isDone
                      ? 'text-[#4ADE80] font-semibold'
                      : isPartial
                      ? 'text-[#FFB020] font-semibold'
                      : 'text-[#F87171] font-semibold'
                    : 'text-[#667080] group-hover:text-[#A9B3C2]'
                )}
              >
                {isLast ? 'TODAY' : day.date.slice(5)}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

interface MiniProgressRingProps {
  current: number;
  goal: number;
  label: string;
  done: boolean;
  icon: React.ReactNode;
}

function MiniProgressRing({ current, goal, label, done, icon }: MiniProgressRingProps) {
  const size = 56;
  const r = 22;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, goal > 0 ? current / goal : 0);
  const offset = c * (1 - pct);
  const ringColor = done ? '#22C55E' : current > 0 ? '#FFB020' : 'rgba(255,255,255,0.2)';

  return (
    <div className="flex items-center gap-3 rounded-md border border-white/[0.06] bg-[#07090C]/75 px-3 py-2">
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
        <svg viewBox={`0 0 ${size} ${size}`} className="h-14 w-14 -rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="3.5"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <span className="absolute font-mono text-xs font-semibold text-[#F1F4F8] tabular-nums">
          {current}/{goal}
        </span>
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[#8B95A5]">
          {icon}
          <span className="font-mono text-[10px] uppercase tracking-[0.08em]">{label}</span>
        </div>
        <p className="mt-0.5 font-mono text-[11px] text-[#C8D0DC] tabular-nums">
          {done ? 'Quota met' : 'Needs 1 before 00:00'}
        </p>
      </div>
    </div>
  );
}

interface SplitScreenTeammatesProps {
  state: CodingOwlState;
  isLoading?: boolean;
}

export function SplitScreenTeammates({ state, isLoading }: SplitScreenTeammatesProps) {
  const [userA, userB] = state.users;

  if (isLoading) {
    return (
      <div className="mission-panel grid grid-cols-1 overflow-hidden rounded-lg lg:grid-cols-2">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className={cn(
              'space-y-4 p-5',
              idx === 0 && 'border-b border-white/[0.08] lg:border-b-0 lg:border-r'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-md" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <Skeleton className="h-5 w-16" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-18 rounded-md" />
              <Skeleton className="h-18 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section
      aria-label="Teammates daily split-screen status"
      className="mission-panel relative grid grid-cols-1 overflow-hidden rounded-lg lg:grid-cols-2"
    >
      {/* Center seam reticle on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.12] bg-[#0E1218] font-mono text-[9px] text-[#8B95A5] lg:flex"
      >
        VS
      </div>

      {[userA, userB].map((user, idx) => {
        const isPending = !user.todayDone;
        return (
          <div
            key={user.id}
            className={cn(
              'relative overflow-hidden p-5 transition-colors',
              idx === 0
                ? 'border-b border-white/[0.08] lg:border-b-0 lg:border-r'
                : '',
              isPending && 'waiting-shimmer bg-[#FFB020]/[0.015]'
            )}
          >
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold',
                    user.todayDone
                      ? 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#4ADE80]'
                      : 'border-[#FFB020]/35 bg-[#FFB020]/10 text-[#FFB020]'
                  )}
                >
                  {user.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight text-[#F1F4F8]">
                      {user.name}
                    </h2>
                    <span className="font-mono text-[10px] text-[#667080]">
                      {'// '}{user.role}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#8B95A5]">
                    <span>GH:@{user.githubHandle}</span>
                    <span className="text-white/20">·</span>
                    <span>LC:{user.leetcodeHandle}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {user.todayDone ? (
                  <Badge variant="done">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    TODAY DONE
                  </Badge>
                ) : (
                  <Badge variant="amber">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    WAITING CHECK-IN
                  </Badge>
                )}
              </div>
            </div>

            {/* Progress rings for Commits and LeetCode Solves */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <MiniProgressRing
                current={user.todayCommits}
                goal={user.dailyCommitGoal}
                label="GitHub Commits"
                done={user.todayCommits >= user.dailyCommitGoal}
                icon={<GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />}
              />
              <MiniProgressRing
                current={user.todaySolves}
                goal={user.dailySolveGoal}
                label="LeetCode Solves"
                done={user.todaySolves >= user.dailySolveGoal}
                icon={<Code2 className="h-3.5 w-3.5" aria-hidden="true" />}
              />
            </div>

            {/* Footer telemetry row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-[#8B95A5] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Flame
                  className={cn(
                    'h-3.5 w-3.5',
                    user.currentStreak > 0 ? 'text-[#FFB020]' : 'text-[#EF4444]'
                  )}
                  aria-hidden="true"
                />
                STREAK: <strong className="text-[#F1F4F8]">{user.currentStreak}d</strong>
              </span>
              <span>
                7D: <strong className="text-[#F1F4F8]">{user.commits7d}c</strong> /{' '}
                <strong className="text-[#F1F4F8]">{user.solves7d}s</strong>
              </span>
              <span>
                XP: <strong className="text-[#F1F4F8]">{user.xp.toLocaleString()}</strong>
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}

interface HeroTelemetryCardProps {
  state: CodingOwlState;
  owlNode: React.ReactNode;
  isLoading?: boolean;
}

export function HeroTelemetryCard({ state, owlNode, isLoading }: HeroTelemetryCardProps) {
  const bothDone = state.users[0].todayDone && state.users[1].todayDone;

  return (
    <section
      aria-label="Mission control hero telemetry"
      className="mission-panel relative overflow-hidden rounded-lg p-5"
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left: Team Streak Headline */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FFB020]">
                TEAM STREAK / DAY {state.teamStreak}
              </span>
              {state.teamStreak === 0 && (
                <Badge variant="missed">
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  BROKEN
                </Badge>
              )}
              {bothDone && (
                <Badge variant="done">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  ALL CLEAR
                </Badge>
              )}
            </div>

            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-serif text-6xl leading-none tracking-tight text-[#F1F4F8] sm:text-7xl">
                <AnimatedNumber value={state.teamStreak} />
              </span>
              <span className="font-serif text-2xl italic text-[#8B95A5]">
                {state.teamStreak === 1 ? 'day unbroken' : 'days unbroken'}
              </span>
            </div>

            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#9AA4B2]">
              Dual accountability protocol: both teammates must log at least one GitHub commit or
              LeetCode solve before local midnight, or the owl escalates and archives the miss.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-3">
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#667080]">
                BEST STREAK
              </span>
              <span className="font-mono text-sm font-semibold text-[#F1F4F8] tabular-nums">
                {state.bestTeamStreak}d
              </span>
            </div>
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#667080]">
                INCIDENTS
              </span>
              <span className="font-mono text-sm font-semibold text-[#F1F4F8] tabular-nums">
                {state.wallOfShame.length}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#667080]">
                PROTOCOL
              </span>
              <span className="font-mono text-sm font-semibold text-[#FFB020] uppercase">
                {state.settings.roastIntensity}
              </span>
            </div>
          </div>
        </div>

        {/* Center: The Owl Eye */}
        <div className="flex items-center justify-center border-y border-white/[0.06] py-2 lg:col-span-4 lg:border-x lg:border-y-0 lg:px-4">
          {owlNode}
        </div>

        {/* Right: Midnight Clock */}
        <div className="lg:col-span-4">
          <MidnightClock users={state.users} isLoading={isLoading} />
        </div>
      </div>
    </section>
  );
}
