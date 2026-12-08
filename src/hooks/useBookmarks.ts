import { useCallback, useEffect, useState } from 'react';
import {
  getBookmarks,
  toggleBookmark as toggleBookmarkStorage,
} from '../storage/bookmarks';
import { DictionaryEntry } from '../types/dictionary';

export interface UseBookmarksReturn {
  bookmarks: number[];
  isLoading: boolean;
  toggleBookmark: (id: number) => Promise<void>;
  isBookmarked: (id: number) => boolean;
  getSavedEntries: (allEntries: DictionaryEntry[]) => DictionaryEntry[];
}

// Lightweight shared subscriber set so bookmark updates on any screen
// (Word of the Day, Search Results, Lexicon, Saved, Word Detail) immediately
// synchronize across all mounted screens without requiring a separate wrapper.
type BookmarkListener = (nextBookmarks: number[]) => void;
const bookmarkListeners = new Set<BookmarkListener>();

function broadcastBookmarks(updated: number[]) {
  bookmarkListeners.forEach((listener) => {
    listener(updated);
  });
}

export function useBookmarks(): UseBookmarksReturn {
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const listener: BookmarkListener = (updated) => {
      if (mounted) {
        setBookmarks(updated);
        setIsLoading(false);
      }
    };
    bookmarkListeners.add(listener);

    getBookmarks().then((loaded) => {
      if (mounted) {
        setBookmarks(loaded);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      bookmarkListeners.delete(listener);
    };
  }, []);

  const toggle = useCallback(async (id: number) => {
    const updated = await toggleBookmarkStorage(id);
    broadcastBookmarks(updated);
  }, []);

  const isBookmarked = useCallback(
    (id: number) => {
      return bookmarks.includes(id);
    },
    [bookmarks]
  );

  const getSavedEntries = useCallback(
    (allEntries: DictionaryEntry[]) => {
      const set = new Set(bookmarks);
      return allEntries.filter((entry) => set.has(entry.id));
    },
    [bookmarks]
  );

  return {
    bookmarks,
    isLoading,
    toggleBookmark: toggle,
    isBookmarked,
    getSavedEntries,
  };
}
