import { useQuery } from "@tanstack/react-query";
import { STATIC_CHALLENGES } from "@/lib/challenges";
import { type Challenge } from "@shared/schema";

// Simulating an API call since requirements asked for hooks structure
// In a real app this would fetch from /api/challenges
export function useChallenges() {
  return useQuery({
    queryKey: ['challenges'],
    queryFn: async (): Promise<Challenge[]> => {
      // Simulate network delay for realism
      await new Promise(resolve => setTimeout(resolve, 300));
      return STATIC_CHALLENGES;
    },
    staleTime: Infinity
  });
}

export function useChallenge(id: number) {
  return useQuery({
    queryKey: ['challenge', id],
    queryFn: async (): Promise<Challenge | undefined> => {
      await new Promise(resolve => setTimeout(resolve, 200));
      return STATIC_CHALLENGES.find(c => c.id === id);
    },
    enabled: !!id,
    staleTime: Infinity
  });
}
