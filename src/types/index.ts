export type UserId = 'nazneen' | 'habeeb';

export type MoodId =
  | 'calm'
  | 'overwhelmed'
  | 'anxious'
  | 'missing-you'
  | 'tired'
  | 'grateful';

export type BreathingPatternId = 'box' | '4-7-8' | 'soft-exhale';

export interface MoodDefinition {
  id: MoodId;
  label: string;
  subtitle: string;
  description: string;
  groundingPrompt: string;
  quoteTags: string[];
  recommendedPatternId: BreathingPatternId;
  toneBg: string;
  toneBorder: string;
  toneText: string;
  toneDot: string;
}

export interface ComfortingMessage {
  id: string;
  moodId: MoodId;
  title: string;
  body: string;
  signature: string;
}

export type QuoteSourcePreference = 'auto' | 'randomapi' | 'quoteslate';

export interface QuoteCustomization {
  tag: string;
  maxLength: number | null;
  author: string;
  dedication: string;
  sourcePreference: QuoteSourcePreference;
}

export interface QuoteItem {
  id: string;
  quote: string;
  author: string;
  tags: string[];
  source: 'quoteslate' | 'randomapi' | 'curated';
}

export interface BreathingPhase {
  label: 'Inhale' | 'Hold' | 'Exhale' | 'Rest';
  durationSeconds: number;
  scale: number;
  guidance: string;
}

export interface BreathingPattern {
  id: BreathingPatternId;
  name: string;
  rhythmLabel: string;
  description: string;
  phases: BreathingPhase[];
}

export interface BreathingSessionState {
  patternId: BreathingPatternId;
  phaseIndex: number;
  secondsRemaining: number;
  cyclesCompleted: number;
  isRunning: boolean;
  intention: string;
}

export type BreatheActivityTab =
  | 'breathing'
  | 'bubbles'
  | 'grounding'
  | 'prompts-for-two'
  | 'games';

export interface WorryBubbleItem {
  id: string;
  worry: string;
  wish: string;
  popped: boolean;
}

export interface GroundingStepState {
  id: string;
  count: number;
  label: string;
  placeholder: string;
  note: string;
  done: boolean;
}

export interface BreatheActivitiesState {
  activeTab: BreatheActivityTab;
  timerDurationSeconds: number;
  timerRemainingSeconds: number;
  timerRunning: boolean;
  timerCompletedCount: number;
  bubbles: WorryBubbleItem[];
  groundingSteps: GroundingStepState[];
  promptIndex: number;
  promptAnswer: string;
}

export interface LetterPhotoAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface LetterDraft {
  sourceHeading: string;
  subject: string;
  message: string;
  photos: LetterPhotoAttachment[];
}

export type GameCategory =
  | 'all'
  | 'two-player'
  | 'puzzle'
  | 'creative'
  | 'arcade-brain';

export interface GamesSessionState {
  selectedCategory: GameCategory;
  selectedGameId: string;
  bestScores: Record<string, number>;
  roundsCompleted: number;
}

export type LetterSendResult =
  | { ok: true; recipientName: string }
  | { ok: false; error: string };
