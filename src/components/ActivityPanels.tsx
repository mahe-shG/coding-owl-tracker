'use client';

import React, { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Code2, GitCommitHorizontal, Terminal } from 'lucide-react';
import type { TeammateProfile } from '@/types/coding-owl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ActivityPanelsProps {
  users: [TeammateProfile, TeammateProfile];
  isLoading?: boolean;
}

function formatShortTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(11, 16);
  const month = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${month} · ${time}`;
}

export function ActivityPanels({ users, isLoading }: ActivityPanelsProps) {
  const combinedCommits = useMemo(() => {
    const items = users.flatMap((u) =>
      u.recentCommits.map((c) => ({ ...c, userName: u.name, userHandle: u.githubHandle }))
    );
    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 7);
  }, [users]);

  const combinedProblems = useMemo(() => {
    const items = users.flatMap((u) =>
      u.recentProblems.map((p) => ({ ...p, userName: u.name, userHandle: u.leetcodeHandle }))
    );
    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6);
  }, [users]);

  const difficultyData = useMemo(() => {
    const easy = users[0].leetcodeStats.easy + users[1].leetcodeStats.easy;
    const medium = users[0].leetcodeStats.medium + users[1].leetcodeStats.medium;
    const hard = users[0].leetcodeStats.hard + users[1].leetcodeStats.hard;
    return [
      { name: 'Easy', value: easy, color: '#6E7887' },
      { name: 'Medium', value: medium, color: '#FFB020' },
      { name: 'Hard', value: hard, color: '#E2E8F0' },
    ];
  }, [users]);

  const totalSolved = difficultyData.reduce((acc, d) => acc + d.value, 0);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <Skeleton className="h-4 w-44" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-md" />
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader>
            <Skeleton className="h-4 w-44" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-36 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Recent Commits Panel */}
      <Card className="lg:col-span-7">
        <CardHeader>
          <div className="flex items-center gap-2">
            <GitCommitHorizontal className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
            <CardTitle>RECENT COMMIT STREAM</CardTitle>
          </div>
          <span className="font-mono text-[10px] text-[#667080] tabular-nums">
            LAST {combinedCommits.length} PUSHES
          </span>
        </CardHeader>

        <CardContent>
          {combinedCommits.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-white/[0.1] py-10 text-center">
              <Terminal className="mb-2 h-5 w-5 text-[#667080]" aria-hidden="true" />
              <p className="font-mono text-xs text-[#8B95A5]">No commits recorded in buffer.</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {combinedCommits.map((commit) => (
                <li
                  key={commit.id}
                  className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="neutral" className="text-[#D5DCE6]">
                        {commit.repo}
                      </Badge>
                      <span className="font-mono text-[10px] text-[#FFB020]">
                        @{commit.userHandle}
                      </span>
                      <span className="font-mono text-[10px] text-[#667080] tabular-nums">
                        {commit.sha}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#E6EBF2]" title={commit.message}>
                      {commit.message}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 font-mono text-[10px] tabular-nums">
                    <span className="text-[#4ADE80]">+{commit.additions}</span>
                    <span className="text-[#F87171]">-{commit.deletions}</span>
                    <span className="text-[#8B95A5]">
                      {formatShortTimestamp(commit.timestamp)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* LeetCode Difficulty Donut + Recent Problems */}
      <Card className="lg:col-span-5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code2 className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
            <CardTitle>LEETCODE TELEMETRY</CardTitle>
          </div>
          <span className="font-mono text-[10px] text-[#667080] tabular-nums">
            {totalSolved} TOTAL SOLVES
          </span>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Donut + Breakdown */}
          <div className="flex flex-col items-center gap-4 rounded-md border border-white/[0.06] bg-[#07090C]/70 p-3 sm:flex-row">
            <div className="relative h-32 w-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={38}
                    outerRadius={54}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {difficultyData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0E1218',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '6px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: '#F1F4F8',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-2xl leading-none text-[#F1F4F8] tabular-nums">
                  {totalSolved}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#8B95A5]">
                  SOLVED
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2">
              {difficultyData.map((d) => {
                const pct = totalSolved > 0 ? Math.round((d.value / totalSolved) * 100) : 0;
                return (
                  <div key={d.name} className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                      <span className="inline-flex items-center gap-2 text-[#C8D0DC]">
                        <span
                          className="h-2 w-2 rounded-xs"
                          style={{ backgroundColor: d.color }}
                        />
                        {d.name}
                      </span>
                      <span className="text-[#F1F4F8]">
                        {d.value}{' '}
                        <span className="text-[#667080]">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: d.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Problems */}
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#667080]">
              RECENT ACCEPTED SUBMISSIONS
            </p>
            <ul className="divide-y divide-white/[0.06]">
              {combinedProblems.map((prob) => (
                <li
                  key={prob.id}
                  className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[#E6EBF2]">{prob.title}</p>
                    <p className="font-mono text-[10px] text-[#8B95A5] tabular-nums">
                      {prob.userHandle} · {prob.language} · {prob.runtimeMs}ms
                    </p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider',
                      prob.difficulty === 'Hard'
                        ? 'border-white/25 bg-white/[0.08] text-[#F1F4F8]'
                        : prob.difficulty === 'Medium'
                        ? 'border-[#FFB020]/35 bg-[#FFB020]/10 text-[#FFB020]'
                        : 'border-white/[0.08] bg-white/[0.03] text-[#9AA4B2]'
                    )}
                  >
                    {prob.difficulty}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
