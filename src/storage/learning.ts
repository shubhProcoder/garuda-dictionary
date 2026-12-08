import AsyncStorage from '@react-native-async-storage/async-storage';
import { LearningState, LearningStateSchema } from '../types/learning';

export const LEARNING_STATE_KEY = '@garuda:learning:v1';

export function createEmptyLearningState(): LearningState {
  return {
    progressById: {},
    dailySessions: {},
  };
}

let inMemoryLearningState: LearningState | null = null;

export function resetLearningMemoryCacheForTesting(): void {
  inMemoryLearningState = null;
}

export async function getLearningState(): Promise<LearningState> {
  if (inMemoryLearningState !== null) {
    return inMemoryLearningState;
  }

  try {
    const raw = await AsyncStorage.getItem(LEARNING_STATE_KEY);
    if (!raw) {
      const empty = createEmptyLearningState();
      inMemoryLearningState = empty;
      return empty;
    }

    const parsedJson = JSON.parse(raw);
    const validated = LearningStateSchema.safeParse(parsedJson);
    if (!validated.success) {
      console.warn('Corrupt learning state in AsyncStorage, resetting cleanly.');
      const empty = createEmptyLearningState();
      inMemoryLearningState = empty;
      return empty;
    }

    inMemoryLearningState = validated.data;
    return validated.data;
  } catch (error) {
    console.warn('Failed to load learning state:', error);
    return inMemoryLearningState ?? createEmptyLearningState();
  }
}

export async function saveLearningState(state: LearningState): Promise<void> {
  const validated = LearningStateSchema.safeParse(state);
  const nextState = validated.success
    ? validated.data
    : createEmptyLearningState();

  inMemoryLearningState = nextState;

  try {
    await AsyncStorage.setItem(LEARNING_STATE_KEY, JSON.stringify(nextState));
  } catch (error) {
    console.warn('Failed to persist learning state:', error);
  }
}

export async function resetLearningState(): Promise<LearningState> {
  const empty = createEmptyLearningState();
  inMemoryLearningState = empty;

  try {
    await AsyncStorage.removeItem(LEARNING_STATE_KEY);
  } catch (error) {
    console.warn('Failed to clear learning state:', error);
  }

  return empty;
}
