import type { ComfortingMessage, MoodId } from '../types';

export const COMFORTING_MESSAGES: ComfortingMessage[] = [
  // Calm
  {
    id: 'msg-calm-1',
    moodId: 'calm',
    title: 'Keep this stillness',
    body: 'Not every quiet hour needs to be filled with productivity. Let this calm be enough all by itself.',
    signature: 'A soft reminder for right now',
  },
  {
    id: 'msg-calm-2',
    moodId: 'calm',
    title: 'Nothing is chasing you',
    body: 'For the next few minutes, there is nowhere else you need to arrive and nothing you need to fix.',
    signature: 'Breathe at your own pace',
  },
  {
    id: 'msg-calm-3',
    moodId: 'calm',
    title: 'Small peaceful corners',
    body: 'Even ordinary days hold quiet beauty when you slow down long enough to notice them.',
    signature: 'Held in quiet warmth',
  },
  {
    id: 'msg-calm-4',
    moodId: 'calm',
    title: 'Gentle presence',
    body: 'You are allowed to simply sit inside a good moment without bracing for the next wave.',
    signature: 'Stay a little while',
  },
  {
    id: 'msg-calm-5',
    moodId: 'calm',
    title: 'Like morning tea',
    body: 'Peace rarely arrives with fireworks; mostly it feels like warm light across a quiet table.',
    signature: 'Slow and unhurried',
  },
  {
    id: 'msg-calm-6',
    moodId: 'calm',
    title: 'Steady ground',
    body: 'Whatever happens later today, you know how to return to this exact quiet place inside yourself.',
    signature: 'Always within reach',
  },

  // Overwhelmed
  {
    id: 'msg-overwhelmed-1',
    moodId: 'overwhelmed',
    title: 'One small thing at a time',
    body: 'You do not have to untangle the whole week before dinner. Pick only the gentlest next step—or none at all for ten minutes.',
    signature: 'Put the heavy basket down',
  },
  {
    id: 'msg-overwhelmed-2',
    moodId: 'overwhelmed',
    title: 'Too many tabs open',
    body: 'When everything feels urgent, almost nothing actually is. Let the noise sit outside the door while you catch your breath.',
    signature: 'Here with you',
  },
  {
    id: 'msg-overwhelmed-3',
    moodId: 'overwhelmed',
    title: 'Permission to pause',
    body: 'Stepping back for five quiet minutes will not break what matters. Carrying yourself gently matters most.',
    signature: 'Take a soft reset',
  },
  {
    id: 'msg-overwhelmed-4',
    moodId: 'overwhelmed',
    title: 'Shrink the horizon',
    body: 'Just this hour. Just this glass of water. Just this exhale. The rest can wait its turn.',
    signature: 'Tiny steps count',
  },
  {
    id: 'msg-overwhelmed-5',
    moodId: 'overwhelmed',
    title: 'You are not a machine',
    body: 'Feeling flooded does not mean you are failing; it simply means you have been holding a lot for too long.',
    signature: 'Be tender with yourself',
  },
  {
    id: 'msg-overwhelmed-6',
    moodId: 'overwhelmed',
    title: 'Leave half of it for tomorrow',
    body: 'Tomorrow has its own morning light and fresh energy. Tonight only asks that you soften.',
    signature: 'Rest before you decide',
  },

  // Anxious
  {
    id: 'msg-anxious-1',
    moodId: 'anxious',
    title: 'Come back to this room',
    body: 'Your thoughts may be rehearsing storms that have not happened. Here, in this exact minute, you are safe.',
    signature: 'Ground your feet',
  },
  {
    id: 'msg-anxious-2',
    moodId: 'anxious',
    title: 'Unclench and soften',
    body: 'Drop your shoulders, soften your hands, and let the exhale last two counts longer than the inhale.',
    signature: 'Steady and slow',
  },
  {
    id: 'msg-anxious-3',
    moodId: 'anxious',
    title: 'Thoughts are not prophecies',
    body: 'An anxious mind speaks in loud italics, but loud does not mean true. Let the worry pass like weather across glass.',
    signature: 'You are held steady',
  },
  {
    id: 'msg-anxious-4',
    moodId: 'anxious',
    title: 'You have survived hard days before',
    body: 'Every time you felt unsure how you would make it through, you still found your footing—one breath at a time.',
    signature: 'Quietly proud of you',
  },
  {
    id: 'msg-anxious-5',
    moodId: 'anxious',
    title: 'Slow down the pulse',
    body: 'There is no test waiting in the next sixty seconds. Let your nervous system know it can stand down.',
    signature: 'Safe in this moment',
  },
  {
    id: 'msg-anxious-6',
    moodId: 'anxious',
    title: 'A quiet anchor',
    body: 'Even if today feels unsteady, you are cared for deeply and never truly walking through it alone.',
    signature: 'Always in your corner',
  },

  // Missing You
  {
    id: 'msg-missing-1',
    moodId: 'missing-you',
    title: 'Held across the miles',
    body: 'Distance changes where two people stand, never how quietly they keep each other in mind throughout the day.',
    signature: 'Closer than it looks',
  },
  {
    id: 'msg-missing-2',
    moodId: 'missing-you',
    title: 'Same sky, different window',
    body: 'Whenever the ache of missing shows up, it is simply proof that something genuine lives between you both.',
    signature: 'Warmly remembered',
  },
  {
    id: 'msg-missing-3',
    moodId: 'missing-you',
    title: 'Send a small word',
    body: 'Even three honest sentences sent across the distance can turn a quiet evening into a shared room.',
    signature: 'The letter desk is open',
  },
  {
    id: 'msg-missing-4',
    moodId: 'missing-you',
    title: 'Carried gently',
    body: 'You cross my mind in the quiet pauses between ordinary tasks—making coffee, checking the sky, winding down at night.',
    signature: 'Thinking of you',
  },
  {
    id: 'msg-missing-5',
    moodId: 'missing-you',
    title: 'Until the next hello',
    body: 'Every passing day brings the next conversation, the next laugh, and the next unhurried moment a step closer.',
    signature: 'Worth every mile',
  },
  {
    id: 'msg-missing-6',
    moodId: 'missing-you',
    title: 'Softly connected',
    body: 'Nothing feels quite as ordinary when there is someone you want to tell about the smallest pieces of your day.',
    signature: 'Right here in spirit',
  },

  // Tired
  {
    id: 'msg-tired-1',
    moodId: 'tired',
    title: 'Enough for today',
    body: 'You gave what you had today, even if it looked smaller than your plans. That is still more than enough.',
    signature: 'Close your eyes softly',
  },
  {
    id: 'msg-tired-2',
    moodId: 'tired',
    title: 'Rest needs no apology',
    body: 'Exhaustion is a body asking for kindness, not a flaw to argue with. Drink water and let yourself dim the lights.',
    signature: 'Rest well',
  },
  {
    id: 'msg-tired-3',
    moodId: 'tired',
    title: 'Quiet recovery',
    body: 'Even the brightest gardens spend half their time in gentle dark. Sleep and quiet do unseen repair work.',
    signature: 'Soft night ahead',
  },
  {
    id: 'msg-tired-4',
    moodId: 'tired',
    title: 'Release the checklist',
    body: 'Unfinished tasks do not diminish your worth. Let your mind set down the list until morning.',
    signature: 'You did plenty',
  },
  {
    id: 'msg-tired-5',
    moodId: 'tired',
    title: 'Wrap up in warmth',
    body: 'If all you manage tonight is breathing slowly and letting your shoulders drop, consider tonight a quiet success.',
    signature: 'Take care of yourself',
  },
  {
    id: 'msg-tired-6',
    moodId: 'tired',
    title: 'Tomorrow can wait',
    body: 'Let tonight be soft around the edges. Nothing worthwhile requires you to run on empty.',
    signature: 'Gentle rest',
  },

  // Grateful
  {
    id: 'msg-grateful-1',
    moodId: 'grateful',
    title: 'Keep this glow',
    body: 'Notice what made you smile today and let yourself linger there a few seconds longer than usual.',
    signature: 'A bright little keepsake',
  },
  {
    id: 'msg-grateful-2',
    moodId: 'grateful',
    title: 'Share the warmth',
    body: 'Good days become twice as warm when you pass a kind sentence along to the person you care about.',
    signature: 'Send a bright note',
  },
  {
    id: 'msg-grateful-3',
    moodId: 'grateful',
    title: 'Quiet abundance',
    body: 'Happiness often hides in small things: a warm breeze, an unexpected message, or simply feeling understood.',
    signature: 'Savor the moment',
  },
  {
    id: 'msg-grateful-4',
    moodId: 'grateful',
    title: 'Light worth saving',
    body: 'Remember how today felt—soft, clear, and lighter than yesterday. Good days have a way of returning.',
    signature: 'Sunlit pause',
  },
  {
    id: 'msg-grateful-5',
    moodId: 'grateful',
    title: 'Gratitude as an anchor',
    body: 'Every small thankful moment builds a quiet reservoir of warmth for rainier afternoons.',
    signature: 'Bright and steady',
  },
  {
    id: 'msg-grateful-6',
    moodId: 'grateful',
    title: 'Celebrate softly',
    body: 'You do not need a grand occasion to appreciate where you are right now.',
    signature: 'With a warm smile',
  },
];

export function getMessagesForMood(moodId: MoodId): ComfortingMessage[] {
  return COMFORTING_MESSAGES.filter((msg) => msg.moodId === moodId);
}
