import { z } from 'zod';
import { insertChallengeSchema, challenges } from './schema';

// Error Schemas
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// API Contract
// For this app, the backend might just serve the list of static challenges,
// while execution and state are handled client-side.
export const api = {
  challenges: {
    list: {
      method: 'GET' as const,
      path: '/api/challenges' as const,
      responses: {
        200: z.array(z.custom<typeof challenges.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/challenges/:id' as const,
      responses: {
        200: z.custom<typeof challenges.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type ChallengeResponse = z.infer<typeof api.challenges.get.responses[200]>;
export type ChallengesListResponse = z.infer<typeof api.challenges.list.responses[200]>;
