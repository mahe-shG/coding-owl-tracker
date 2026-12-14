'use client';

import React, { useMemo, useState } from 'react';
import type { HeatmapDay, TeammateProfile } from '@/types/coding-owl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ContributionHeatmapProps {
  heatmap: HeatmapDay[];
  users: [TeammateProfile, TeammateProfile];
  isLoading?: boolean;
}

type HeatmapMode = 'combined' | 'a' | 'b';

function getAmberCellStyle(count: number, maxThreshold: number): string {
  if (count <= 0) return 'bg-[#090C11] border-white/[0.06]';
  const ratio = count / maxThreshold;
  if (ratio <= 0.28) return 'bg-[#3A2708] border-[#FFB020]/15';
  if (ratio <= 0.55) return 'bg-[#744D0E] border-[#FFB020]/30';
  if (ratio <= 0.8) return 'bg-[#B77914] border-[#FFB020]/50';
  return 'bg-[#FFB020] border-[#FFD070]/80 shadow-[0_0_8px_rgba(255,176,32,0.28)]';
}

export function ContributionHeatmap({
  heatmap,
  users,
  isLoading,
}: ContributionHeatmapProps) {
  const [mode, setMode] = useState<HeatmapMode>('combined');
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const weeks = useMemo(() => {
    const cols: HeatmapDay[][] = [];
    for (let i = 0; i < heatmap.length; i += 7) {
      cols.push(heatmap.slice(i, i + 7));
    }
    return cols;
  }, [heatmap]);

  const totalUnits = useMemo(() => {
    return heatmap.reduce((sum, day) => {
      if (mode === 'combined') return sum + day.combinedCount;
      if (mode === 'a') return sum + day.teammateACount;
      return sum + day.teammateBCount;
    }, 0);
  }, [heatmap, mode]);

  const maxThreshold = mode === 'combined' ? 8 : 5;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-7 w-52" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full rounded-md" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-wrap">
        <div className="flex items-center gap-3">
          <CardTitle>16-WEEK CONTRIBUTION MATRIX</CardTitle>
          <span className="font-mono text-[11px] text-[#F1F4F8] tabular-nums">
            {totalUnits} units
          </span>
        </div>

        <Tabs value={mode} onValueChange={(v) => setMode(v as HeatmapMode)}>
          <TabsList aria-label="Heatmap teammate filter">
            <TabsTrigger value="combined">Combined</TabsTrigger>
            <TabsTrigger value="a">{users[0].name.split(' ')[0]} (A)</TabsTrigger>
            <TabsTrigger value="b">{users[1].name.split(' ')[0]} (B)</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex min-w-full items-start gap-1.5">
            {/* Day-of-week guide */}
            <div className="mr-1.5 flex flex-col gap-1.5 pt-5 font-mono text-[9px] text-[#667080]">
              <span className="h-3.5 leading-[14px]">D1</span>
              <span className="h-3.5 leading-[14px] opacity-0">D2</span>
              <span className="h-3.5 leading-[14px]">D3</span>
              <span className="h-3.5 leading-[14px] opacity-0">D4</span>
              <span className="h-3.5 leading-[14px]">D5</span>
              <span className="h-3.5 leading-[14px] opacity-0">D6</span>
              <span className="h-3.5 leading-[14px]">D7</span>
            </div>

            <div className="grid flex-1 grid-cols-16 gap-1.5 min-w-[420px]">
              {weeks.map((week, wIdx) => {
                const firstDate = week[0]?.date ?? '';
                const showMonth = wIdx === 0 || firstDate.endsWith('-01') || wIdx % 4 === 0;
                const monthLabel = firstDate
                  ? new Date(`${firstDate}T00:00:00`).toLocaleDateString('en-US', {
                      month: 'short',
                    })
                  : '';

                return (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    <span className="h-3.5 font-mono text-[9px] uppercase text-[#667080]">
                      {showMonth ? monthLabel : ''}
                    </span>
                    {week.map((day) => {
                      const val =
                        mode === 'combined'
                          ? day.combinedCount
                          : mode === 'a'
                          ? day.teammateACount
                          : day.teammateBCount;
                      const isSelected = hovered?.date === day.date;

                      return (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setHovered(day)}
                          onMouseLeave={() => setHovered(null)}
                          onFocus={() => setHovered(day)}
                          onBlur={() => setHovered(null)}
                          className={cn(
                            'h-3.5 w-full min-w-[14px] rounded-[3px] border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFB020]',
                            getAmberCellStyle(val, maxThreshold),
                            isSelected && 'scale-110 ring-1 ring-[#F1F4F8]'
                          )}
                          aria-label={`${day.date}: ${val} contributions`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer bar with hover tooltip readout & amber scale legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[10px] text-[#8B95A5]">
          <div className="min-h-[1rem] tabular-nums">
            {hovered ? (
              <span className="text-[#E6EBF2]">
                <span className="text-[#FFB020]">{hovered.date}</span> · Combined:{' '}
                <strong>{hovered.combinedCount}</strong> · {users[0].name.split(' ')[0]}:{' '}
                <strong>{hovered.teammateACount}</strong> · {users[1].name.split(' ')[0]}:{' '}
                <strong>{hovered.teammateBCount}</strong>
              </span>
            ) : (
              <span>Hover or focus any cell to inspect daily commit + solve density.</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <span className="h-2.5 w-2.5 rounded-[2px] border border-white/[0.06] bg-[#090C11]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#FFB020]/15 bg-[#3A2708]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#FFB020]/30 bg-[#744D0E]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#FFB020]/50 bg-[#B77914]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#FFD070]/80 bg-[#FFB020]" />
            <span>More</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
