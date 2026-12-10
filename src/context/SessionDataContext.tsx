import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  INITIAL_GROUNDING_STEPS,
  INITIAL_WORRY_BUBBLES,
  createInitialBreatheActivitiesState,
} from '../data/breatheActivities';
import { BREATHING_PATTERN_BY_ID } from '../data/breathingPatterns';
import { getMessagesForMood } from '../data/comfortingMessages';
import { DEFAULT_MOOD_ID } from '../data/moods';
import { useSessionStorage } from '../hooks/useSessionStorage';
import { fetchUnseenQuote } from '../services/quoteService';
import type {
  BreatheActivitiesState,
  BreatheActivityTab,
  BreathingPatternId,
  BreathingSessionState,
  ComfortingMessage,
  GameCategory,
  GamesSessionState,
  GroundingStepState,
  LetterPhotoAttachment,
  MoodId,
  QuoteCustomization,
  QuoteItem,
} from '../types';
import { selectNextUnseenItem } from '../utils/nonRepeating';
import { getUserStorageKey } from '../utils/storageKeys';
import { useAuth } from './AuthContext';

const DEFAULT_BREATHING_STATE: BreathingSessionState = {
  patternId: 'soft-exhale',
  phaseIndex: 0,
  secondsRemaining: BREATHING_PATTERN_BY_ID['soft-exhale'].phases[0].durationSeconds,
  cyclesCompleted: 0,
  isRunning: false,
  intention: '',
};

const DEFAULT_QUOTE_CUSTOMIZATION: QuoteCustomization = {
  tag: 'all',
  maxLength: null,
  author: '',
  dedication: '',
  sourcePreference: 'auto',
};

const DEFAULT_GAMES_STATE: GamesSessionState = {
  selectedCategory: 'all',
  selectedGameId: 'connect-four',
  bestScores: {},
  roundsCompleted: 0,
};

export interface SessionDataContextValue {
  selectedMood: MoodId;
  selectMood: (moodId: MoodId) => void;
  activeMessage: ComfortingMessage | null;
  didCycleMessages: boolean;
  showNextComfortingMessage: () => void;
  displayedMessageIds: string[];
  activeQuote: QuoteItem | null;
  isLoadingQuote: boolean;
  quoteUsedFallback: boolean;
  displayedQuoteIds: string[];
  quoteTagFilter: string;
  setQuoteTagFilter: (tag: string) => void;
  quoteCustomization: QuoteCustomization;
  updateQuoteCustomization: (
    patch: Partial<QuoteCustomization>,
    fetchAfter?: boolean,
  ) => void;
  resetQuoteCustomization: () => void;
  loadNextQuote: (overrideOptions?: Partial<QuoteCustomization>) => Promise<void>;
  journalContent: string;
  setJournalContent: (value: string) => void;
  clearJournalContent: () => void;
  journalPromptIndex: number;
  cycleJournalPrompt: (totalPrompts: number) => void;
  letterSourceHeading: string;
  setLetterSourceHeading: (value: string) => void;
  letterSubject: string;
  setLetterSubject: (value: string) => void;
  letterBody: string;
  setLetterBody: (value: string) => void;
  letterPhotos: LetterPhotoAttachment[];
  addLetterPhotos: (photos: LetterPhotoAttachment[]) => void;
  removeLetterPhoto: (id: string) => void;
  clearLetterDraft: () => void;
  prepareLetterFromSource: (options: {
    sourceHeading: string;
    defaultSubject: string;
    content: string;
  }) => void;
  breathingState: BreathingSessionState;
  selectBreathingPattern: (patternId: BreathingPatternId) => void;
  toggleBreathingRunning: () => void;
  resetBreathing: () => void;
  setBreathingIntention: (intention: string) => void;
  breatheActivities: BreatheActivitiesState;
  setBreatheActiveTab: (tab: BreatheActivityTab) => void;
  selectBreatheTimerDuration: (seconds: number) => void;
  toggleBreatheTimerRunning: () => void;
  resetBreatheTimer: () => void;
  popWorryBubble: (id: string) => void;
  addWorryBubble: (worryText: string) => void;
  resetWorryBubbles: () => void;
  updateGroundingStep: (
    id: string,
    patch: Partial<Pick<GroundingStepState, 'note' | 'done'>>,
  ) => void;
  resetGroundingSteps: () => void;
  cycleCozyPrompt: (totalPrompts: number) => void;
  setCozyPromptAnswer: (value: string) => void;
  gamesState: GamesSessionState;
  selectGameCategory: (category: GameCategory) => void;
  selectActiveGame: (gameId: string) => void;
  recordGameScore: (gameId: string, score: number) => void;
  welcomeDismissed: boolean;
  dismissWelcome: () => void;
  checkInNote: string;
  setCheckInNote: (value: string) => void;
}

const SessionDataContext = createContext<SessionDataContextValue | undefined>(
  undefined,
);

export function SessionDataProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();

  const [selectedMood, setSelectedMood] = useSessionStorage<MoodId>(
    getUserStorageKey(currentUser, 'selectedMood'),
    DEFAULT_MOOD_ID,
  );
  const [displayedMessageIds, setDisplayedMessageIds] = useSessionStorage<
    string[]
  >(getUserStorageKey(currentUser, 'displayedMessageIds'), []);
  const [displayedQuoteIds, setDisplayedQuoteIds] = useSessionStorage<string[]>(
    getUserStorageKey(currentUser, 'displayedQuoteIds'),
    [],
  );
  const [journalContent, setJournalContent, clearJournalContent] =
    useSessionStorage<string>(
      getUserStorageKey(currentUser, 'journalContent'),
      '',
    );
  const [journalPromptIndex, setJournalPromptIndex] = useSessionStorage<number>(
    getUserStorageKey(currentUser, 'journalPromptIndex'),
    0,
  );
  const [letterSourceHeading, setLetterSourceHeading, clearLetterSourceHeading] =
    useSessionStorage<string>(
      getUserStorageKey(currentUser, 'letterSourceHeading'),
      '',
    );
  const [letterSubject, setLetterSubject, clearLetterSubject] =
    useSessionStorage<string>(
      getUserStorageKey(currentUser, 'letterSubject'),
      '',
    );
  const [letterBody, setLetterBody, clearLetterBody] =
    useSessionStorage<string>(
      getUserStorageKey(currentUser, 'letterBody'),
      '',
    );
  const [letterPhotos, setLetterPhotos, clearLetterPhotos] =
    useSessionStorage<LetterPhotoAttachment[]>(
      getUserStorageKey(currentUser, 'letterPhotos'),
      [],
    );
  const [breathingState, setBreathingState] =
    useSessionStorage<BreathingSessionState>(
      getUserStorageKey(currentUser, 'breathingState'),
      DEFAULT_BREATHING_STATE,
    );
  const [breatheActivities, setBreatheActivities] =
    useSessionStorage<BreatheActivitiesState>(
      getUserStorageKey(currentUser, 'breatheActivities'),
      createInitialBreatheActivitiesState,
    );
  const [gamesState, setGamesState] = useSessionStorage<GamesSessionState>(
    getUserStorageKey(currentUser, 'gamesState'),
    DEFAULT_GAMES_STATE,
  );
  const [welcomeDismissed, setWelcomeDismissed] = useSessionStorage<boolean>(
    getUserStorageKey(currentUser, 'welcomeDismissed'),
    false,
  );
  const [checkInNote, setCheckInNote] = useSessionStorage<string>(
    getUserStorageKey(currentUser, 'checkInNote'),
    '',
  );
  const [quoteCustomization, setQuoteCustomization, clearQuoteCustomization] =
    useSessionStorage<QuoteCustomization>(
      getUserStorageKey(currentUser, 'quoteCustomization'),
      DEFAULT_QUOTE_CUSTOMIZATION,
    );
  const quoteTagFilter = quoteCustomization.tag;

  // Active in-memory items for the current SPA session lifecycle.
  // They survive route navigation cleanly, and on full page refresh they start
  // empty so an unseen item (excluding displayed IDs in sessionStorage) is drawn.
  const [activeMessage, setActiveMessage] = useState<ComfortingMessage | null>(
    null,
  );
  const [didCycleMessages, setDidCycleMessages] = useState(false);
  const [activeQuote, setActiveQuote] = useState<QuoteItem | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [quoteUsedFallback, setQuoteUsedFallback] = useState(false);

  const drawnMessageKeyRef = useRef<string | null>(null);
  const drawnQuoteUserRef = useRef<string | null>(null);
  const displayedQuoteIdsRef = useRef<string[]>(displayedQuoteIds);
  displayedQuoteIdsRef.current = displayedQuoteIds;
  const displayedMessageIdsRef = useRef<string[]>(displayedMessageIds);
  displayedMessageIdsRef.current = displayedMessageIds;
  const activeQuoteRef = useRef<QuoteItem | null>(activeQuote);
  activeQuoteRef.current = activeQuote;

  // Draw an unseen comforting message once per authenticated load/refresh or mood change
  useEffect(() => {
    if (!currentUser) {
      drawnMessageKeyRef.current = null;
      setActiveMessage(null);
      setDidCycleMessages(false);
      return;
    }

    const drawKey = `${currentUser}:${selectedMood}`;
    if (drawnMessageKeyRef.current === drawKey) {
      return;
    }
    drawnMessageKeyRef.current = drawKey;

    const pool = getMessagesForMood(selectedMood);
    const selection = selectNextUnseenItem(
      pool,
      displayedMessageIdsRef.current,
      activeMessage?.id ?? null,
    );
    setActiveMessage(selection.item);
    setDidCycleMessages(selection.didCycleDeck);
    if (selection.item) {
      setDisplayedMessageIds(selection.nextDisplayedIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, selectedMood]);

  // Draw an unseen quote once per authenticated load/refresh
  useEffect(() => {
    if (!currentUser) {
      drawnQuoteUserRef.current = null;
      setActiveQuote(null);
      setQuoteUsedFallback(false);
      setIsLoadingQuote(false);
      return;
    }

    if (drawnQuoteUserRef.current === currentUser) {
      return;
    }
    drawnQuoteUserRef.current = currentUser;

    let cancelled = false;
    let completed = false;
    setIsLoadingQuote(true);

    void fetchUnseenQuote(
      displayedQuoteIdsRef.current,
      {
        tag: quoteCustomization.tag,
        maxLength: quoteCustomization.maxLength,
        author: quoteCustomization.author,
        sourcePreference: quoteCustomization.sourcePreference,
      },
      activeQuoteRef.current?.id ?? null,
    ).then((result) => {
      if (cancelled) return;
      completed = true;
      setActiveQuote(result.quote);
      setQuoteUsedFallback(result.usedFallback);
      setDisplayedQuoteIds(result.nextDisplayedIds);
      setIsLoadingQuote(false);
    });

    return () => {
      cancelled = true;
      if (!completed) {
        drawnQuoteUserRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  // Breathing timer tick persisted in sessionStorage
  useEffect(() => {
    if (!currentUser || !breathingState.isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setBreathingState((prev) => {
        if (!prev.isRunning) return prev;

        const pattern =
          BREATHING_PATTERN_BY_ID[prev.patternId] ??
          BREATHING_PATTERN_BY_ID['soft-exhale'];

        if (prev.secondsRemaining > 1) {
          return {
            ...prev,
            secondsRemaining: prev.secondsRemaining - 1,
          };
        }

        const nextPhaseIndex = prev.phaseIndex + 1;
        if (nextPhaseIndex < pattern.phases.length) {
          return {
            ...prev,
            phaseIndex: nextPhaseIndex,
            secondsRemaining: pattern.phases[nextPhaseIndex].durationSeconds,
          };
        }

        return {
          ...prev,
          phaseIndex: 0,
          secondsRemaining: pattern.phases[0].durationSeconds,
          cyclesCompleted: prev.cyclesCompleted + 1,
        };
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [currentUser, breathingState.isRunning, setBreathingState]);

  // Calm countdown timer tick for Breathe activities
  useEffect(() => {
    if (!currentUser || !breatheActivities.timerRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setBreatheActivities((prev) => {
        if (!prev.timerRunning) return prev;
        if (prev.timerRemainingSeconds > 1) {
          return {
            ...prev,
            timerRemainingSeconds: prev.timerRemainingSeconds - 1,
          };
        }
        return {
          ...prev,
          timerRemainingSeconds: 0,
          timerRunning: false,
          timerCompletedCount: prev.timerCompletedCount + 1,
        };
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [currentUser, breatheActivities.timerRunning, setBreatheActivities]);

  const selectMood = useCallback(
    (moodId: MoodId) => {
      setSelectedMood(moodId);
      if (!currentUser) return;
      const drawKey = `${currentUser}:${moodId}`;
      drawnMessageKeyRef.current = drawKey;
      const pool = getMessagesForMood(moodId);
      const selection = selectNextUnseenItem(
        pool,
        displayedMessageIdsRef.current,
        activeMessage?.id ?? null,
      );
      setActiveMessage(selection.item);
      setDidCycleMessages(selection.didCycleDeck);
      if (selection.item) {
        setDisplayedMessageIds(selection.nextDisplayedIds);
      }
    },
    [activeMessage?.id, currentUser, setDisplayedMessageIds, setSelectedMood],
  );

  const showNextComfortingMessage = useCallback(() => {
    const pool = getMessagesForMood(selectedMood);
    const selection = selectNextUnseenItem(
      pool,
      displayedMessageIdsRef.current,
      activeMessage?.id ?? null,
    );
    setActiveMessage(selection.item);
    setDidCycleMessages(selection.didCycleDeck);
    if (selection.item) {
      setDisplayedMessageIds(selection.nextDisplayedIds);
    }
  }, [activeMessage?.id, selectedMood, setDisplayedMessageIds]);

  const loadNextQuote = useCallback(
    async (overrideOptions?: Partial<QuoteCustomization>) => {
      const merged: QuoteCustomization = {
        ...quoteCustomization,
        ...overrideOptions,
      };
      setIsLoadingQuote(true);
      const result = await fetchUnseenQuote(
        displayedQuoteIdsRef.current,
        {
          tag: merged.tag,
          maxLength: merged.maxLength,
          author: merged.author,
          sourcePreference: merged.sourcePreference,
        },
        activeQuoteRef.current?.id ?? null,
      );
      setActiveQuote(result.quote);
      setQuoteUsedFallback(result.usedFallback);
      setDisplayedQuoteIds(result.nextDisplayedIds);
      setIsLoadingQuote(false);
    },
    [quoteCustomization, setDisplayedQuoteIds],
  );

  const updateQuoteCustomization = useCallback(
    (patch: Partial<QuoteCustomization>, fetchAfter = false) => {
      const next = { ...quoteCustomization, ...patch };
      setQuoteCustomization(next);
      if (fetchAfter) {
        void loadNextQuote(next);
      }
    },
    [loadNextQuote, quoteCustomization, setQuoteCustomization],
  );

  const resetQuoteCustomization = useCallback(() => {
    clearQuoteCustomization();
    void loadNextQuote(DEFAULT_QUOTE_CUSTOMIZATION);
  }, [clearQuoteCustomization, loadNextQuote]);

  const setQuoteTagFilter = useCallback(
    (tag: string) => {
      updateQuoteCustomization({ tag }, true);
    },
    [updateQuoteCustomization],
  );

  const cycleJournalPrompt = useCallback(
    (totalPrompts: number) => {
      if (totalPrompts <= 0) return;
      setJournalPromptIndex((prev) => (prev + 1) % totalPrompts);
    },
    [setJournalPromptIndex],
  );

  const clearLetterDraft = useCallback(() => {
    clearLetterSourceHeading();
    clearLetterSubject();
    clearLetterBody();
    clearLetterPhotos();
  }, [clearLetterBody, clearLetterPhotos, clearLetterSourceHeading, clearLetterSubject]);

  const addLetterPhotos = useCallback(
    (incoming: LetterPhotoAttachment[]) => {
      if (incoming.length === 0) return;
      setLetterPhotos((prev) => [...prev, ...incoming].slice(0, 3));
    },
    [setLetterPhotos],
  );

  const removeLetterPhoto = useCallback(
    (id: string) => {
      setLetterPhotos((prev) => prev.filter((photo) => photo.id !== id));
    },
    [setLetterPhotos],
  );

  const prepareLetterFromSource = useCallback(
    ({
      sourceHeading,
      defaultSubject,
      content,
    }: {
      sourceHeading: string;
      defaultSubject: string;
      content: string;
    }) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      setLetterSourceHeading(sourceHeading);
      if (!letterSubject.trim()) {
        setLetterSubject(defaultSubject);
      }
      setLetterBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${trimmed}` : trimmed));
    },
    [letterSubject, setLetterBody, setLetterSourceHeading, setLetterSubject],
  );

  const selectBreathingPattern = useCallback(
    (patternId: BreathingPatternId) => {
      const pattern = BREATHING_PATTERN_BY_ID[patternId];
      setBreathingState((prev) => ({
        ...prev,
        patternId,
        phaseIndex: 0,
        secondsRemaining: pattern.phases[0].durationSeconds,
        isRunning: false,
      }));
    },
    [setBreathingState],
  );

  const toggleBreathingRunning = useCallback(() => {
    setBreathingState((prev) => ({
      ...prev,
      isRunning: !prev.isRunning,
    }));
  }, [setBreathingState]);

  const resetBreathing = useCallback(() => {
    setBreathingState((prev) => {
      const pattern =
        BREATHING_PATTERN_BY_ID[prev.patternId] ??
        BREATHING_PATTERN_BY_ID['soft-exhale'];
      return {
        ...prev,
        phaseIndex: 0,
        secondsRemaining: pattern.phases[0].durationSeconds,
        cyclesCompleted: 0,
        isRunning: false,
      };
    });
  }, [setBreathingState]);

  const setBreathingIntention = useCallback(
    (intention: string) => {
      setBreathingState((prev) => ({
        ...prev,
        intention,
      }));
    },
    [setBreathingState],
  );

  const setBreatheActiveTab = useCallback(
    (activeTab: BreatheActivityTab) => {
      setBreatheActivities((prev) => ({ ...prev, activeTab }));
    },
    [setBreatheActivities],
  );

  const selectBreatheTimerDuration = useCallback(
    (seconds: number) => {
      setBreatheActivities((prev) => ({
        ...prev,
        timerDurationSeconds: seconds,
        timerRemainingSeconds: seconds,
        timerRunning: false,
      }));
    },
    [setBreatheActivities],
  );

  const toggleBreatheTimerRunning = useCallback(() => {
    setBreatheActivities((prev) => {
      if (prev.timerRemainingSeconds <= 0) {
        return {
          ...prev,
          timerRemainingSeconds: prev.timerDurationSeconds,
          timerRunning: true,
        };
      }
      return {
        ...prev,
        timerRunning: !prev.timerRunning,
      };
    });
  }, [setBreatheActivities]);

  const resetBreatheTimer = useCallback(() => {
    setBreatheActivities((prev) => ({
      ...prev,
      timerRemainingSeconds: prev.timerDurationSeconds,
      timerRunning: false,
    }));
  }, [setBreatheActivities]);

  const popWorryBubble = useCallback(
    (id: string) => {
      setBreatheActivities((prev) => ({
        ...prev,
        bubbles: prev.bubbles.map((b) =>
          b.id === id ? { ...b, popped: !b.popped } : b,
        ),
      }));
    },
    [setBreatheActivities],
  );

  const addWorryBubble = useCallback(
    (worryText: string) => {
      const cleaned = worryText.trim();
      if (!cleaned) return;
      setBreatheActivities((prev) => ({
        ...prev,
        bubbles: [
          ...prev.bubbles,
          {
            id: `bubble-custom-${Date.now()}`,
            worry: cleaned,
            wish: 'Replaced with: a soft breath and letting go',
            popped: false,
          },
        ],
      }));
    },
    [setBreatheActivities],
  );

  const resetWorryBubbles = useCallback(() => {
    setBreatheActivities((prev) => ({
      ...prev,
      bubbles: INITIAL_WORRY_BUBBLES.map((item) => ({ ...item })),
    }));
  }, [setBreatheActivities]);

  const updateGroundingStep = useCallback(
    (
      id: string,
      patch: Partial<Pick<GroundingStepState, 'note' | 'done'>>,
    ) => {
      setBreatheActivities((prev) => ({
        ...prev,
        groundingSteps: prev.groundingSteps.map((step) =>
          step.id === id ? { ...step, ...patch } : step,
        ),
      }));
    },
    [setBreatheActivities],
  );

  const resetGroundingSteps = useCallback(() => {
    setBreatheActivities((prev) => ({
      ...prev,
      groundingSteps: INITIAL_GROUNDING_STEPS.map((step) => ({ ...step })),
    }));
  }, [setBreatheActivities]);

  const cycleCozyPrompt = useCallback(
    (totalPrompts: number) => {
      if (totalPrompts <= 0) return;
      setBreatheActivities((prev) => ({
        ...prev,
        promptIndex: (prev.promptIndex + 1) % totalPrompts,
        promptAnswer: '',
      }));
    },
    [setBreatheActivities],
  );

  const setCozyPromptAnswer = useCallback(
    (promptAnswer: string) => {
      setBreatheActivities((prev) => ({ ...prev, promptAnswer }));
    },
    [setBreatheActivities],
  );

  const selectGameCategory = useCallback(
    (selectedCategory: GameCategory) => {
      setGamesState((prev) => ({ ...prev, selectedCategory }));
    },
    [setGamesState],
  );

  const selectActiveGame = useCallback(
    (selectedGameId: string) => {
      setGamesState((prev) => ({ ...prev, selectedGameId }));
    },
    [setGamesState],
  );

  const recordGameScore = useCallback(
    (gameId: string, score: number) => {
      setGamesState((prev) => {
        const previousBest = prev.bestScores[gameId] ?? 0;
        return {
          ...prev,
          roundsCompleted: prev.roundsCompleted + 1,
          bestScores: {
            ...prev.bestScores,
            [gameId]: Math.max(previousBest, score),
          },
        };
      });
    },
    [setGamesState],
  );

  const dismissWelcome = useCallback(() => {
    setWelcomeDismissed(true);
  }, [setWelcomeDismissed]);

  const value = useMemo<SessionDataContextValue>(
    () => ({
      selectedMood,
      selectMood,
      activeMessage,
      didCycleMessages,
      showNextComfortingMessage,
      displayedMessageIds,
      activeQuote,
      isLoadingQuote,
      quoteUsedFallback,
      displayedQuoteIds,
      quoteTagFilter,
      setQuoteTagFilter,
      quoteCustomization,
      updateQuoteCustomization,
      resetQuoteCustomization,
      loadNextQuote,
      journalContent,
      setJournalContent,
      clearJournalContent,
      journalPromptIndex,
      cycleJournalPrompt,
      letterSourceHeading,
      setLetterSourceHeading,
      letterSubject,
      setLetterSubject,
      letterBody,
      setLetterBody,
      letterPhotos,
      addLetterPhotos,
      removeLetterPhoto,
      clearLetterDraft,
      prepareLetterFromSource,
      breathingState,
      selectBreathingPattern,
      toggleBreathingRunning,
      resetBreathing,
      setBreathingIntention,
      breatheActivities,
      setBreatheActiveTab,
      selectBreatheTimerDuration,
      toggleBreatheTimerRunning,
      resetBreatheTimer,
      popWorryBubble,
      addWorryBubble,
      resetWorryBubbles,
      updateGroundingStep,
      resetGroundingSteps,
      cycleCozyPrompt,
      setCozyPromptAnswer,
      gamesState,
      selectGameCategory,
      selectActiveGame,
      recordGameScore,
      welcomeDismissed,
      dismissWelcome,
      checkInNote,
      setCheckInNote,
    }),
    [
      selectedMood,
      selectMood,
      activeMessage,
      didCycleMessages,
      showNextComfortingMessage,
      displayedMessageIds,
      activeQuote,
      isLoadingQuote,
      quoteUsedFallback,
      displayedQuoteIds,
      quoteTagFilter,
      setQuoteTagFilter,
      quoteCustomization,
      updateQuoteCustomization,
      resetQuoteCustomization,
      loadNextQuote,
      journalContent,
      setJournalContent,
      clearJournalContent,
      journalPromptIndex,
      cycleJournalPrompt,
      letterSourceHeading,
      setLetterSourceHeading,
      letterSubject,
      setLetterSubject,
      letterBody,
      setLetterBody,
      letterPhotos,
      addLetterPhotos,
      removeLetterPhoto,
      clearLetterDraft,
      prepareLetterFromSource,
      breathingState,
      selectBreathingPattern,
      toggleBreathingRunning,
      resetBreathing,
      setBreathingIntention,
      breatheActivities,
      setBreatheActiveTab,
      selectBreatheTimerDuration,
      toggleBreatheTimerRunning,
      resetBreatheTimer,
      popWorryBubble,
      addWorryBubble,
      resetWorryBubbles,
      updateGroundingStep,
      resetGroundingSteps,
      cycleCozyPrompt,
      setCozyPromptAnswer,
      gamesState,
      selectGameCategory,
      selectActiveGame,
      recordGameScore,
      welcomeDismissed,
      dismissWelcome,
      checkInNote,
      setCheckInNote,
    ],
  );

  return (
    <SessionDataContext.Provider value={value}>
      {children}
    </SessionDataContext.Provider>
  );
}

export function useSessionData(): SessionDataContextValue {
  const ctx = useContext(SessionDataContext);
  if (!ctx) {
    throw new Error('useSessionData must be used within a SessionDataProvider');
  }
  return ctx;
}
