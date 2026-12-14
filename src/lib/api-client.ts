import {
  addDays,
  createInitialState,
  EXTRA_ROAST_TEMPLATES,
  formatLocalDateKey,
  OWL_SPEECH_BY_MOOD,
  SIMULATED_COMMITS_POOL,
  SIMULATED_PROBLEMS_POOL,
} from '@/lib/mock-data';
import type {
  AppSettings,
  CheckActivityResponse,
  CodingOwlState,
  OwlMood,
  RoastIncident,
  RoastSeverity,
  SimulateRoastResponse,
  TeammateId,
  TeammateProfile,
} from '@/types/coding-owl';

const STORAGE_KEY = 'coding_owl_dashboard_state_v1';

const MOOD_ESCALATION_ORDER: OwlMood[] = [
  'calm',
  'watching',
  'disappointed',
  'savage',
  'feral',
];

const SEVERITY_BY_MOOD: Record<OwlMood, RoastSeverity> = {
  calm: 'MILD',
  watching: 'MILD',
  disappointed: 'SPICY',
  savage: 'SAVAGE',
  feral: 'FERAL',
};

function readState(): CodingOwlState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState(new Date());
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as CodingOwlState;
    if (!parsed?.users || parsed.users.length !== 2) {
      const initial = createInitialState(new Date());
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialState(new Date());
  }
}

function writeState(state: CodingOwlState): CodingOwlState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }
  return state;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getUsers(): Promise<CodingOwlState> {
  await delay(140);
  return readState();
}

export async function getWallOfShame(): Promise<RoastIncident[]> {
  await delay(120);
  return readState().wallOfShame;
}

export async function checkActivity(): Promise<CheckActivityResponse> {
  await delay(650);
  const state = readState();
  const now = new Date();
  const todayKey = formatLocalDateKey(now);
  const currentHour = now.getHours() + now.getMinutes() / 60;

  const updatedUsers = [...state.users] as [TeammateProfile, TeammateProfile];
  let deltaSummary = '';

  const userB = { ...updatedUsers[1] };
  const userA = { ...updatedUsers[0] };

  if (!userB.todayDone) {
    // Complete Teammate B's pending day with realistic commit + LeetCode solve
    const commitIdx = userB.recentCommits.length % SIMULATED_COMMITS_POOL.length;
    const problemIdx = userB.recentProblems.length % SIMULATED_PROBLEMS_POOL.length;
    const commitTemplate = SIMULATED_COMMITS_POOL[commitIdx];
    const problemTemplate = SIMULATED_PROBLEMS_POOL[problemIdx];

    const newCommit = {
      ...commitTemplate,
      id: `c-b-${Date.now()}`,
      userId: userB.id,
      timestamp: now.toISOString(),
      hourOfDay: Number(currentHour.toFixed(2)),
    };

    const newProblem = {
      ...problemTemplate,
      id: `p-b-${Date.now()}`,
      userId: userB.id,
      timestamp: now.toISOString(),
      hourOfDay: Number(Math.min(23.95, currentHour + 0.08).toFixed(2)),
    };

    userB.todayCommits += 1;
    userB.todaySolves += 1;
    userB.todayDone = true;
    userB.currentStreak += 1;
    userB.bestStreak = Math.max(userB.bestStreak, userB.currentStreak);
    userB.xp += 120;
    userB.commits7d += 1;
    userB.solves7d += 1;
    userB.totalSolves += 1;
    if (newProblem.difficulty === 'Easy') userB.leetcodeStats.easy += 1;
    if (newProblem.difficulty === 'Medium') userB.leetcodeStats.medium += 1;
    if (newProblem.difficulty === 'Hard') userB.leetcodeStats.hard += 1;
    userB.weeklyXp = userB.weeklyXp.map((pt, idx) =>
      idx === userB.weeklyXp.length - 1 ? { ...pt, xp: userB.xp } : pt
    );
    userB.recentCommits = [newCommit, ...userB.recentCommits].slice(0, 8);
    userB.recentProblems = [newProblem, ...userB.recentProblems].slice(0, 8);

    updatedUsers[1] = userB;
    deltaSummary = `${userB.name} synced +1 commit (${commitTemplate.repo}) and +1 LeetCode solve (${problemTemplate.title}). Both teammates locked in!`;
  } else {
    // Both already done: increment Maya or Devon activity slightly to reflect live sync
    const targetIdx = userA.todayCommits <= userB.todayCommits ? 0 : 1;
    const target = { ...updatedUsers[targetIdx] };
    const commitTemplate =
      SIMULATED_COMMITS_POOL[(target.recentCommits.length + 1) % SIMULATED_COMMITS_POOL.length];
    const newCommit = {
      ...commitTemplate,
      id: `c-sync-${Date.now()}`,
      userId: target.id,
      timestamp: now.toISOString(),
      hourOfDay: Number(currentHour.toFixed(2)),
    };
    target.todayCommits += 1;
    target.commits7d += 1;
    target.xp += 45;
    target.weeklyXp = target.weeklyXp.map((pt, idx) =>
      idx === target.weeklyXp.length - 1 ? { ...pt, xp: target.xp } : pt
    );
    target.recentCommits = [newCommit, ...target.recentCommits].slice(0, 8);
    updatedUsers[targetIdx] = target;
    deltaSummary = `Synced +1 fresh commit from ${target.name} on ${commitTemplate.repo}.`;
  }

  const bothDone = updatedUsers[0].todayDone && updatedUsers[1].todayDone;

  // Update chain today's entry
  const updatedChain = state.chain.map((day, idx) => {
    if (idx !== state.chain.length - 1 && day.date !== todayKey) return day;
    return {
      ...day,
      status: bothDone ? ('done' as const) : ('partial' as const),
      teammateADone: updatedUsers[0].todayDone,
      teammateBDone: updatedUsers[1].todayDone,
      teammateACommits: updatedUsers[0].todayCommits,
      teammateASolves: updatedUsers[0].todaySolves,
      teammateBCommits: updatedUsers[1].todayCommits,
      teammateBSolves: updatedUsers[1].todaySolves,
      teammateAXp: updatedUsers[0].todayCommits * 35 + updatedUsers[0].todaySolves * 45,
      teammateBXp: updatedUsers[1].todayCommits * 35 + updatedUsers[1].todaySolves * 45,
    };
  });

  // Update heatmap today's entry
  const updatedHeatmap = state.heatmap.map((day, idx) => {
    if (idx !== state.heatmap.length - 1 && day.date !== todayKey) return day;
    const aCount = updatedUsers[0].todayCommits + updatedUsers[0].todaySolves;
    const bCount = updatedUsers[1].todayCommits + updatedUsers[1].todaySolves;
    return {
      ...day,
      teammateACount: aCount,
      teammateBCount: bCount,
      combinedCount: aCount + bCount,
    };
  });

  const nextStreak = bothDone
    ? Math.max(state.teamStreak, state.chain[state.chain.length - 1]?.dayNumber || state.teamStreak + 1)
    : state.teamStreak;
  const nextMood: OwlMood = bothDone ? 'calm' : 'watching';
  const speechPool = OWL_SPEECH_BY_MOOD[nextMood];

  const nextState = writeState({
    ...state,
    users: updatedUsers,
    teamStreak: nextStreak,
    bestTeamStreak: Math.max(state.bestTeamStreak, nextStreak),
    owlMood: nextMood,
    owlSpeech: speechPool[0],
    chain: updatedChain,
    heatmap: updatedHeatmap,
    lastSyncedAt: now.toISOString(),
  });

  return {
    state: nextState,
    deltaSummary,
    bothCompletedToday: bothDone,
  };
}

export async function simulateRoast(culpritOverride?: TeammateId): Promise<SimulateRoastResponse> {
  await delay(320);
  const state = readState();
  const now = new Date();
  const todayKey = formatLocalDateKey(now);

  const previousMood = state.owlMood;
  const currentMoodIdx = MOOD_ESCALATION_ORDER.indexOf(previousMood);
  const nextMoodIdx = Math.min(MOOD_ESCALATION_ORDER.length - 1, Math.max(2, currentMoodIdx + 1));
  const nextMood = MOOD_ESCALATION_ORDER[nextMoodIdx];

  // Determine culprit: incomplete teammate first, otherwise override or teammate-b
  const culprit =
    culpritOverride === 'teammate-a'
      ? state.users[0]
      : culpritOverride === 'teammate-b'
      ? state.users[1]
      : !state.users[1].todayDone
      ? state.users[1]
      : !state.users[0].todayDone
      ? state.users[0]
      : state.users[1];

  const severity = adjustSeverityForIntensity(
    SEVERITY_BY_MOOD[nextMood],
    state.settings.roastIntensity
  );

  const matchingTemplates = EXTRA_ROAST_TEMPLATES.filter((t) => t.severity === severity);
  const template =
    matchingTemplates[state.wallOfShame.length % matchingTemplates.length] ??
    EXTRA_ROAST_TEMPLATES[state.wallOfShame.length % EXTRA_ROAST_TEMPLATES.length];

  const nextCaseNum = 40 + state.wallOfShame.length;
  const incident: RoastIncident = {
    id: `roast-${Date.now()}`,
    caseNumber: `OWL-2026-0${nextCaseNum}`,
    date: todayKey,
    timestamp: now.toISOString(),
    culpritId: culprit.id,
    culpritName: culprit.name,
    culpritHandle: `@${culprit.githubHandle}`,
    severity,
    roastText: template.roastText,
    memeTopCaption: template.memeTop,
    memeBottomCaption: template.memeBottom,
    memeTag: template.tag,
    sentToDiscord: state.settings.autoNotifyDiscord,
    streakLost: state.teamStreak,
  };

  const updatedUsers = state.users.map((u) => {
    if (u.id !== culprit.id) return u;
    return {
      ...u,
      todayDone: false,
      todayCommits: 0,
      todaySolves: 0,
      currentStreak: 0,
    };
  }) as [TeammateProfile, TeammateProfile];

  const updatedChain = state.chain.map((day, idx) => {
    if (idx !== state.chain.length - 1 && day.date !== todayKey) return day;
    return {
      ...day,
      dayNumber: 0,
      status: 'missed' as const,
      teammateADone: updatedUsers[0].todayDone,
      teammateBDone: updatedUsers[1].todayDone,
      roastId: incident.id,
    };
  });

  const speechPool = OWL_SPEECH_BY_MOOD[nextMood];
  const nextSpeech = speechPool[state.wallOfShame.length % speechPool.length];

  const nextState = writeState({
    ...state,
    users: updatedUsers,
    teamStreak: 0,
    owlMood: nextMood,
    owlSpeech: nextSpeech,
    chain: updatedChain,
    wallOfShame: [incident, ...state.wallOfShame],
    lastSyncedAt: now.toISOString(),
  });

  return {
    state: nextState,
    incident,
    previousMood,
    nextMood,
  };
}

function adjustSeverityForIntensity(
  base: RoastSeverity,
  intensity: AppSettings['roastIntensity']
): RoastSeverity {
  if (intensity === 'gentle') {
    if (base === 'FERAL') return 'SAVAGE';
    if (base === 'SAVAGE') return 'SPICY';
    return 'MILD';
  }
  if (intensity === 'brutal') {
    if (base === 'MILD') return 'SAVAGE';
    return 'FERAL';
  }
  return base;
}

export async function updateSettingsAndProfiles(payload: {
  users?: [TeammateProfile, TeammateProfile];
  settings?: AppSettings;
}): Promise<CodingOwlState> {
  await delay(150);
  const state = readState();
  const nextUsers = payload.users ?? state.users;
  const nextSettings = payload.settings ?? state.settings;
  const nextState = writeState({
    ...state,
    users: nextUsers,
    settings: nextSettings,
    lastSyncedAt: new Date().toISOString(),
  });
  return nextState;
}

export async function sendMockDiscordAlert(): Promise<{ sentAt: string; webhookMasked: string }> {
  await delay(350);
  const state = readState();
  return {
    sentAt: new Date().toISOString(),
    webhookMasked: state.settings.discordWebhookUrl,
  };
}

export async function resetDemoData(): Promise<CodingOwlState> {
  await delay(200);
  const fresh = createInitialState(new Date());
  // Ensure fresh chain/heatmap dates match current local day
  void addDays;
  return writeState(fresh);
}
