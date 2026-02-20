import { useState, useEffect, useRef } from 'react';
import { PGlite } from '@electric-sql/pglite';

export interface QueryResult {
  columns: string[];
  rows: any[][];
  affectedRows?: number;
}

export function usePGlite() {
  const [db, setDb] = useState<PGlite | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    async function initDB() {
      try {
        const pglite = await PGlite.create();
        if (isMounted) {
          setDb(pglite);
          setIsLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          console.error("Failed to initialize PGlite:", err?.message || err);
          setError(err?.message || "Failed to initialize database engine.");
          setIsLoading(false);
        }
      }
    }

    initDB();

    return () => {
      isMounted = false;
      // PGLite cleanup if needed
    };
  }, []);

  const executeSetup = async (sql: string): Promise<void> => {
    if (!db) throw new Error("Database not initialized");
    try {
      await db.exec(sql);
    } catch (err: any) {
      throw new Error(err.message || "Setup execution failed");
    }
  };

  const executeQuery = async (sql: string): Promise<QueryResult> => {
    if (!db) throw new Error("Database not initialized");

    try {
      const result = await db.query(sql);
      
      // Handle array of results (for multiple statements) - we just take the last one for display usually
      // but if it's a simple query it might be a single object
      const lastResult = Array.isArray(result) ? result[result.length - 1] : result;

      return {
        columns: lastResult.fields.map(f => f.name),
        rows: lastResult.rows.map(row => Object.values(row)),
        affectedRows: lastResult.affectedRows
      };
    } catch (err: any) {
      throw new Error(err.message || "Query execution failed");
    }
  };

  const resetDB = async () => {
     // For this app, we might want to re-instantiate or clear tables
     // Re-instantiating is safer to ensure clean state for each challenge
     setIsLoading(true);
     const pglite = await PGlite.create();
     setDb(pglite);
     setIsLoading(false);
  };

  return { db, isLoading, error, executeQuery, executeSetup, resetDB };
}
