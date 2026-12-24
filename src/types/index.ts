export type UserRole = 'student' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'pending_verification' | 'banned';

export interface DailyReminderSettings {
  enabled: boolean;
  reminderTime: string; // "HH:MM" in 24h format, e.g., "18:00"
  dailyGoalMinutes: number; // e.g., 30
  daysOfWeek: number[]; // 0 (Sunday) to 6 (Saturday)
  streakProtectionAlert: boolean;
  lastNotifiedDate?: string; // "YYYY-MM-DD"
}

export type GitHubSyncStatus = 'disconnected' | 'syncing' | 'synced' | 'error';

export interface GitHubRepoSummary {
  id: number;
  name: string;
  fullName: string;
  htmlUrl: string;
  description?: string;
  language?: string;
  defaultBranch: string;
  isPrivate: boolean;
  stargazersCount: number;
  updatedAt: string;
}

export interface GitHubProjectSubmission {
  projectId: string;
  repoFullName: string;
  repoUrl: string;
  branch: string;
  commitSha: string;
  commitMessage: string;
  commitDate: string;
  submittedAt: string;
  status: 'verified' | 'submitted';
  matchedFiles: string[];
  checksPassed: number;
  checksTotal: number;
  summary: string;
}

export interface GitHubIntegrationState {
  status: GitHubSyncStatus;
  username?: string;
  profileUrl?: string;
  avatarUrl?: string;
  lastSyncedAt?: string;
  lastSyncError?: string;
  reposCount?: number;
  repos?: GitHubRepoSummary[];
  projectSubmissions?: Record<string, GitHubProjectSubmission>;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  weeklyGoalMinutes: number;
  weeklySpentMinutes: number;
  dailyGoalMinutes?: number;
  todaySpentMinutes?: number;
  lastGoalDate?: string;
  reminderSettings?: DailyReminderSettings;
  completedLessons: string[]; // lesson IDs
  lessonCompletedAt?: Record<string, number>; // lesson ID to completion time in epoch milliseconds
  completedProjects: string[]; // project IDs
  quizScores: Record<string, number>; // lessonId -> percentage score
  unlockedBadges: string[]; // badge IDs
  claimedRewards?: string[]; // unique reward IDs to prevent duplicate XP farming
  savedCode: Record<string, { html: string; css: string; js: string }>; // exerciseId -> code
  githubIntegration?: GitHubIntegrationState;
  // Gamification & Subscription
  lives: number; // current hearts (0 to maxLives)
  maxLives: number; // default 5
  lastHeartLostTimestamp?: number; // epoch ms of last lost life for timer regeneration
  lastAdRewardTimestamp?: number; // epoch ms of last rewarded AdSense video/ad watched
  dailyAdRewardsCount?: number; // number of rewarded ads watched today
  lastAdRewardDate?: string; // "YYYY-MM-DD"
  lastPracticeRewardDate?: string;
  lastFlashcardRewardDate?: string;
  isPro: boolean; // whether user has active PRO subscription (unlimited lives, etc.)
  proPlan?: 'monthly' | 'yearly' | 'lifetime' | null;
  proExpiresAt?: string;
  streakFreezes: number; // shields protecting streak from resetting
  // Account Status & Anti-Bot Protection
  status: UserStatus;
  banReason?: string;
  antiBotVerified: boolean;
  antiBotScore?: number; // 0 - 100
  password?: string;
  bio?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export type AdPlacementKey = 'dashboard' | 'modules' | 'lesson' | 'sidebar' | 'rewarded';

export interface AdSenseConfig {
  enabled: boolean;
  clientId: string; // e.g. "ca-pub-7482910384756192"
  slots: Record<AdPlacementKey, string>;
  placements: Record<AdPlacementKey, boolean>;
  showFallbackSponsorCard: boolean;
  rewardedCooldownSeconds: number;
  maxDailyRewardedAds: number;
}

export interface UserFilters {
  searchQuery: string;
  role: 'all' | UserRole;
  proStatus: 'all' | 'pro' | 'free';
  status: 'all' | UserStatus;
  livesStatus: 'all' | 'zero' | 'partial' | 'full';
  sortBy: 'xp_desc' | 'xp_asc' | 'streak_desc' | 'created_desc' | 'name_asc' | 'lessons_desc';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // 0-based index
  explanation: string;
}

export interface TestRule {
  description: string;
  check: (html: string, css: string, js: string) => boolean;
}

export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExerciseRuntimeMode = 'web' | 'typescript' | 'react-tsx';

export interface ExerciseRule {
  id: string;
  description: string;
  // Serialized rule check type for static & isolated runtime execution
  ruleType:
    | 'html_contains'
    | 'html_tag_exists'
    | 'html_attr_exists'
    | 'css_contains'
    | 'css_selector_declaration'
    | 'js_contains'
    | 'js_runtime_assert'
    | 'js_console_output'
    | 'ts_typecheck_pass'
    | 'react_render_assert'
    | 'html_table_structure'
    | 'css_layout_scope'
    | 'postgres_result';
  target: string;
  param?: string;
}

export interface InteractiveExercise {
  id: string;
  title: string;
  instructions: string;
  task: string;
  difficulty?: ExerciseDifficulty;
  runtimeMode?: ExerciseRuntimeMode;
  examMode?: boolean;
  sqlLesson?: string;
  starterCode: {
    html: string;
    css: string;
    js: string;
  };
  solutionCode: {
    html: string;
    css: string;
    js: string;
  };
  hints: string[];
  rules: ExerciseRule[];
}

export interface CommonMistake {
  mistake: string;
  whyItHappens: string;
  howToFix: string;
  badCode: string;
  goodCode: string;
}

export interface Lesson {
  id: string;
  moduleId: number;
  moduleTitle: string;
  title: string;
  slug: string;
  durationMinutes: number;
  xpReward: number;
  order: number;
  summary: string;
  // 10-part pedagogical structure
  objectives: string[];
  prerequisites: string[];
  theoryMarkdown: string;
  codeExamples: {
    title: string;
    language: 'html' | 'css' | 'javascript' | 'typescript' | 'tsx' | 'jsx' | 'sql' | 'bash' | 'markdown' | 'json' | 'prisma';
    code: string;
    explanation: string;
  }[];
  stepByStepGuide: {
    step: number;
    title: string;
    description: string;
    codeSnippet?: string;
  }[];
  interactiveExercise: InteractiveExercise;
  independentTask: {
    title: string;
    instructions: string;
    expectedOutcome: string;
    starterHint: string;
  };
  quiz: QuizQuestion[];
  commonMistakes: CommonMistake[];
  practicalTask: {
    title: string;
    brief: string;
    instructions?: string;
    steps: string[];
    deliverable: string;
  };
  completionCriteria: string[];
}

export interface Module {
  id: number;
  title: string;
  category: 'Podstawy' | 'Frontend' | 'Backend' | 'Bazy danych' | 'DevOps & Bezpieczeństwo' | 'Kariera';
  displayCategory?: string;
  description: string;
  badgeName: string;
  badgeIcon: string;
  durationHours: number;
  totalXp: number;
  prerequisites: string[];
  topics: string[];
  projectBrief?: string;
  lessons: Lesson[];
}

export interface ProjectStage {
  stage: number;
  title: string;
  description: string;
  tasks: string[];
}

export interface ProjectSourceFile {
  path: string;
  language:
    | 'html'
    | 'css'
    | 'javascript'
    | 'typescript'
    | 'tsx'
    | 'sql'
    | 'json'
    | 'prisma'
    | 'bash'
    | 'yaml'
    | 'docker'
    | 'markdown';
  description: string;
  code: string;
}

export interface Project {
  id: string;
  number: number;
  title: string;
  category: string;
  displayCategory?: string;
  difficulty: 'Początkujący' | 'Średniozaawansowany' | 'Zaawansowany' | 'Ekspert';
  displayDifficulty?: string;
  estimatedHours: number;
  xpReward: number;
  description: string;
  technologies: string[];
  requirements: string[];
  fileStructure: string[];
  stages: ProjectStage[];
  acceptanceTests: string[];
  deployInstructions: string[];
  starterCode?: {
    html: string;
    css: string;
    js: string;
  };
  sourceFiles?: ProjectSourceFile[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'milestone' | 'skill' | 'streak' | 'project';
  xpBonus: number;
}

export interface Announcement {
  release?: import("../utils/releases").Release;
  id: string;
  title: string;
  content: string;
  date: string;
  category: 'Kurs' | 'Wydarzenie' | 'Aktualizacja' | 'Porada';
  displayCategory?: string;
  author: string;
}

export interface ReviewItem {
  lessonId: string;
  lessonTitle: string;
  moduleTitle: string;
  quizScore: number;
  lastAttempt: string;
  keyTopics: string[];
}

export interface SecurityAuditEvent {
  id: string;
  timestamp: string;
  type:
    | 'auth_blocked'
    | 'route_blocked'
    | 'admin_action'
    | 'antibot_verified'
    | 'password_reset'
    | 'login_success';
  severity: 'info' | 'warning' | 'critical';
  actorEmail: string;
  actorRole: string;
  action: string;
  details: string;
}

export type VisitorDeviceType = 'desktop' | 'mobile' | 'tablet';
export type VisitorTimeframe = '24h' | '7d' | '30d';

export interface VisitorEventRecord {
  id: string;
  visitorId: string;
  sessionId: string;
  dateKey: string;
  path: string;
  tab: string;
  referrerHost: string;
  utmSource: string;
  deviceType: VisitorDeviceType;
  language: 'pl' | 'en';
  isAuthenticated: boolean;
  createdAtMs: number;
}

export interface VisitorPresenceRecord {
  sessionId: string;
  visitorId: string;
  path: string;
  tab: string;
  referrerHost: string;
  deviceType: VisitorDeviceType;
  language: 'pl' | 'en';
  isAuthenticated: boolean;
  lastSeenMs: number;
}

export interface VisitorTimeSeriesPoint {
  key: string;
  label: string;
  pageviews: number;
  uniqueVisitors: number;
  sessions: number;
}

export interface VisitorPageStat {
  path: string;
  tab: string;
  views: number;
  uniqueVisitors: number;
  sharePercent: number;
  lastVisitedAtMs: number;
}

export interface VisitorSourceStat {
  sourceKey: string;
  utmSource: string;
  visits: number;
  uniqueVisitors: number;
  sharePercent: number;
}

export interface VisitorAnalyticsSummary {
  timeframe: VisitorTimeframe;
  totalPageviews: number;
  uniqueVisitors: number;
  uniqueSessions: number;
  avgPagesPerSession: number;
  todayPageviews: number;
  todayUniqueVisitors: number;
  onlineNowCount: number;
  activePresenceList: VisitorPresenceRecord[];
  dailySeries: VisitorTimeSeriesPoint[];
  topPages: VisitorPageStat[];
  topSources: VisitorSourceStat[];
  devices: Record<VisitorDeviceType, number>;
  languages: Record<'pl' | 'en', number>;
  authenticatedCount: number;
  guestCount: number;
  recentVisits: VisitorEventRecord[];
}
