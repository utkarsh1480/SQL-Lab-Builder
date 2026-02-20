import { useEffect } from "react";
import { useLocation } from "wouter";
import { useChallenges } from "@/hooks/use-challenges";
import { useProgress } from "@/hooks/use-progress";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: challenges, isLoading: isChallengesLoading } = useChallenges();
  const { progress, isLoading: isProgressLoading } = useProgress();

  useEffect(() => {
    if (!isChallengesLoading && !isProgressLoading && challenges) {
      // Find the highest unlocked challenge that isn't completed, or just the last unlocked one
      const targetId = challenges.find(c => c.orderIndex === progress.unlockedChallengeIndex)?.id || 1;
      setLocation(`/challenge/${targetId}`);
    }
  }, [challenges, progress, isChallengesLoading, isProgressLoading, setLocation]);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-background text-foreground">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading your workspace...</p>
      </div>
    </div>
  );
}
