import type { BreathingPattern, BreathingPatternId } from '../types';

export const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: 'soft-exhale',
    name: 'Soft Exhale (4-6)',
    rhythmLabel: '4s in · 6s out',
    description:
      'A gentle everyday rhythm where a slightly longer exhale signals your body to settle.',
    phases: [
      {
        label: 'Inhale',
        durationSeconds: 4,
        scale: 1.24,
        guidance: 'Breathe in slowly through your nose',
      },
      {
        label: 'Exhale',
        durationSeconds: 6,
        scale: 0.84,
        guidance: 'Let the breath drift out softly',
      },
    ],
  },
  {
    id: 'box',
    name: 'Box Breathing (4-4-4-4)',
    rhythmLabel: '4s · 4s · 4s · 4s',
    description:
      'Four equal sides to steady a racing mind and bring balance back to your chest.',
    phases: [
      {
        label: 'Inhale',
        durationSeconds: 4,
        scale: 1.24,
        guidance: 'Draw a steady, gentle breath in',
      },
      {
        label: 'Hold',
        durationSeconds: 4,
        scale: 1.24,
        guidance: 'Rest softly with lungs gently full',
      },
      {
        label: 'Exhale',
        durationSeconds: 4,
        scale: 0.84,
        guidance: 'Release tension with a smooth exhale',
      },
      {
        label: 'Rest',
        durationSeconds: 4,
        scale: 0.84,
        guidance: 'Pause in quiet stillness before the next breath',
      },
    ],
  },
  {
    id: '4-7-8',
    name: 'Deep Calm (4-7-8)',
    rhythmLabel: '4s in · 7s hold · 8s out',
    description:
      'Ideal for restless evenings or heavy worry—deepening your exhale to soften the nervous system.',
    phases: [
      {
        label: 'Inhale',
        durationSeconds: 4,
        scale: 1.25,
        guidance: 'Inhale quietly through your nose',
      },
      {
        label: 'Hold',
        durationSeconds: 7,
        scale: 1.25,
        guidance: 'Hold gently without straining your shoulders',
      },
      {
        label: 'Exhale',
        durationSeconds: 8,
        scale: 0.82,
        guidance: 'Exhale unhurriedly until empty and calm',
      },
    ],
  },
];

export const BREATHING_PATTERN_BY_ID: Record<
  BreathingPatternId,
  BreathingPattern
> = BREATHING_PATTERNS.reduce(
  (acc, pattern) => {
    acc[pattern.id] = pattern;
    return acc;
  },
  {} as Record<BreathingPatternId, BreathingPattern>,
);
