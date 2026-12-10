import type {
  BreatheActivitiesState,
  GroundingStepState,
  WorryBubbleItem,
} from '../types';

export const DEFAULT_TIMER_PRESETS_SECONDS = [60, 180, 300, 600] as const;

export const INITIAL_WORRY_BUBBLES: WorryBubbleItem[] = [
  {
    id: 'bubble-1',
    worry: 'Overthinking tomorrow',
    wish: 'Replaced with: one gentle step at a time',
    popped: false,
  },
  {
    id: 'bubble-2',
    worry: 'Tight shoulders',
    wish: 'Replaced with: a soft, unhurried exhale',
    popped: false,
  },
  {
    id: 'bubble-3',
    worry: 'Long unfinished list',
    wish: 'Replaced with: permission to pause tonight',
    popped: false,
  },
  {
    id: 'bubble-4',
    worry: 'Restless thoughts',
    wish: 'Replaced with: quiet stillness right here',
    popped: false,
  },
  {
    id: 'bubble-5',
    worry: 'Missing across miles',
    wish: 'Replaced with: warmth held close in heart',
    popped: false,
  },
  {
    id: 'bubble-6',
    worry: 'Tired eyes',
    wish: 'Replaced with: gentle rest without guilt',
    popped: false,
  },
];

export const INITIAL_GROUNDING_STEPS: GroundingStepState[] = [
  {
    id: 'ground-5',
    count: 5,
    label: 'Things you can see around you',
    placeholder: 'e.g., soft lamp light, a mug, the window...',
    note: '',
    done: false,
  },
  {
    id: 'ground-4',
    count: 4,
    label: 'Textures you can feel right now',
    placeholder: 'e.g., warm blanket, cool table, soft sleeve...',
    note: '',
    done: false,
  },
  {
    id: 'ground-3',
    count: 3,
    label: 'Quiet sounds you notice',
    placeholder: 'e.g., gentle fan, distant breeze, your breath...',
    note: '',
    done: false,
  },
  {
    id: 'ground-2',
    count: 2,
    label: 'Comforting scents or tastes',
    placeholder: 'e.g., warm tea, fresh air...',
    note: '',
    done: false,
  },
  {
    id: 'ground-1',
    count: 1,
    label: 'One kind wish for your partner tonight',
    placeholder: 'e.g., May tonight bring deep, easy rest...',
    note: '',
    done: false,
  },
];

export const TWO_PERSON_COZY_PROMPTS: readonly string[] = [
  'Rainy evening walk together, or cozy warm tea indoors?',
  'What tiny ordinary memory between us still makes you smile?',
  'Pick a small wish for the other person tonight.',
  'If today felt like a soft color or season, what would it be?',
  'What is one small place we should visit slowly someday?',
  'Describe a quiet comfort meal you would love to share right now.',
  'What song feels most like a warm blanket today?',
  'Leave three gentle words to brighten the end of the day.',
];

export function createInitialBreatheActivitiesState(): BreatheActivitiesState {
  return {
    activeTab: 'breathing',
    timerDurationSeconds: 180,
    timerRemainingSeconds: 180,
    timerRunning: false,
    timerCompletedCount: 0,
    bubbles: INITIAL_WORRY_BUBBLES.map((item) => ({ ...item })),
    groundingSteps: INITIAL_GROUNDING_STEPS.map((step) => ({ ...step })),
    promptIndex: 0,
    promptAnswer: '',
  };
}
