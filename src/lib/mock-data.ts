import type {
  ChainDay,
  CodingOwlState,
  CommitRecord,
  HeatmapDay,
  IntegrationItem,
  LeetCodeProblem,
  OwlMood,
  RoastIncident,
  RoastIntensity,
  RoastSeverity,
  TeammateProfile,
} from '@/types/coding-owl';

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, delta: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

// Deterministic hash so SSR and client initial state always match cleanly
function seededValue(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const OWL_SPEECH_BY_MOOD: Record<OwlMood, string[]> = {
  calm: [
    'Both terminals green. Keep the chain unbroken.',
    'Silent vigilance. Night shift logs are clean.',
    'All daily quotas satisfied before midnight.',
  ],
  watching: [
    'One teammate shipped. One terminal remains suspiciously quiet.',
    'Midnight approaches. The cursor blinks on an empty diff.',
    'Eyes locked on the commit log. One check-in pending.',
  ],
  disappointed: [
    'A 23-day streak traded for an empty contribution square.',
    'Zero commits, zero LeetCode solves. Even the linter is sighing.',
    'I expected a pull request, not a disappearing act.',
  ],
  savage: [
    'Drafting a public postmortem for a zero-line diff.',
    'That LeetCode streak did not survive a single Tuesday.',
    'Your keyboard is gathering dust while midnight clocks out.',
  ],
  feral: [
    'CONTAINMENT BREACH: STREAK TERMINATED. WALL OF SHAME UPDATED.',
    'NO COMMITS DETECTED. DISCORD WEBHOOK ARMED AND FIRING.',
    'MERCY PROTOCOL DISABLED. EVERY REPO KNOWS WHAT HAPPENED.',
  ],
};

export const EXTRA_ROAST_TEMPLATES: {
  severity: RoastSeverity;
  roastText: string;
  memeTop: string;
  memeBottom: string;
  tag: string;
}[] = [
  {
    severity: 'MILD',
    roastText:
      'Opened VS Code, stared at a clean git status for forty minutes, and closed the lid. Truly minimalist engineering.',
    memeTop: 'OPENS IDE AT 10:45 PM',
    memeBottom: 'CALLS IT ARCHITECTURAL THINKING',
    tag: 'ZERO-DIFF-SESSION',
  },
  {
    severity: 'SPICY',
    roastText:
      'Claimed "it works on my machine" without even running git commit. Even Two Sum was left on read today.',
    memeTop: '47 BROWSER TABS OPEN',
    memeBottom: 'STILL 0 COMMITS BEFORE MIDNIGHT',
    tag: 'TAB-HOARDER',
  },
  {
    severity: 'SAVAGE',
    roastText:
      'Spent three hours tweaking Neovim statusline colors and shipped precisely zero lines of production code. The owl sees the dotfiles.',
    memeTop: 'SPENDS 3 HOURS ON .VIMRC',
    memeBottom: 'FORGETS TO COMMIT ACTUAL CODE',
    tag: 'CONFIG-PROCRASTINATION',
  },
  {
    severity: 'FERAL',
    roastText:
      'Obliterated a shared team streak at the 11th hour with zero commits and zero LeetCode submissions. Incident archived to permanent telemetry.',
    memeTop: 'TEAMMATE CARRIES THE STREAK',
    memeBottom: 'YOU DROP A 0/0 BOX SCORE',
    tag: 'STREAK-ANNIHILATION',
  },
];

export const SIMULATED_COMMITS_POOL: Omit<CommitRecord, 'id' | 'userId' | 'timestamp' | 'hourOfDay'>[] = [
  {
    repo: 'pulse-telemetry',
    message: 'feat(ingest): batch span flushes with backpressure ring buffer',
    additions: 84,
    deletions: 19,
    sha: '9f4a21c',
  },
  {
    repo: 'edge-kv-cache',
    message: 'fix(eviction): enforce O(1) doubly-linked TTL sweep on cold keys',
    additions: 46,
    deletions: 12,
    sha: '3b8e90d',
  },
  {
    repo: 'nightwatch-scheduler',
    message: 'refactor(cron): guard timezone rollover around local midnight',
    additions: 63,
    deletions: 28,
    sha: 'c71d04e',
  },
];

export const SIMULATED_PROBLEMS_POOL: Omit<LeetCodeProblem, 'id' | 'userId' | 'timestamp' | 'hourOfDay'>[] = [
  {
    title: 'Design Add and Search Words Data Structure',
    slug: 'design-add-and-search-words-data-structure',
    difficulty: 'Medium',
    runtimeMs: 92,
    language: 'TypeScript',
  },
  {
    title: 'Minimum Window Substring',
    slug: 'minimum-window-substring',
    difficulty: 'Hard',
    runtimeMs: 68,
    language: 'TypeScript',
  },
  {
    title: 'Koko Eating Bananas',
    slug: 'koko-eating-bananas',
    difficulty: 'Medium',
    runtimeMs: 54,
    language: 'Rust',
  },
];

export const DEFAULT_ANCHOR_DATE = new Date('2026-12-14T22:55:00');

export function createInitialState(referenceDate: Date = DEFAULT_ANCHOR_DATE): CodingOwlState {
  const todayKey = formatLocalDateKey(referenceDate);
  const yesterdayKey = formatLocalDateKey(addDays(referenceDate, -1));
  const twoDaysAgoKey = formatLocalDateKey(addDays(referenceDate, -2));

  const mayaCommits: CommitRecord[] = [
    {
      id: 'c-a-1',
      userId: 'teammate-a',
      repo: 'edge-kv-cache',
      message: 'feat(wal): add CRC32 frame checksum verification on recovery',
      timestamp: `${todayKey}T14:22:00`,
      hourOfDay: 14.37,
      additions: 118,
      deletions: 24,
      sha: 'a41e89b',
    },
    {
      id: 'c-a-2',
      userId: 'teammate-a',
      repo: 'nightwatch-scheduler',
      message: 'fix(lock): release distributed lease cleanly on worker SIGTERM',
      timestamp: `${todayKey}T19:08:00`,
      hourOfDay: 19.13,
      additions: 39,
      deletions: 11,
      sha: '7d20c4f',
    },
    {
      id: 'c-a-3',
      userId: 'teammate-a',
      repo: 'sql-query-planner',
      message: 'perf(join): avoid hash table rebuild when inner probe < 512 rows',
      timestamp: `${yesterdayKey}T21:44:00`,
      hourOfDay: 21.73,
      additions: 74,
      deletions: 31,
      sha: 'e52b19a',
    },
    {
      id: 'c-a-4',
      userId: 'teammate-a',
      repo: 'lint-warden',
      message: 'chore(rules): flag unawaited promise chains inside cron handlers',
      timestamp: `${twoDaysAgoKey}T16:15:00`,
      hourOfDay: 16.25,
      additions: 52,
      deletions: 8,
      sha: '18f92c0',
    },
  ];

  const mayaProblems: LeetCodeProblem[] = [
    {
      id: 'p-a-1',
      userId: 'teammate-a',
      title: 'LRU Cache',
      slug: 'lru-cache',
      difficulty: 'Medium',
      timestamp: `${todayKey}T20:15:00`,
      hourOfDay: 20.25,
      runtimeMs: 84,
      language: 'TypeScript',
    },
    {
      id: 'p-a-2',
      userId: 'teammate-a',
      title: 'Course Schedule II',
      slug: 'course-schedule-ii',
      difficulty: 'Medium',
      timestamp: `${yesterdayKey}T22:10:00`,
      hourOfDay: 22.17,
      runtimeMs: 62,
      language: 'Go',
    },
    {
      id: 'p-a-3',
      userId: 'teammate-a',
      title: 'Merge K Sorted Lists',
      slug: 'merge-k-sorted-lists',
      difficulty: 'Hard',
      timestamp: `${twoDaysAgoKey}T18:40:00`,
      hourOfDay: 18.67,
      runtimeMs: 71,
      language: 'Go',
    },
  ];

  const devonCommits: CommitRecord[] = [
    {
      id: 'c-b-1',
      userId: 'teammate-b',
      repo: 'pulse-telemetry',
      message: 'feat(stream): virtualize 10k log rows with fixed-height viewport',
      timestamp: `${yesterdayKey}T23:12:00`,
      hourOfDay: 23.2,
      additions: 142,
      deletions: 48,
      sha: '4c09a77',
    },
    {
      id: 'c-b-2',
      userId: 'teammate-b',
      repo: 'coding-owl-ui',
      message: 'fix(a11y): restore keyboard focus ring on command dialog items',
      timestamp: `${twoDaysAgoKey}T20:05:00`,
      hourOfDay: 20.08,
      additions: 27,
      deletions: 9,
      sha: 'f82c31d',
    },
    {
      id: 'c-b-3',
      userId: 'teammate-b',
      repo: 'pulse-telemetry',
      message: 'refactor(metrics): replace polling interval with SSE heartbeat',
      timestamp: `${formatLocalDateKey(addDays(referenceDate, -3))}T17:30:00`,
      hourOfDay: 17.5,
      additions: 95,
      deletions: 61,
      sha: '61a0e3b',
    },
  ];

  const devonProblems: LeetCodeProblem[] = [
    {
      id: 'p-b-1',
      userId: 'teammate-b',
      title: 'Two Sum',
      slug: 'two-sum',
      difficulty: 'Easy',
      timestamp: `${yesterdayKey}T22:50:00`,
      hourOfDay: 22.83,
      runtimeMs: 41,
      language: 'TypeScript',
    },
    {
      id: 'p-b-2',
      userId: 'teammate-b',
      title: 'Trapping Rain Water',
      slug: 'trapping-rain-water',
      difficulty: 'Hard',
      timestamp: `${twoDaysAgoKey}T21:18:00`,
      hourOfDay: 21.3,
      runtimeMs: 58,
      language: 'TypeScript',
    },
    {
      id: 'p-b-3',
      userId: 'teammate-b',
      title: 'Word Break',
      slug: 'word-break',
      difficulty: 'Medium',
      timestamp: `${formatLocalDateKey(addDays(referenceDate, -3))}T19:45:00`,
      hourOfDay: 19.75,
      runtimeMs: 49,
      language: 'Python',
    },
  ];

  const users: [TeammateProfile, TeammateProfile] = [
    {
      id: 'teammate-a',
      name: 'Maya Lin',
      initials: 'ML',
      role: 'Systems & Storage',
      githubHandle: 'mayalin-dev',
      leetcodeHandle: 'maya_dp',
      todayCommits: 2,
      todaySolves: 1,
      dailyCommitGoal: 1,
      dailySolveGoal: 1,
      todayDone: true,
      currentStreak: 24,
      bestStreak: 31,
      xp: 4820,
      commits7d: 18,
      solves7d: 9,
      totalSolves: 194,
      leetcodeStats: { easy: 68, medium: 94, hard: 32 },
      weeklyXp: [
        { day: 'Mon', xp: 4100 },
        { day: 'Tue', xp: 4220 },
        { day: 'Wed', xp: 4350 },
        { day: 'Thu', xp: 4480 },
        { day: 'Fri', xp: 4590 },
        { day: 'Sat', xp: 4710 },
        { day: 'Sun', xp: 4820 },
      ],
      recentCommits: mayaCommits,
      recentProblems: mayaProblems,
    },
    {
      id: 'teammate-b',
      name: 'Devon Park',
      initials: 'DP',
      role: 'Frontend & Runtime',
      githubHandle: 'dpark-io',
      leetcodeHandle: 'devon_graphs',
      todayCommits: 0,
      todaySolves: 0,
      dailyCommitGoal: 1,
      dailySolveGoal: 1,
      todayDone: false,
      currentStreak: 23,
      bestStreak: 28,
      xp: 4490,
      commits7d: 14,
      solves7d: 7,
      totalSolves: 162,
      leetcodeStats: { easy: 74, medium: 69, hard: 19 },
      weeklyXp: [
        { day: 'Mon', xp: 3920 },
        { day: 'Tue', xp: 4040 },
        { day: 'Wed', xp: 4140 },
        { day: 'Thu', xp: 4210 },
        { day: 'Fri', xp: 4330 },
        { day: 'Sat', xp: 4490 },
        { day: 'Sun', xp: 4490 },
      ],
      recentCommits: devonCommits,
      recentProblems: devonProblems,
    },
  ];

  const wallOfShame: RoastIncident[] = [
    {
      id: 'roast-1',
      caseNumber: 'OWL-2026-039',
      date: formatLocalDateKey(addDays(referenceDate, -24)),
      timestamp: `${formatLocalDateKey(addDays(referenceDate, -24))}T23:59:59`,
      culpritId: 'teammate-b',
      culpritName: 'Devon Park',
      culpritHandle: '@dpark-io',
      severity: 'SAVAGE',
      roastText:
        'Pushed a 14-line CSS margin tweak on Sunday, took Monday off to "recover from layout fatigue", and let the team streak flatline at 11 days.',
      memeTopCaption: 'FIXES ONE Z-INDEX BUG',
      memeBottomCaption: 'TAKES 24 HOURS OFF TO CELEBRATE',
      memeTag: 'Z-INDEX-RETIREMENT',
      sentToDiscord: true,
      streakLost: 11,
    },
    {
      id: 'roast-2',
      caseNumber: 'OWL-2026-034',
      date: formatLocalDateKey(addDays(referenceDate, -36)),
      timestamp: `${formatLocalDateKey(addDays(referenceDate, -36))}T23:59:59`,
      culpritId: 'teammate-a',
      culpritName: 'Maya Lin',
      culpritHandle: '@mayalin-dev',
      severity: 'SPICY',
      roastText:
        'Spent four hours benchmarking Rust vs Go JSON parsers, committed nothing to GitHub, and abandoned a Medium DP problem at 9/14 test cases.',
      memeTopCaption: 'BENCHMARKS 4 LANGUAGES',
      memeBottomCaption: 'SHIPS 0 COMMITS TO MAIN',
      memeTag: 'BENCHMARK-PARALYSIS',
      sentToDiscord: true,
      streakLost: 7,
    },
    {
      id: 'roast-3',
      caseNumber: 'OWL-2026-028',
      date: formatLocalDateKey(addDays(referenceDate, -48)),
      timestamp: `${formatLocalDateKey(addDays(referenceDate, -48))}T23:59:59`,
      culpritId: 'both',
      culpritName: 'Maya Lin & Devon Park',
      culpritHandle: '@mayalin-dev + @dpark-io',
      severity: 'FERAL',
      roastText:
        'Synchronized zero-output Tuesday. Both teammates swore the other was "definitely shipping tonight." Neither opened a terminal before midnight.',
      memeTopCaption: 'TRUSTS TEAMMATE TO HOLD THE LINE',
      memeBottomCaption: 'BOTH CONTRIBUTION GRAPHS ARE VOID',
      memeTag: 'MUTUAL-SLACKING',
      sentToDiscord: true,
      streakLost: 16,
    },
    {
      id: 'roast-4',
      caseNumber: 'OWL-2026-019',
      date: formatLocalDateKey(addDays(referenceDate, -61)),
      timestamp: `${formatLocalDateKey(addDays(referenceDate, -61))}T23:59:59`,
      culpritId: 'teammate-b',
      culpritName: 'Devon Park',
      culpritHandle: '@dpark-io',
      severity: 'MILD',
      roastText:
        'Committed only a README typo fix after 11:55 PM — wait, no, forgot to push the branch before midnight. Local commits do not fool the owl.',
      memeTopCaption: 'COMMITS AT 11:57 PM LOCAL',
      memeBottomCaption: 'FORGETS GIT PUSH ORIGIN MAIN',
      memeTag: 'LOCAL-ONLY-HERO',
      sentToDiscord: true,
      streakLost: 4,
    },
  ];

  // Build 32-day chain: 24-day miss (roast-1), then 23 consecutive completed days, then today partial
  const chain: ChainDay[] = [];
  const totalChainDays = 30;
  for (let i = totalChainDays - 1; i >= 0; i--) {
    const d = addDays(referenceDate, -i);
    const dateKey = formatLocalDateKey(d);
    const isToday = i === 0;
    const isOldMiss = i === 24;

    if (isToday) {
      chain.push({
        date: dateKey,
        dayNumber: 24,
        status: 'partial',
        teammateADone: true,
        teammateBDone: false,
        teammateACommits: 2,
        teammateASolves: 1,
        teammateBCommits: 0,
        teammateBSolves: 0,
        teammateAXp: 110,
        teammateBXp: 0,
      });
    } else if (isOldMiss) {
      chain.push({
        date: dateKey,
        dayNumber: 0,
        status: 'missed',
        teammateADone: true,
        teammateBDone: false,
        teammateACommits: 1,
        teammateASolves: 1,
        teammateBCommits: 0,
        teammateBSolves: 0,
        teammateAXp: 90,
        teammateBXp: 0,
        roastId: 'roast-1',
      });
    } else {
      const seed = i + 17;
      const aCommits = 1 + Math.floor(seededValue(seed) * 4);
      const aSolves = seededValue(seed + 3) > 0.35 ? 1 : 0;
      const bCommits = 1 + Math.floor(seededValue(seed + 7) * 3);
      const bSolves = seededValue(seed + 11) > 0.4 ? 1 : 0;
      const dayNumber = i < 24 ? 24 - i : 30 - i;
      chain.push({
        date: dateKey,
        dayNumber,
        status: 'done',
        teammateADone: true,
        teammateBDone: true,
        teammateACommits: aCommits,
        teammateASolves: aSolves,
        teammateBCommits: bCommits,
        teammateBSolves: bSolves,
        teammateAXp: aCommits * 35 + aSolves * 45,
        teammateBXp: bCommits * 35 + bSolves * 45,
      });
    }
  }

  // 16 weeks (112 days) contribution heatmap
  const heatmap: HeatmapDay[] = [];
  for (let i = 111; i >= 0; i--) {
    const d = addDays(referenceDate, -i);
    const dateKey = formatLocalDateKey(d);
    if (i === 0) {
      heatmap.push({
        date: dateKey,
        teammateACount: 3,
        teammateBCount: 0,
        combinedCount: 3,
      });
      continue;
    }
    if (i === 24 || i === 36 || i === 48 || i === 61) {
      const aCount = i === 48 || i === 36 ? 0 : 2;
      const bCount = i === 24 || i === 48 || i === 61 ? 0 : 2;
      heatmap.push({
        date: dateKey,
        teammateACount: aCount,
        teammateBCount: bCount,
        combinedCount: aCount + bCount,
      });
      continue;
    }

    const sA = seededValue(i * 3 + 5);
    const sB = seededValue(i * 5 + 9);
    const teammateACount = sA > 0.8 ? 5 : sA > 0.55 ? 3 : sA > 0.2 ? 2 : 1;
    const teammateBCount = sB > 0.82 ? 4 : sB > 0.5 ? 3 : sB > 0.25 ? 2 : 1;
    heatmap.push({
      date: dateKey,
      teammateACount,
      teammateBCount,
      combinedCount: teammateACount + teammateBCount,
    });
  }

  const integrations: IntegrationItem[] = [
    {
      id: 'github',
      name: 'GitHub REST / GraphQL API',
      description: 'Reads public & private commit contributions per handle',
      status: 'mock',
      endpoint: 'https://api.github.com/graphql',
    },
    {
      id: 'leetcode',
      name: 'LeetCode GraphQL',
      description: 'Polls recent accepted submissions & difficulty breakdown',
      status: 'mock',
      endpoint: 'https://leetcode.com/graphql',
    },
    {
      id: 'gemini',
      name: 'Gemini Roast Engine',
      description: 'Generates context-aware PG-13 incident roasts on streak breaks',
      status: 'mock',
      endpoint: '/api/roast',
    },
    {
      id: 'discord',
      name: 'Discord Webhook Alerts',
      description: 'Posts formatted Wall of Shame embeds at deadline rollover',
      status: 'mock',
      endpoint: 'https://discord.com/api/webhooks/...',
    },
    {
      id: 'cron',
      name: 'Midnight Watch Cron',
      description: 'Triggers daily accountability audit at 23:59 local time',
      status: 'mock',
      endpoint: '/api/cron/daily-check',
    },
    {
      id: 'supabase',
      name: 'Supabase / Postgres Store',
      description: 'Persists teammate profiles, chain history, and evidence logs',
      status: 'mock',
      endpoint: 'localStorage://coding_owl_v1',
    },
  ];

  return {
    users,
    teamStreak: 23,
    bestTeamStreak: 28,
    owlMood: 'watching',
    owlSpeech: OWL_SPEECH_BY_MOOD.watching[0],
    chain,
    heatmap,
    wallOfShame,
    settings: {
      roastIntensity: 'normal' as RoastIntensity,
      discordWebhookUrl: 'https://discord.com/api/webhooks/129483920144/•••••••7xK9',
      autoNotifyDiscord: true,
    },
    integrations,
    lastSyncedAt: referenceDate.toISOString(),
  };
}
