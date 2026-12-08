import { useCallback, useEffect, useState } from 'react';
import {
  addRecentSearch as addRecentStorage,
  clearRecentSearches as clearRecentStorage,
  getRecentSearches,
} from '../storage/recents';

export interface UseRecentSearchesReturn {
  recents: string[];
  isLoading: boolean;
  addRecent: (query: string) => Promise<void>;
  clearRecents: () => Promise<void>;
}

type RecentsListener = (nextRecents: string[]) => void;
const recentsListeners = new Set<RecentsListener>();

function broadcastRecents(updated: string[]) {
  recentsListeners.forEach((listener) => {
    listener(updated);
  });
}

export function useRecentSearches(): UseRecentSearchesReturn {
  const [recents, setRecents] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const listener: RecentsListener = (updated) => {
      if (mounted) {
        setRecents(updated);
        setIsLoading(false);
      }
    };
    recentsListeners.add(listener);

    getRecentSearches().then((loaded) => {
      if (mounted) {
        setRecents(loaded);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      recentsListeners.delete(listener);
    };
  }, []);

  const addRecent = useCallback(async (query: string) => {
    const updated = await addRecentStorage(query);
    broadcastRecents(updated);
  }, []);

  const clearRecents = useCallback(async () => {
    await clearRecentStorage();
    broadcastRecents([]);
  }, []);

  return {
    recents,
    isLoading,
    addRecent,
    clearRecents,
  };
}
