import { useState, useEffect } from 'react';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { type LocalProgress } from '@shared/schema';

interface ProgressDB extends DBSchema {
  progress: {
    key: string;
    value: LocalProgress;
  };
}

const DB_NAME = 'sql-labs-db';
const STORE_NAME = 'progress';
const KEY = 'user-progress';

const DEFAULT_PROGRESS: LocalProgress = {
  unlockedChallengeIndex: 0,
  scores: {},
  completedChallenges: [],
};

export function useProgress() {
  const [progress, setProgress] = useState<LocalProgress>(DEFAULT_PROGRESS);
  const [isLoading, setIsLoading] = useState(true);
  const dbRef = useRef<IDBPDatabase<ProgressDB> | null>(null);
  
  // Initialize DB
  useEffect(() => {
    async function init() {
      try {
        const db = await openDB<ProgressDB>(DB_NAME, 1, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME);
            }
          },
        });
        dbRef.current = db;

        const stored = await db.get(STORE_NAME, KEY);
        if (stored) {
          setProgress(stored);
        } else {
          // Initialize default
          await db.put(STORE_NAME, DEFAULT_PROGRESS, KEY);
        }
      } catch (err) {
        console.error("Failed to init IndexedDB:", err);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  const updateProgress = async (newProgress: Partial<LocalProgress>) => {
    if (!dbRef.current) return;

    const updated = { ...progress, ...newProgress };
    
    // Ensure uniqueness in completed array
    if (newProgress.completedChallenges) {
       updated.completedChallenges = Array.from(new Set([...progress.completedChallenges, ...newProgress.completedChallenges]));
    }

    setProgress(updated);
    await dbRef.current.put(STORE_NAME, updated, KEY);
  };

  const completeChallenge = async (challengeIndex: number, challengeId: number) => {
    const isNext = challengeIndex === progress.unlockedChallengeIndex;
    const nextIndex = isNext ? challengeIndex + 1 : progress.unlockedChallengeIndex;
    
    await updateProgress({
      unlockedChallengeIndex: nextIndex,
      completedChallenges: [...progress.completedChallenges, challengeId],
    });
  };

  return { progress, isLoading, completeChallenge, resetProgress: () => updateProgress(DEFAULT_PROGRESS) };
}

import { useRef } from 'react';
