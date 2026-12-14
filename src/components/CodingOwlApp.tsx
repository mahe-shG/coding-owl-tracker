'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import {
  checkActivity,
  getUsers,
  getWallOfShame,
  resetDemoData,
  sendMockDiscordAlert,
  simulateRoast,
  updateSettingsAndProfiles,
} from '@/lib/api-client';
import { createInitialState } from '@/lib/mock-data';
import type {
  AppSettings,
  CodingOwlState,
  NavTab,
  TeammateProfile,
} from '@/types/coding-owl';
import { SidebarNav } from '@/components/SidebarNav';
import { OwlMascot } from '@/components/OwlMascot';
import {
  HeroTelemetryCard,
  SplitScreenTeammates,
  StreakChain,
} from '@/components/OverviewCards';
import { ContributionHeatmap } from '@/components/ContributionHeatmap';
import { ActivityPanels } from '@/components/ActivityPanels';
import { LeaderboardView } from '@/components/LeaderboardView';
import { CalendarView } from '@/components/CalendarView';
import { WallOfShameView } from '@/components/WallOfShameView';
import { SettingsView } from '@/components/SettingsView';

export function CodingOwlApp() {
  const prefersReducedMotion = useReducedMotion();
  const [state, setState] = useState<CodingOwlState>(() => createInitialState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [redFlashKey, setRedFlashKey] = useState<number>(0);
  const [showRedFlash, setShowRedFlash] = useState<boolean>(false);
  const [crackingKey, setCrackingKey] = useState<number>(0);
  const [lockInKey, setLockInKey] = useState<number>(0);
  const [celebrationKey, setCelebrationKey] = useState<number>(0);

  // Hydrate persisted state from localStorage via api-client
  useEffect(() => {
    let mounted = true;
    Promise.all([getUsers(), getWallOfShame()]).then(([loadedState, incidents]) => {
      if (!mounted) return;
      setState({
        ...loadedState,
        wallOfShame: incidents,
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleRefreshActivity = useCallback(async () => {
    const wasBothDone = state.users[0].todayDone && state.users[1].todayDone;
    setIsRefreshing(true);
    try {
      const res = await checkActivity();
      setState(res.state);

      if (res.bothCompletedToday && !wasBothDone) {
        setLockInKey((k) => k + 1);
        setCelebrationKey((k) => k + 1);
        toast.success('Daily quota locked for both teammates', {
          description: res.deltaSummary,
        });
      } else {
        toast.success('Activity synced', {
          description: res.deltaSummary,
        });
      }
    } catch {
      toast.error('Sync failed', {
        description: 'Could not poll GitHub / LeetCode mock adapter.',
      });
    } finally {
      setIsRefreshing(false);
    }
  }, [state.users]);

  const handleSimulateMissedDay = useCallback(async () => {
    try {
      const res = await simulateRoast();
      setState(res.state);
      setCrackingKey((k) => k + 1);

      if (!prefersReducedMotion) {
        setRedFlashKey((k) => k + 1);
        setShowRedFlash(true);
        window.setTimeout(() => setShowRedFlash(false), 680);
      }

      toast.error(`Streak broken · Owl escalated to ${res.nextMood.toUpperCase()}`, {
        description: `${res.incident.caseNumber}: ${res.incident.culpritName} logged to Wall of Shame.`,
        action: {
          label: 'View Case',
          onClick: () => setActiveTab('wall-of-shame'),
        },
      });
    } catch {
      toast.error('Simulation failed');
    }
  }, [prefersReducedMotion]);

  const handleResetDemo = useCallback(async () => {
    const fresh = await resetDemoData();
    setState(fresh);
    toast('Demo telemetry restored', {
      description: 'Day 23 watch state & 4 archival incidents reset.',
    });
  }, []);

  const handleSaveSettings = useCallback(
    async (users: [TeammateProfile, TeammateProfile], settings: AppSettings) => {
      const next = await updateSettingsAndProfiles({ users, settings });
      setState(next);
      toast.success('Configuration saved', {
        description: 'Teammate handles, daily goals, and roast protocol updated.',
      });
    },
    []
  );

  const handleSendTestAlert = useCallback(async () => {
    const res = await sendMockDiscordAlert();
    toast.success('Mock Discord test alert dispatched', {
      description: `Delivered to ${res.webhookMasked.slice(0, 42)}...`,
    });
  }, []);

  const revealMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <>
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0E1218',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: '#F1F4F8',
            fontFamily: 'var(--font-sans)',
            fontSize: '12px',
          },
        }}
      />

      {/* Full-screen crimson flash on Simulate Missed Day */}
      <AnimatePresence>
        {showRedFlash && (
          <motion.div
            key={redFlashKey}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.42, 0.14, 0.28, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-50 bg-[#EF4444]/35 ring-4 ring-inset ring-[#EF4444]/60"
          />
        )}
      </AnimatePresence>

      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        shameCount={state.wallOfShame.length}
        owlMood={state.owlMood}
        isRefreshing={isRefreshing}
        onRefreshActivity={handleRefreshActivity}
        onSimulateMissedDay={handleSimulateMissedDay}
        onResetDemo={handleResetDemo}
      >
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            <motion.div {...revealMotion}>
              <HeroTelemetryCard
                state={state}
                isLoading={isRefreshing}
                owlNode={
                  <OwlMascot
                    mood={state.owlMood}
                    speech={state.owlSpeech}
                    celebrationKey={celebrationKey}
                  />
                }
              />
            </motion.div>

            <motion.div
              {...(prefersReducedMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.32, delay: 0.06, ease: [0.22, 1, 0.36, 1] },
                  })}
            >
              <StreakChain
                chain={state.chain}
                crackingKey={crackingKey}
                lockInKey={lockInKey}
                isLoading={isRefreshing}
              />
            </motion.div>

            <motion.div
              {...(prefersReducedMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.32, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
                  })}
            >
              <SplitScreenTeammates state={state} isLoading={isRefreshing} />
            </motion.div>

            <motion.div
              {...(prefersReducedMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.32, delay: 0.18, ease: [0.22, 1, 0.36, 1] },
                  })}
            >
              <ContributionHeatmap
                heatmap={state.heatmap}
                users={state.users}
                isLoading={isRefreshing}
              />
            </motion.div>

            <motion.div
              {...(prefersReducedMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.32, delay: 0.24, ease: [0.22, 1, 0.36, 1] },
                  })}
            >
              <ActivityPanels users={state.users} isLoading={isRefreshing} />
            </motion.div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <motion.div key="leaderboard" {...revealMotion}>
            <LeaderboardView users={state.users} />
          </motion.div>
        )}

        {activeTab === 'calendar' && (
          <motion.div key="calendar" {...revealMotion}>
            <CalendarView
              chain={state.chain}
              users={state.users}
              wallOfShame={state.wallOfShame}
            />
          </motion.div>
        )}

        {activeTab === 'wall-of-shame' && (
          <motion.div key="wall" {...revealMotion}>
            <WallOfShameView incidents={state.wallOfShame} users={state.users} />
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div key="settings" {...revealMotion}>
            <SettingsView
              key={state.lastSyncedAt}
              state={state}
              onSaveSettings={handleSaveSettings}
              onSendTestAlert={handleSendTestAlert}
              onResetDemo={handleResetDemo}
            />
          </motion.div>
        )}
      </SidebarNav>
    </>
  );
}
