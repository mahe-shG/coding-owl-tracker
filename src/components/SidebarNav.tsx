'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import {
  CalendarDays,
  Command,
  Flame,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import type { NavTab, OwlMood } from '@/types/coding-owl';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Command as CommandRoot } from 'cmdk';
import { cn } from '@/lib/utils';

interface SidebarNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  shameCount: number;
  owlMood: OwlMood;
  isRefreshing: boolean;
  onRefreshActivity: () => void;
  onSimulateMissedDay: () => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Dash',
    icon: LayoutDashboard,
    shortcut: 'G D',
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    shortLabel: 'Ranks',
    icon: Trophy,
    shortcut: 'G L',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    shortLabel: 'Cal',
    icon: CalendarDays,
    shortcut: 'G C',
  },
  {
    id: 'wall-of-shame',
    label: 'Wall of Shame',
    shortLabel: 'Shame',
    icon: ShieldAlert,
    shortcut: 'G W',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Config',
    icon: Settings,
    shortcut: 'G S',
  },
];

function subscribeNoop() {
  return () => {};
}

function getClientDateLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getServerDateLabel(): string {
  return '';
}

export function SidebarNav({
  activeTab,
  onSelectTab,
  shameCount,
  owlMood,
  isRefreshing,
  onRefreshActivity,
  onSimulateMissedDay,
  onResetDemo,
  children,
}: SidebarNavProps) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const dateLabel = useSyncExternalStore(
    subscribeNoop,
    getClientDateLabel,
    getServerDateLabel
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isAlertState = owlMood === 'savage' || owlMood === 'feral';

  return (
    <div className="relative min-h-screen bg-[#07090C] mission-grid-bg">
      {/* Subtle film grain overlay */}
      <div aria-hidden="true" className="film-grain-overlay fixed inset-0 z-0" />

      {/* Desktop slim icon sidebar (expands on hover) */}
      <aside
        aria-label="Primary navigation"
        className="group/sidebar fixed left-0 top-0 bottom-0 z-30 hidden w-14 flex-col justify-between border-r border-white/[0.08] bg-[#090C10]/95 backdrop-blur-md transition-[width] duration-200 ease-out hover:w-52 md:flex"
      >
        <div className="flex flex-col gap-1 p-2">
          {/* Brand emblem */}
          <div className="mb-3 flex h-10 items-center gap-3 overflow-hidden px-1.5">
            <div
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-md border',
                isAlertState
                  ? 'border-[#EF4444]/50 bg-[#EF4444]/15 text-[#EF4444]'
                  : 'border-[#FFB020]/40 bg-[#FFB020]/10 text-[#FFB020]'
              )}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="8.5" cy="11" r="3" />
                <circle cx="15.5" cy="11" r="3" />
                <path d="M12 14l-1.2 2.5h2.4L12 14z" />
                <path d="M4 6l4 2M20 6l-4 2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/sidebar:opacity-100">
              <p className="font-serif text-base leading-none text-[#F1F4F8]">Coding Owl</p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#667080]">
                NIGHT WATCH
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={cn(
                    'relative flex h-9 items-center gap-3 overflow-hidden rounded-md px-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFB020]',
                    isActive
                      ? 'bg-[#141A23] text-[#FFB020] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'text-[#8B95A5] hover:bg-white/[0.04] hover:text-[#F1F4F8]'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-[#FFB020]"
                    />
                  )}
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1 whitespace-nowrap text-xs font-medium opacity-0 transition-opacity duration-150 group-hover/sidebar:opacity-100">
                    {item.label}
                  </span>
                  {item.id === 'wall-of-shame' && shameCount > 0 && (
                    <span className="ml-auto rounded bg-[#EF4444]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#FCA5A5] opacity-0 transition-opacity duration-150 group-hover/sidebar:opacity-100 tabular-nums">
                      {shameCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom sidebar status */}
        <div className="border-t border-white/[0.08] p-2">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="flex h-9 w-full items-center gap-3 overflow-hidden rounded-md px-2.5 text-[#8B95A5] transition-colors cursor-pointer hover:bg-white/[0.04] hover:text-[#F1F4F8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFB020]"
            aria-label="Open command palette"
          >
            <Command className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap font-mono text-[11px] opacity-0 transition-opacity duration-150 group-hover/sidebar:opacity-100">
              Cmd + K
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="relative z-10 flex min-h-screen flex-col pb-20 md:pb-8 md:pl-14">
        {/* Top Mission Control Bar */}
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#07090C]/85 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-serif text-xl tracking-tight text-[#F1F4F8] md:hidden">
                Coding Owl
              </span>
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B95A5] md:inline-block">
                MISSION CONTROL // {NAV_ITEMS.find((n) => n.id === activeTab)?.label.toUpperCase()}
              </span>
              {dateLabel && (
                <span className="hidden rounded border border-white/[0.08] bg-[#0E1218] px-2 py-0.5 font-mono text-[10px] text-[#9AA4B2] sm:inline-block tabular-nums">
                  {dateLabel}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCmdOpen(true)}
                className="hidden sm:inline-flex font-mono text-[11px] text-[#9AA4B2]"
              >
                <Command className="h-3 w-3" aria-hidden="true" />
                <span>Command</span>
                <kbd className="ml-1 rounded border border-white/[0.12] bg-[#07090C] px-1 py-0.2 text-[9px] text-[#8B95A5]">
                  ⌘K
                </kbd>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={onRefreshActivity}
                disabled={isRefreshing}
                aria-label="Refresh Activity"
              >
                <RefreshCw
                  className={cn('h-3.5 w-3.5 text-[#FFB020]', isRefreshing && 'animate-spin')}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh Activity</span>
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={onSimulateMissedDay}
                aria-label="Simulate Missed Day"
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Simulate Missed Day</span>
                <span className="sm:hidden">Miss</span>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={onResetDemo}
                title="Reset demo state"
                aria-label="Reset demo data"
                className="h-7 w-7 text-[#8B95A5] hover:text-[#F1F4F8]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-white/[0.1] bg-[#090C10]/95 px-2 py-1 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={cn(
                'relative flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-md px-2 py-1 transition-colors cursor-pointer',
                isActive ? 'text-[#FFB020]' : 'text-[#8B95A5]'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono text-[9px] uppercase tracking-wider">
                {item.shortLabel}
              </span>
              {item.id === 'wall-of-shame' && shameCount > 0 && (
                <span className="absolute right-1.5 top-1 h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Cmd+K Command Palette */}
      <Dialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <DialogContent className="overflow-hidden border-white/[0.12] bg-[#0E1218] p-0">
          <DialogTitle className="sr-only">Command Palette</DialogTitle>
          <DialogDescription className="sr-only">
            Navigate views or trigger Coding Owl actions.
          </DialogDescription>
          <CommandRoot className="flex flex-col text-[#F1F4F8]">
            <div className="flex items-center border-b border-white/[0.08] px-3">
              <Command className="mr-2 h-4 w-4 shrink-0 text-[#FFB020]" aria-hidden="true" />
              <CommandRoot.Input
                placeholder="Type a command or jump to a view..."
                className="h-11 w-full bg-transparent font-mono text-xs text-[#F1F4F8] placeholder:text-[#667080] focus:outline-none"
              />
            </div>

            <CommandRoot.List className="max-h-72 overflow-y-auto p-2">
              <CommandRoot.Empty className="py-6 text-center font-mono text-xs text-[#8B95A5]">
                No matching mission command.
              </CommandRoot.Empty>

              <CommandRoot.Group
                heading="Navigation"
                className="px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#667080]"
              >
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <CommandRoot.Item
                      key={item.id}
                      value={`navigate ${item.label}`}
                      onSelect={() => {
                        onSelectTab(item.id);
                        setCmdOpen(false);
                      }}
                      className="mt-1 flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-xs text-[#E6EBF2] aria-selected:bg-[#171E29] aria-selected:text-[#FFB020]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] text-[#667080]">{item.shortcut}</span>
                    </CommandRoot.Item>
                  );
                })}
              </CommandRoot.Group>

              <CommandRoot.Group
                heading="Actions"
                className="mt-2 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#667080]"
              >
                <CommandRoot.Item
                  value="refresh activity sync github leetcode"
                  onSelect={() => {
                    setCmdOpen(false);
                    onRefreshActivity();
                  }}
                  className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#E6EBF2] aria-selected:bg-[#171E29] aria-selected:text-[#FFB020]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
                  Refresh Activity (Sync GitHub + LeetCode)
                </CommandRoot.Item>

                <CommandRoot.Item
                  value="simulate missed day roast escalation"
                  onSelect={() => {
                    setCmdOpen(false);
                    onSimulateMissedDay();
                  }}
                  className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#FCA5A5] aria-selected:bg-[#EF4444]/15 aria-selected:text-[#FCA5A5]"
                >
                  <Flame className="h-3.5 w-3.5 text-[#EF4444]" aria-hidden="true" />
                  Simulate Missed Day (Break Chain &amp; Roast)
                </CommandRoot.Item>

                <CommandRoot.Item
                  value="reset demo data restore initial"
                  onSelect={() => {
                    setCmdOpen(false);
                    onResetDemo();
                  }}
                  className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#E6EBF2] aria-selected:bg-[#171E29] aria-selected:text-[#FFB020]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Demo Data
                </CommandRoot.Item>
              </CommandRoot.Group>
            </CommandRoot.List>
          </CommandRoot>
        </DialogContent>
      </Dialog>
    </div>
  );
}
