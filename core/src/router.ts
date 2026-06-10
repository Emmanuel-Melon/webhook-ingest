import { Router, Request, Response, RequestHandler } from "express";
import {
  WebhookDefinition,
  WebhookContext,
  QueueAdapter,
  IdempotencyStore,
  QueueJob,
} from "./types";

export type RouterOptions = {
  idempotencyStore?: IdempotencyStore;
};

export function createWebhookRouter(
  definitions: WebhookDefinition[],
  queue: QueueAdapter,
  options: RouterOptions = {},
): Router {
  const router = Router();

  for (const def of definitions) {
    const handlers: RequestHandler[] = [];

    if (def.middleware) {
      handlers.push(
        ...(Array.isArray(def.middleware) ? def.middleware : [def.middleware]),
      );
    }

    handlers.push(async (req: Request, res: Response) => {
      try {
        const context: WebhookContext = {
          rawBody: req.body as Buffer,
          headers: req.headers as Record<string, string>,
          req,
        };
        const verified = await def.verifier(context);

        if (options.idempotencyStore) {
          const already = await options.idempotencyStore.has(verified.id);
          if (already) {
            res.status(202).json({ received: true, idempotent: true });
            return;
          }
          await options.idempotencyStore.set(verified.id);
        }

        const job: QueueJob = def.toQueueJob
          ? def.toQueueJob(verified)
          : { id: verified.id, type: verified.type, payload: verified.payload };
        await queue.enqueue(job);

        res.status(202).json({ received: true, jobId: job.id });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        res.status(400).json({ error: message });
      }
    });

    router.post(def.path, ...handlers);
  }

  return router;
}
