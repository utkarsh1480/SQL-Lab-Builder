import React, { useEffect, useState, useCallback } from "react";
import { useRoute } from "wouter";
import { useChallenges } from "@/hooks/use-challenges";
import { useProgress } from "@/hooks/use-progress";
import { usePGlite, type QueryResult } from "@/hooks/use-pglite";
import { SqlEditor } from "@/components/SqlEditor";
import { ResultTable } from "@/components/ResultTable";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw, ArrowRight, CheckCircle, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";

export default function ChallengePage() {
  const [, params] = useRoute("/challenge/:id");
  const id = parseInt(params?.id || "1");
  
  const { data: challenges, isLoading: isChallengesLoading } = useChallenges();
  const { progress, isLoading: isProgressLoading, completeChallenge } = useProgress();
  const { db, isLoading: isDbLoading, executeQuery, executeSetup, resetDB } = usePGlite();
  
  const [userSql, setUserSql] = useState("");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const initializedChallengeIdRef = React.useRef<number | null>(null);
  const dbInitializedRef = React.useRef<any>(null);

  const currentChallenge = challenges?.find(c => c.id === id);
  const nextChallenge = challenges?.find(c => c.id === id + 1);

  // Initialize challenge specific data
  useEffect(() => {
    if (!currentChallenge || !db) return;

    // To prevent infinite loops when resetDB updates the db reference,
    // we use a ref to track if we've already initialized this challenge ID.
    if (initializedChallengeIdRef.current === currentChallenge.id && dbInitializedRef.current === db) {
      return;
    }
    
    initializedChallengeIdRef.current = currentChallenge.id;
    dbInitializedRef.current = db;

    const initChallenge = async () => {
      try {
        // We only reset if we are explicitly asking to, or just execute setup
        // But since this runs on mount/id change, let's just execute setup on the current db
        // If we want a clean slate, we can drop schema, or just let resetDB handle it but
        // it causes a new db instance. Since usePGlite gives us a fresh in-memory DB on mount,
        // we might not need resetDB here, just setup.
        
        // Wait, if they just finished a challenge, the DB still has old tables.
        // It's safer to drop all tables, but PGLite in-memory is fast to recreate.
        // For simplicity, let's just call executeSetup. If it fails due to table exists, 
        // we can add DROP TABLE IF EXISTS in the initialSql.
        
        if (currentChallenge.initialSql) {
          // Add DROP TABLE IF EXISTS to initialSql to make it idempotent
          const dropStatements = currentChallenge.initialSql
            .split(';')
            .filter(stmt => stmt.trim().toUpperCase().startsWith('CREATE TABLE'))
            .map(stmt => {
              const match = stmt.match(/CREATE TABLE\s+([^\s(]+)/i);
              return match ? `DROP TABLE IF EXISTS ${match[1]} CASCADE;` : '';
            })
            .join('\n');
            
          await executeSetup(dropStatements + '\n' + currentChallenge.initialSql);
        }
        setUserSql(`-- Type your solution for: ${currentChallenge.title}\nSELECT * FROM ...`);
        setResult(null);
        setError(null);
        setIsSuccess(false);
      } catch (err: any) {
        console.error("Failed to setup challenge:", err?.message || err);
        toast({
          title: "Setup Failed",
          description: "Could not initialize the challenge database.",
          variant: "destructive"
        });
      }
    };

    initChallenge();
  }, [currentChallenge?.id, db, executeSetup]);

  const handleRun = useCallback(async () => {
    if (!userSql.trim() || !db) return;

    setIsExecuting(true);
    setError(null);
    setIsSuccess(false);
    
    try {
      const res = await executeQuery(userSql);
      setResult(res);

      // Validation Logic
      if (currentChallenge?.expectedResultSnippet) {
        const resultString = JSON.stringify(res.rows);
        if (resultString.includes(currentChallenge.expectedResultSnippet)) {
          setIsSuccess(true);
          completeChallenge(currentChallenge.orderIndex, currentChallenge.id);
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
          toast({
            title: "Challenge Solved!",
            description: "Great job! You've unlocked the next challenge.",
            className: "bg-green-500 border-green-600 text-white"
          });
        }
      }
    } catch (err: any) {
      setError(err.message);
      setResult(null);
    } finally {
      setIsExecuting(false);
    }
  }, [userSql, db, currentChallenge, executeQuery, completeChallenge]);

  const handleReset = async () => {
    if (!currentChallenge) return;
    setUserSql("");
    setResult(null);
    setError(null);
    setIsSuccess(false);
    await resetDB();
    if (currentChallenge.initialSql) {
      await executeSetup(currentChallenge.initialSql);
    }
    setUserSql(`-- Reset: ${currentChallenge.title}\nSELECT * FROM ...`);
    toast({ title: "Environment Reset", description: "Database has been reset to initial state." });
  };

  if (isChallengesLoading || isProgressLoading || isDbLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background text-foreground flex-col gap-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Database className="w-6 h-6 text-primary/80" />
          </div>
        </div>
        <p className="text-muted-foreground font-mono animate-pulse">Initializing SQL Labs...</p>
      </div>
    );
  }

  if (!currentChallenge) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Challenge Not Found</h1>
          <p className="text-muted-foreground">The challenge you are looking for does not exist.</p>
          <Button className="mt-4" onClick={() => window.location.href = "/"}>Go Home</Button>
        </div>
      </div>
    );
  }

  // Check if locked
  const isLocked = currentChallenge.orderIndex > progress.unlockedChallengeIndex;
  if (isLocked) {
    return (
      <div className="flex h-screen w-full">
        <Sidebar 
          challenges={challenges || []} 
          unlockedIndex={progress.unlockedChallengeIndex}
          completedIds={progress.completedChallenges}
        />
        <div className="flex-1 flex items-center justify-center bg-black/50 backdrop-blur-sm p-8">
           <div className="max-w-md text-center p-8 bg-card border border-border rounded-2xl shadow-2xl">
             <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
               <span className="text-2xl">🔒</span>
             </div>
             <h2 className="text-2xl font-bold mb-2">Challenge Locked</h2>
             <p className="text-muted-foreground mb-6">You need to complete the previous challenges to unlock this one.</p>
             <Button onClick={() => window.history.back()}>Go Back</Button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar 
        challenges={challenges || []} 
        unlockedIndex={progress.unlockedChallengeIndex}
        completedIds={progress.completedChallenges}
      />
      
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 shrink-0 border-b border-border bg-card/50 backdrop-blur px-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={cn(
                "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                currentChallenge.difficulty === 'Easy' ? "bg-green-500/10 text-green-500" :
                currentChallenge.difficulty === 'Medium' ? "bg-yellow-500/10 text-yellow-500" :
                "bg-red-500/10 text-red-500"
              )}>
                {currentChallenge.difficulty}
              </span>
              <span className="text-xs text-muted-foreground font-mono">Challenge #{currentChallenge.orderIndex + 1}</span>
            </div>
            <h2 className="font-bold text-lg leading-none">{currentChallenge.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleReset}
              className="hidden sm:flex"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset DB
            </Button>
            <Button 
              onClick={handleRun} 
              disabled={isExecuting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
            >
              {isExecuting ? (
                <>Running...</>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2 fill-current" />
                  Run Query
                </>
              )}
            </Button>
            {isSuccess && nextChallenge && (
              <Button 
                className="bg-green-600 hover:bg-green-700 text-white animate-in fade-in slide-in-from-right-4 duration-500"
                onClick={() => window.location.href = `/challenge/${nextChallenge.id}`}
              >
                Next Challenge
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Panel: Description & Editor */}
          <div className="flex-1 flex flex-col min-w-0 border-r border-border/50">
            {/* Description */}
            <div className="p-6 bg-card border-b border-border/50 shrink-0">
              <h3 className="text-sm font-semibold text-foreground mb-2">Instructions</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {currentChallenge.description}
              </p>
            </div>

            {/* Editor */}
            <div className="flex-1 p-4 bg-[#1e1e1e] overflow-hidden flex flex-col min-h-[300px]">
              <SqlEditor 
                value={userSql} 
                onChange={setUserSql} 
                onRun={handleRun}
              />
            </div>
          </div>

          {/* Right Panel: Results */}
          <div className="h-1/2 lg:h-full lg:w-[40%] bg-[#0f0f10] flex flex-col min-h-0">
            <div className="flex items-center justify-between px-4 py-2 bg-muted/20 border-b border-border">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Query Results</h3>
              {isSuccess && (
                <span className="flex items-center gap-1.5 text-xs font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                  <CheckCircle className="w-3 h-3" />
                  Passed
                </span>
              )}
            </div>
            <div className="flex-1 overflow-hidden relative">
              <ResultTable 
                result={result} 
                isLoading={isExecuting} 
                error={error} 
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
