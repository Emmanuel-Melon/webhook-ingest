import type { QueueJob, WebhookHandler } from "./types";

export function createDispatcher(handlers: Record<string, WebhookHandler>) {
  return async function dispatch(job: QueueJob): Promise<void> {
    const handler = handlers[job.type];
    if (!handler) {
      console.warn(
        `[webhook-ingest] No handler registered for event type: ${job.type}`,
      );
      return;
    }
    await handler(job.payload, { eventId: job.id });
  };
}
