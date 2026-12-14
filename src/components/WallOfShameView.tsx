'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileWarning, Filter, MessageSquareWarning } from 'lucide-react';
import type { RoastIncident, RoastSeverity, TeammateProfile } from '@/types/coding-owl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface WallOfShameViewProps {
  incidents: RoastIncident[];
  users: [TeammateProfile, TeammateProfile];
}

const SEVERITIES: ('ALL' | RoastSeverity)[] = ['ALL', 'MILD', 'SPICY', 'SAVAGE', 'FERAL'];

function getStampStyles(severity: RoastSeverity): string {
  switch (severity) {
    case 'MILD':
      return 'border-[#9AA4B2]/60 text-[#C8D0DC] bg-[#9AA4B2]/10';
    case 'SPICY':
      return 'border-[#FFB020]/70 text-[#FFB020] bg-[#FFB020]/10';
    case 'SAVAGE':
      return 'border-[#EF4444]/75 text-[#F87171] bg-[#EF4444]/12';
    case 'FERAL':
      return 'border-[#EF4444] text-[#FCA5A5] bg-[#EF4444]/20 shadow-[0_0_16px_rgba(239,68,68,0.28)]';
  }
}

export function WallOfShameView({ incidents, users }: WallOfShameViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'ALL' | RoastSeverity>('ALL');
  const [culpritFilter, setCulpritFilter] = useState<'ALL' | 'teammate-a' | 'teammate-b' | 'both'>(
    'ALL'
  );

  const filtered = useMemo(() => {
    return incidents.filter((item) => {
      const matchSev = severityFilter === 'ALL' || item.severity === severityFilter;
      const matchCulprit = culpritFilter === 'ALL' || item.culpritId === culpritFilter;
      return matchSev && matchCulprit;
    });
  }, [incidents, severityFilter, culpritFilter]);

  return (
    <div className="space-y-6">
      {/* Evidence Board Header & Filters */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#EF4444]">
              EVIDENCE ARCHIVE // WALL OF SHAME
            </span>
            <h1 className="mt-1 font-serif text-3xl text-[#F1F4F8] sm:text-4xl">
              Permanent Streak-Break Dossiers
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-[#9AA4B2]">
              Every missed midnight deadline is logged, stamped by owl escalation level, paired
              with an archival meme card, and dispatched to Discord. Code habits only.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
            <span className="inline-flex items-center gap-1 text-[#8B95A5]">
              <Filter className="h-3 w-3" aria-hidden="true" />
              FILTERS:
            </span>
            {SEVERITIES.map((sev) => (
              <Button
                key={sev}
                variant={severityFilter === sev ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSeverityFilter(sev)}
                className="h-7 px-2.5 font-mono text-[10px]"
              >
                {sev}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#667080]">
            CULPRIT:
          </span>
          {[
            { id: 'ALL' as const, label: 'All Teammates' },
            { id: 'teammate-a' as const, label: users[0].name },
            { id: 'teammate-b' as const, label: users[1].name },
            { id: 'both' as const, label: 'Mutual Miss' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCulpritFilter(opt.id)}
              className={cn(
                'rounded px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer border',
                culpritFilter === opt.id
                  ? 'border-[#FFB020]/50 bg-[#FFB020]/12 text-[#FFB020]'
                  : 'border-white/[0.08] bg-[#07090C] text-[#8B95A5] hover:text-[#F1F4F8]'
              )}
            >
              {opt.label}
            </button>
          ))}

          <span className="ml-auto font-mono text-[10px] text-[#667080] tabular-nums">
            {filtered.length} CASE FILE{filtered.length === 1 ? '' : 'S'}
          </span>
        </div>
      </Card>

      {/* Case Files Grid */}
      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <FileWarning className="mb-3 h-7 w-7 text-[#667080]" aria-hidden="true" />
          <p className="font-serif text-2xl text-[#F1F4F8]">No Matching Case Files</p>
          <p className="mt-1 font-mono text-xs text-[#8B95A5]">
            Adjust the severity or culprit filter, or click &ldquo;Simulate Missed Day&rdquo; to
            generate a fresh incident.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((incident) => (
            <article
              key={incident.id}
              className="mission-panel mission-panel-hover relative flex flex-col justify-between overflow-hidden rounded-lg p-5"
            >
              {/* Top Evidence Dossier Bar + Rotated Stamp */}
              <div>
                <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#FFB020] tabular-nums">
                        CASE #{incident.caseNumber}
                      </span>
                      <span className="font-mono text-[10px] text-[#667080] tabular-nums">
                        {incident.date}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#F1F4F8]">
                      {incident.culpritName}{' '}
                      <span className="font-mono text-xs font-normal text-[#8B95A5]">
                        ({incident.culpritHandle})
                      </span>
                    </p>
                  </div>

                  {/* Rotated Stamp */}
                  <div
                    className={cn(
                      '-rotate-6 select-none rounded border-2 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-[0.18em]',
                      getStampStyles(incident.severity)
                    )}
                  >
                    {incident.severity}
                  </div>
                </div>

                {/* Roast Quote */}
                <div className="mt-4 flex gap-2.5">
                  <MessageSquareWarning
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-[#E6EBF2]">{incident.roastText}</p>
                </div>

                {/* CSS / SVG Meme Card Preview */}
                <div className="relative mt-4 overflow-hidden rounded-md border border-white/[0.1] bg-[#07090C] p-4">
                  {/* Textured scanlines & owl watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.03) 3px, rgba(255,255,255,0.03) 4px)',
                    }}
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 72"
                    className="pointer-events-none absolute right-2 top-1/2 h-20 w-32 -translate-y-1/2 opacity-[0.07]"
                  >
                    <circle cx="40" cy="36" r="18" fill="none" stroke="#FFB020" strokeWidth="2" />
                    <circle cx="80" cy="36" r="18" fill="none" stroke="#FFB020" strokeWidth="2" />
                    <circle cx="40" cy="36" r="6" fill="#EF4444" />
                    <circle cx="80" cy="36" r="6" fill="#EF4444" />
                    <path d="M55 44 L65 44 L60 56 Z" fill="#F1F4F8" />
                  </svg>

                  <div className="relative z-10 flex min-h-[108px] flex-col justify-between text-center">
                    <p className="font-sans text-sm font-black uppercase tracking-[0.08em] text-[#F1F4F8] drop-shadow-[0_2px_0_rgba(0,0,0,0.9)]">
                      {incident.memeTopCaption}
                    </p>
                    <span className="mx-auto my-2 inline-block rounded border border-white/[0.08] bg-[#0E1218] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#8B95A5]">
                      EXHIBIT // {incident.memeTag}
                    </span>
                    <p className="font-sans text-sm font-black uppercase tracking-[0.08em] text-[#FFB020] drop-shadow-[0_2px_0_rgba(0,0,0,0.9)]">
                      {incident.memeBottomCaption}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Telemetry */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 font-mono text-[10px]">
                <span className="text-[#8B95A5] tabular-nums">
                  STREAK LOST:{' '}
                  <strong className="text-[#F87171]">{incident.streakLost} days</strong>
                </span>
                {incident.sentToDiscord ? (
                  <Badge variant="done">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    SENT TO DISCORD
                  </Badge>
                ) : (
                  <Badge variant="neutral">LOCAL ARCHIVE ONLY</Badge>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
