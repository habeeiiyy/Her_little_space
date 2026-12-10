import type { MoodDefinition, MoodId } from '../types';

export const MOODS: MoodDefinition[] = [
  {
    id: 'calm',
    label: 'Soft & Calm',
    subtitle: 'Quiet waters',
    description:
      'A gentle pause to stay anchored in peace without rushing toward whatever comes next.',
    groundingPrompt:
      'Notice the warmth of your hands resting still and the unhurried rise of your breath.',
    quoteTags: ['peace', 'wisdom'],
    recommendedPatternId: 'soft-exhale',
    toneBg: '#eef3ef',
    toneBorder: '#c8d8cc',
    toneText: '#3b5743',
    toneDot: '#6a8f73',
  },
  {
    id: 'overwhelmed',
    label: 'Heavy & Overwhelmed',
    subtitle: 'Too much at once',
    description:
      'For moments when the noise feels loud and you need permission to put everything down.',
    groundingPrompt:
      'Name one small thing within arm’s reach that requires nothing from you right now.',
    quoteTags: ['life', 'wisdom'],
    recommendedPatternId: 'box',
    toneBg: '#f6ece8',
    toneBorder: '#dfc5bc',
    toneText: '#7c4338',
    toneDot: '#b86b5e',
  },
  {
    id: 'anxious',
    label: 'Anxious & Restless',
    subtitle: 'Unsettled thoughts',
    description:
      'When your mind is sprinting ahead into tomorrow, come back to this single minute.',
    groundingPrompt:
      'Drop your shoulders slightly away from your ears and unclench your jaw.',
    quoteTags: ['mindfulness', 'courage'],
    recommendedPatternId: '4-7-8',
    toneBg: '#f8f1e4',
    toneBorder: '#e4d2b2',
    toneText: '#7b5d2b',
    toneDot: '#c6984d',
  },
  {
    id: 'missing-you',
    label: 'Missing You',
    subtitle: 'Across the distance',
    description:
      'A soft place to hold the quiet ache of wanting someone close, even from afar.',
    groundingPrompt:
      'Whenever you feel ready, there is a private letter desk waiting just one tab away.',
    quoteTags: ['love', 'happiness'],
    recommendedPatternId: 'soft-exhale',
    toneBg: '#f7eaec',
    toneBorder: '#e2c2c8',
    toneText: '#7d3f4a',
    toneDot: '#b66473',
  },
  {
    id: 'tired',
    label: 'Tired & Quiet',
    subtitle: 'Low battery',
    description:
      'Rest is not a reward you have to earn at the end of perfection. It belongs to you now.',
    groundingPrompt:
      'Let the screen soften. Read one small note, take three slow breaths, and close your eyes if you need to.',
    quoteTags: ['peace', 'life'],
    recommendedPatternId: '4-7-8',
    toneBg: '#efedf4',
    toneBorder: '#d3cee2',
    toneText: '#504869',
    toneDot: '#7e74a1',
  },
  {
    id: 'grateful',
    label: 'Grateful & Bright',
    subtitle: 'Warm sunlight',
    description:
      'Hold onto the small bright thread in today—a kind word, a gentle memory, a quiet smile.',
    groundingPrompt:
      'What is one tiny moment from today you would love to keep tucked in your pocket?',
    quoteTags: ['happiness', 'love'],
    recommendedPatternId: 'soft-exhale',
    toneBg: '#f8f3e6',
    toneBorder: '#e5d8b6',
    toneText: '#6e5a26',
    toneDot: '#c9a24b',
  },
];

export const MOOD_BY_ID: Record<MoodId, MoodDefinition> = MOODS.reduce(
  (acc, mood) => {
    acc[mood.id] = mood;
    return acc;
  },
  {} as Record<MoodId, MoodDefinition>,
);

export const DEFAULT_MOOD_ID: MoodId = 'calm';
