import { Request, RequestHandler } from "express";

export type WebhookContext = {
  rawBody: Buffer;
  headers: Record<string, string>;
  req: Request;
};

export type VerifiedWebhook<T = unknown> = {
  id: string;
  type: string;
  payload: T;
};

export type WebhookDefinition<T = unknown> = {
  path: string;
  middleware?: RequestHandler | RequestHandler[];
  verifier: (context: WebhookContext) => Promise<VerifiedWebhook<T>>;
  toQueueJob?: (verified: VerifiedWebhook<T>) => QueueJob;
};

export type QueueJob = {
  id: string;
  type: string;
  payload: unknown;
  delay?: number;
};

export interface QueueAdapter {
  enqueue(job: QueueJob): Promise<void>;
}

export interface IdempotencyStore {
  has(id: string): Promise<boolean>;
  set(id: string): Promise<void>;
}

export type WebhookHandler<T = unknown> = (
  payload: T,
  meta: { eventId: string },
) => Promise<void>;
