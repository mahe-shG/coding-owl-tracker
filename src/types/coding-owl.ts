export type OwlMood = 'calm' | 'watching' | 'disappointed' | 'savage' | 'feral';

export type RoastSeverity = 'MILD' | 'SPICY' | 'SAVAGE' | 'FERAL';

export type RoastIntensity = 'gentle' | 'normal' | 'brutal';

export type DailyStatus = 'done' | 'partial' | 'missed' | 'pending';

export type TeammateId = 'teammate-a' | 'teammate-b';

export type NavTab = 'dashboard' | 'leaderboard' | 'calendar' | 'wall-of-shame' | 'settings';

export interface CommitRecord {
  id: string;
  userId: TeammateId;
  repo: string;
  message: string;
  timestamp: string;
  hourOfDay: number;
  additions: number;
  deletions: number;
  sha: string;
}

export interface LeetCodeProblem {
  id: string;
  userId: TeammateId;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timestamp: string;
  hourOfDay: number;
  runtimeMs: number;
  language: string;
}

export interface TeammateProfile {
  id: TeammateId;
  name: string;
  initials: string;
  role: string;
  githubHandle: string;
  leetcodeHandle: string;
  todayCommits: number;
  todaySolves: number;
  dailyCommitGoal: number;
  dailySolveGoal: number;
  todayDone: boolean;
  currentStreak: number;
  bestStreak: number;
  xp: number;
  commits7d: number;
  solves7d: number;
  totalSolves: number;
  leetcodeStats: {
    easy: number;
    medium: number;
    hard: number;
  };
  weeklyXp: {
    day: string;
    xp: number;
  }[];
  recentCommits: CommitRecord[];
  recentProblems: LeetCodeProblem[];
}

export interface ChainDay {
  date: string; // YYYY-MM-DD
  dayNumber: number;
  status: DailyStatus;
  teammateADone: boolean;
  teammateBDone: boolean;
  teammateACommits: number;
  teammateASolves: number;
  teammateBCommits: number;
  teammateBSolves: number;
  teammateAXp: number;
  teammateBXp: number;
  roastId?: string;
}

export interface HeatmapDay {
  date: string;
  teammateACount: number;
  teammateBCount: number;
  combinedCount: number;
}

export interface RoastIncident {
  id: string;
  caseNumber: string;
  date: string;
  timestamp: string;
  culpritId: TeammateId | 'both';
  culpritName: string;
  culpritHandle: string;
  severity: RoastSeverity;
  roastText: string;
  memeTopCaption: string;
  memeBottomCaption: string;
  memeTag: string;
  sentToDiscord: boolean;
  streakLost: number;
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  status: 'mock' | 'connected';
  endpoint: string;
}

export interface AppSettings {
  roastIntensity: RoastIntensity;
  discordWebhookUrl: string;
  autoNotifyDiscord: boolean;
}

export interface CodingOwlState {
  users: [TeammateProfile, TeammateProfile];
  teamStreak: number;
  bestTeamStreak: number;
  owlMood: OwlMood;
  owlSpeech: string;
  chain: ChainDay[];
  heatmap: HeatmapDay[];
  wallOfShame: RoastIncident[];
  settings: AppSettings;
  integrations: IntegrationItem[];
  lastSyncedAt: string;
}

export interface CheckActivityResponse {
  state: CodingOwlState;
  deltaSummary: string;
  bothCompletedToday: boolean;
}

export interface SimulateRoastResponse {
  state: CodingOwlState;
  incident: RoastIncident;
  previousMood: OwlMood;
  nextMood: OwlMood;
}
