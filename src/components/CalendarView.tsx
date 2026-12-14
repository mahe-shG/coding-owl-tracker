'use client';

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Code2, GitCommitHorizontal, ShieldAlert, X } from 'lucide-react';
import type { ChainDay, RoastIncident, TeammateProfile } from '@/types/coding-owl';
import { formatLocalDateKey } from '@/lib/mock-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface CalendarViewProps {
  chain: ChainDay[];
  users: [TeammateProfile, TeammateProfile];
  wallOfShame: RoastIncident[];
}

export function CalendarView({ chain, users, wallOfShame }: CalendarViewProps) {
  const todayKey = chain[chain.length - 1]?.date ?? '2026-12-14';
  const [cursorMonth, setCursorMonth] = useState(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return new Date(y || 2026, (m || 12) - 1, 1);
  });
  const [selectedDay, setSelectedDay] = useState<ChainDay | null>(null);

  const chainByDate = useMemo(() => {
    const map = new Map<string, ChainDay>();
    chain.forEach((d) => map.set(d.date, d));
    return map;
  }, [chain]);

  const roastByDate = useMemo(() => {
    const map = new Map<string, RoastIncident>();
    wallOfShame.forEach((r) => map.set(r.date, r));
    return map;
  }, [wallOfShame]);

  const calendarCells = useMemo(() => {
    const year = cursorMonth.getFullYear();
    const month = cursorMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay(); // 0..6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { dateKey: string | null; dayNum: number | null }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ dateKey: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      cells.push({ dateKey: formatLocalDateKey(dt), dayNum: d });
    }
    return cells;
  }, [cursorMonth]);

  const selectedRoast = selectedDay
    ? roastByDate.get(selectedDay.date) ??
      wallOfShame.find((r) => r.id === selectedDay.roastId) ??
      null
    : null;

  const monthTitle = cursorMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handleStepMonth = (delta: number) => {
    setCursorMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex-wrap">
          <div className="flex items-center gap-3">
            <CardTitle>ACCOUNTABILITY CALENDAR</CardTitle>
            <span className="font-serif text-2xl text-[#F1F4F8]">{monthTitle}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="mr-2 hidden items-center gap-3 font-mono text-[10px] text-[#8B95A5] sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#22C55E]" /> Both Done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FFB020]" /> Partial
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#EF4444]" /> Missed
              </span>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => handleStepMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleStepMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {/* Weekday headers */}
          <div className="mb-2 grid grid-cols-7 gap-2 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#667080]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          {/* Monthly day cells */}
          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateKey || !cell.dayNum) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-20 rounded-md border border-white/[0.03] bg-[#07090C]/40"
                  />
                );
              }

              const dayData = chainByDate.get(cell.dateKey);
              const roast = roastByDate.get(cell.dateKey);
              const isToday = cell.dateKey === todayKey;
              const isSelected = selectedDay?.date === cell.dateKey;
              const status = roast ? 'missed' : dayData?.status ?? null;

              const syntheticDay: ChainDay = dayData ?? {
                date: cell.dateKey,
                dayNumber: 0,
                status: roast ? 'missed' : 'pending',
                teammateADone: !roast,
                teammateBDone: !roast,
                teammateACommits: 0,
                teammateASolves: 0,
                teammateBCommits: 0,
                teammateBSolves: 0,
                teammateAXp: 0,
                teammateBXp: 0,
                roastId: roast?.id,
              };

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDay(syntheticDay)}
                  className={cn(
                    'group flex h-20 flex-col justify-between rounded-md border p-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFB020]',
                    isSelected
                      ? 'border-[#FFB020] bg-[#FFB020]/10'
                      : isToday
                      ? 'border-white/25 bg-[#121822]'
                      : 'border-white/[0.07] bg-[#07090C]/80 hover:border-white/[0.16] hover:bg-[#10151E]'
                  )}
                  aria-label={`Inspect ${cell.dateKey}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'font-mono text-xs tabular-nums',
                        isToday ? 'font-bold text-[#FFB020]' : 'text-[#C8D0DC]'
                      )}
                    >
                      {cell.dayNum}
                    </span>
                    {status && (
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full',
                          status === 'done'
                            ? 'bg-[#22C55E]'
                            : status === 'partial'
                            ? 'bg-[#FFB020]'
                            : status === 'missed'
                            ? 'bg-[#EF4444]'
                            : 'bg-white/15'
                        )}
                      />
                    )}
                  </div>

                  {dayData ? (
                    <div className="space-y-0.5 font-mono text-[9px] text-[#8B95A5] tabular-nums">
                      <p className="truncate">
                        A:{dayData.teammateACommits}c/{dayData.teammateASolves}s
                      </p>
                      <p className="truncate">
                        B:{dayData.teammateBCommits}c/{dayData.teammateBSolves}s
                      </p>
                    </div>
                  ) : roast ? (
                    <span className="font-mono text-[9px] text-[#F87171]">ROAST</span>
                  ) : (
                    <span className="font-mono text-[9px] text-[#4C5563]">—</span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Slide-over Day Inspector */}
      {selectedDay && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Daily activity log for ${selectedDay.date}`}
        >
          <div
            className="flex-1"
            onClick={() => setSelectedDay(null)}
            aria-hidden="true"
          />
          <aside className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-white/[0.1] bg-[#0E1218] p-6 shadow-2xl">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B95A5]">
                    DAILY LOG INSPECTION
                  </span>
                  <h3 className="mt-1 font-serif text-3xl text-[#F1F4F8] tabular-nums">
                    {selectedDay.date}
                  </h3>
                  <div className="mt-2">
                    <Badge
                      variant={
                        selectedDay.status === 'done'
                          ? 'done'
                          : selectedDay.status === 'partial'
                          ? 'amber'
                          : selectedDay.status === 'missed'
                          ? 'missed'
                          : 'neutral'
                      }
                    >
                      {selectedDay.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedDay(null)}
                  aria-label="Close day detail"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              {/* Per-teammate breakdown */}
              <div className="space-y-3">
                {[
                  {
                    profile: users[0],
                    done: selectedDay.teammateADone,
                    commits: selectedDay.teammateACommits,
                    solves: selectedDay.teammateASolves,
                    xp: selectedDay.teammateAXp,
                  },
                  {
                    profile: users[1],
                    done: selectedDay.teammateBDone,
                    commits: selectedDay.teammateBCommits,
                    solves: selectedDay.teammateBSolves,
                    xp: selectedDay.teammateBXp,
                  },
                ].map((entry) => (
                  <div
                    key={entry.profile.id}
                    className="rounded-lg border border-white/[0.08] bg-[#07090C] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#F1F4F8]">
                          {entry.profile.name}
                        </p>
                        <p className="font-mono text-[10px] text-[#8B95A5]">
                          @{entry.profile.githubHandle}
                        </p>
                      </div>
                      <Badge variant={entry.done ? 'done' : 'missed'}>
                        {entry.done ? 'DONE' : 'INCOMPLETE'}
                      </Badge>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 font-mono text-xs tabular-nums">
                      <div>
                        <span className="flex items-center gap-1 text-[10px] text-[#667080]">
                          <GitCommitHorizontal className="h-3 w-3" aria-hidden="true" />
                          COMMITS
                        </span>
                        <span className="text-[#F1F4F8]">{entry.commits}</span>
                      </div>
                      <div>
                        <span className="flex items-center gap-1 text-[10px] text-[#667080]">
                          <Code2 className="h-3 w-3" aria-hidden="true" />
                          SOLVES
                        </span>
                        <span className="text-[#F1F4F8]">{entry.solves}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#667080]">XP EARNED</span>
                        <span className="text-[#FFB020]">+{entry.xp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Roast on this day if any */}
              {selectedRoast ? (
                <div className="rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/[0.07] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FCA5A5]">
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      INCIDENT {selectedRoast.caseNumber}
                    </span>
                    <Badge variant="missed">{selectedRoast.severity}</Badge>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#FFB020]">
                    Culprit: {selectedRoast.culpritName} ({selectedRoast.culpritHandle})
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#E6EBF2]">
                    {selectedRoast.roastText}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-white/[0.06] bg-[#07090C]/60 p-4 text-center font-mono text-[11px] text-[#667080]">
                  No Wall of Shame incident archived for this date.
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-4">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setSelectedDay(null)}
              >
                Close Inspector
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
