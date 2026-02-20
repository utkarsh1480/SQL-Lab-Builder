import { Link, useLocation } from "wouter";
import { type Challenge } from "@shared/schema";
import { cn } from "@/lib/utils";
import { CheckCircle2, Lock, Terminal, Database, BookOpen } from "lucide-react";

interface SidebarProps {
  challenges: Challenge[];
  unlockedIndex: number;
  completedIds: number[];
}

export function Sidebar({ challenges, unlockedIndex, completedIds }: SidebarProps) {
  const [location] = useLocation();

  // Helper to extract ID from location: /challenge/1 -> 1
  const currentId = parseInt(location.split('/').pop() || "0");

  return (
    <aside className="w-72 bg-card border-r border-border flex flex-col h-screen shrink-0">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Database className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-lg tracking-tight text-foreground">SQL Labs</h1>
        </div>
        <p className="text-xs text-muted-foreground mt-2 font-medium">Interactive Postgres Playground</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">Challenges</h3>
          <div className="space-y-1">
            {challenges.map((challenge, index) => {
              const isLocked = index > unlockedIndex;
              const isCompleted = completedIds.includes(challenge.id);
              const isActive = currentId === challenge.id;

              if (isLocked) {
                return (
                  <div key={challenge.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground/40 cursor-not-allowed">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span className="truncate">{challenge.title}</span>
                  </div>
                );
              }

              return (
                <Link 
                  key={challenge.id} 
                  href={`/challenge/${challenge.id}`}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group relative overflow-hidden",
                    isActive 
                      ? "bg-primary text-primary-foreground font-medium shadow-lg shadow-primary/25" 
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className={cn("w-4 h-4 shrink-0", isActive ? "text-primary-foreground/70" : "text-green-500")} />
                  ) : (
                    <span className={cn(
                      "w-4 h-4 flex items-center justify-center text-[10px] font-mono border rounded shrink-0",
                      isActive ? "border-primary-foreground/40 text-primary-foreground/80" : "border-border text-muted-foreground"
                    )}>
                      {index + 1}
                    </span>
                  )}
                  <span className="truncate">{challenge.title}</span>
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute inset-0 bg-white/10"
                      initial={false}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">Resources</h3>
          <div className="space-y-1">
            <a href="https://www.postgresql.org/docs/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors">
              <BookOpen className="w-4 h-4" />
              Postgres Docs
            </a>
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground">
              <Terminal className="w-4 h-4" />
              <span>v15.0 (WASM)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-border bg-black/20">
        <div className="text-xs text-center text-muted-foreground/60">
          Powered by PGLite & ElectricSQL
        </div>
      </div>
    </aside>
  );
}

import { motion } from "framer-motion";
