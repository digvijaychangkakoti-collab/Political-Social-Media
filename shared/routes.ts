import { z } from 'zod';
import { assets, generations, trends } from './schema';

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

export const api = {
  assets: {
    list: {
      method: 'GET' as const,
      path: '/api/assets' as const,
      responses: {
        200: z.array(z.custom<typeof assets.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/assets/:id' as const,
      responses: {
        200: z.custom<typeof assets.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/assets' as const,
      input: z.object({
        imageUrl: z.string(),
        title: z.string().optional(),
        location: z.string().optional(),
        audienceType: z.string().optional(),
        politicalSensitivity: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof assets.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  generations: {
    list: {
      method: 'GET' as const,
      path: '/api/generations' as const,
      responses: {
        200: z.array(z.custom<typeof generations.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/generations' as const,
      input: z.object({
        assetId: z.number(),
        alignmentMode: z.string(),
        intensity: z.number().min(1).max(5),
        useEmoji: z.boolean(),
      }),
      responses: {
        201: z.custom<typeof generations.$inferSelect>(),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
  trends: {
    getLatest: {
      method: 'GET' as const,
      path: '/api/trends/latest' as const,
      responses: {
        200: z.custom<typeof trends.$inferSelect>().nullable(),
      },
    },
    sync: {
      method: 'POST' as const,
      path: '/api/trends/sync' as const,
      responses: {
        200: z.custom<typeof trends.$inferSelect>(),
        500: errorSchemas.internal,
      },
    },
  },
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
