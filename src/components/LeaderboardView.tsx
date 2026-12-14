'use client';

import React, { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Crown, Flame, TrendingUp } from 'lucide-react';
import type { TeammateProfile } from '@/types/coding-owl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface LeaderboardViewProps {
  users: [TeammateProfile, TeammateProfile];
}

interface MetricRow {
  key: string;
  label: string;
  unit: string;
  valA: number;
  valB: number;
}

export function LeaderboardView({ users }: LeaderboardViewProps) {
  const [userA, userB] = users;
  const overallLeaderId =
    userA.xp > userB.xp ? userA.id : userB.xp > userA.xp ? userB.id : null;

  const metrics: MetricRow[] = [
    { key: 'xp', label: 'Total XP', unit: 'XP', valA: userA.xp, valB: userB.xp },
    {
      key: 'currentStreak',
      label: 'Current Streak',
      unit: 'd',
      valA: userA.currentStreak,
      valB: userB.currentStreak,
    },
    {
      key: 'bestStreak',
      label: 'Best Streak',
      unit: 'd',
      valA: userA.bestStreak,
      valB: userB.bestStreak,
    },
    {
      key: 'commits7d',
      label: '7-Day Commits',
      unit: 'c',
      valA: userA.commits7d,
      valB: userB.commits7d,
    },
    {
      key: 'totalSolves',
      label: 'LeetCode Solves',
      unit: 's',
      valA: userA.totalSolves,
      valB: userB.totalSolves,
    },
  ];

  const weeklyChartData = useMemo(() => {
    return userA.weeklyXp.map((pt, idx) => ({
      day: pt.day,
      [userA.name]: pt.xp,
      [userB.name]: userB.weeklyXp[idx]?.xp ?? pt.xp,
    }));
  }, [userA, userB]);

  return (
    <div className="space-y-6">
      {/* Head-to-Head Header Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[userA, userB].map((user, idx) => {
          const isLeader = overallLeaderId === user.id;
          return (
            <Card
              key={user.id}
              className={cn(
                'relative overflow-hidden p-5',
                isLeader && 'border-[#FFB020]/35'
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-md border font-mono text-sm font-semibold',
                      idx === 0
                        ? 'border-[#FFB020]/40 bg-[#FFB020]/10 text-[#FFB020]'
                        : 'border-white/[0.15] bg-white/[0.05] text-[#D5DCE6]'
                    )}
                  >
                    {user.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-2xl leading-none text-[#F1F4F8]">
                        {user.name}
                      </h2>
                      {isLeader && (
                        <span
                          title="Current XP Leader"
                          className="inline-flex items-center gap-1 rounded border border-[#FFB020]/40 bg-[#FFB020]/12 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#FFB020]"
                        >
                          <Crown className="h-3 w-3" aria-hidden="true" />
                          LEAD
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[#8B95A5]">
                      @{user.githubHandle} · {user.role}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#667080]">
                    EXPERIENCE
                  </span>
                  <span className="font-serif text-3xl leading-none text-[#F1F4F8] tabular-nums">
                    {user.xp.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-4 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-[#8B95A5] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
                  {user.currentStreak}d active
                </span>
                <span>7D solves: {user.solves7d}</span>
                <Badge variant={user.todayDone ? 'done' : 'amber'} className="ml-auto">
                  {user.todayDone ? 'TODAY CLEAR' : 'PENDING'}
                </Badge>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Mirrored Head-to-Head Comparison Bars */}
      <Card>
        <CardHeader>
          <CardTitle>HEAD-TO-HEAD MIRROR TELEMETRY</CardTitle>
          <div className="flex items-center gap-4 font-mono text-[10px] text-[#8B95A5]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#FFB020]" />
              {userA.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#9AA4B2]" />
              {userB.name}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {metrics.map((m) => {
            const maxVal = Math.max(m.valA, m.valB, 1);
            const pctA = Math.round((m.valA / maxVal) * 100);
            const pctB = Math.round((m.valB / maxVal) * 100);
            const aLeads = m.valA > m.valB;
            const bLeads = m.valB > m.valA;

            return (
              <div
                key={m.key}
                className="rounded-md border border-white/[0.06] bg-[#07090C]/70 p-3"
              >
                <div className="mb-2 grid grid-cols-3 items-center font-mono text-xs tabular-nums">
                  <div className="flex items-center gap-1.5 text-left">
                    <span
                      className={cn(
                        'font-semibold',
                        aLeads ? 'text-[#FFB020]' : 'text-[#E6EBF2]'
                      )}
                    >
                      {m.valA.toLocaleString()}
                      {m.unit === 'XP' ? '' : m.unit}
                    </span>
                    {aLeads && (
                      <Crown
                        className="h-3.5 w-3.5 text-[#FFB020]"
                        aria-label={`${userA.name} leads ${m.label}`}
                      />
                    )}
                  </div>

                  <div className="text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B95A5]">
                    {m.label}
                  </div>

                  <div className="flex items-center justify-end gap-1.5 text-right">
                    {bLeads && (
                      <Crown
                        className="h-3.5 w-3.5 text-[#FFB020]"
                        aria-label={`${userB.name} leads ${m.label}`}
                      />
                    )}
                    <span
                      className={cn(
                        'font-semibold',
                        bLeads ? 'text-[#F1F4F8]' : 'text-[#C8D0DC]'
                      )}
                    >
                      {m.valB.toLocaleString()}
                      {m.unit === 'XP' ? '' : m.unit}
                    </span>
                  </div>
                </div>

                {/* Mirrored bars expanding outward from center seam */}
                <div className="grid grid-cols-2 items-center gap-1">
                  <div className="flex h-2.5 justify-end overflow-hidden rounded-l bg-white/[0.05]">
                    <div
                      className="h-full rounded-l bg-[#FFB020] transition-all duration-500"
                      style={{ width: `${pctA}%` }}
                    />
                  </div>
                  <div className="flex h-2.5 justify-start overflow-hidden rounded-r bg-white/[0.05]">
                    <div
                      className="h-full rounded-r bg-[#9AA4B2] transition-all duration-500"
                      style={{ width: `${pctB}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Weekly XP Line Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
            <CardTitle>7-DAY XP TRAJECTORY</CardTitle>
          </div>
          <span className="font-mono text-[10px] text-[#667080]">CUMULATIVE XP</span>
        </CardHeader>

        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="day"
                  stroke="#667080"
                  tick={{ fill: '#8B95A5', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                />
                <YAxis
                  stroke="#667080"
                  domain={['dataMin - 150', 'dataMax + 150']}
                  tick={{ fill: '#8B95A5', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                />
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
                <Line
                  type="monotone"
                  dataKey={userA.name}
                  stroke="#FFB020"
                  strokeWidth={2.2}
                  dot={{ r: 3.5, fill: '#FFB020', stroke: '#07090C', strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey={userB.name}
                  stroke="#9AA4B2"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={{ r: 3.5, fill: '#9AA4B2', stroke: '#07090C', strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
