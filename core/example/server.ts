import express from "express";
import {
  createWebhookRouter,
  createDispatcher,
  MemoryQueue,
  InMemoryIdempotencyStore,
} from "../src";
import { WebhookDefinition } from "../src/types";

const demoWebhook: WebhookDefinition = {
  path: "/demo",
  middleware: express.json(),
  verifier: async ({ req }) => {
    const payload = req.body as { event?: string };
    if (!payload.event) throw new Error("Missing event");
    return {
      id: `evt_${Date.now()}`,
      type: payload.event,
      payload,
    };
  },
};

const app = express();
const queue = new MemoryQueue();
const store = new InMemoryIdempotencyStore();

const router = createWebhookRouter([demoWebhook], queue, {
  idempotencyStore: store,
});
app.use("/webhooks", router);

const dispatch = createDispatcher({
  "user.created": async (payload, { eventId }) => {
    console.log(`Processing ${eventId}:`, payload);
  },
});

app.use(async (_req, _res, next) => {
  await queue.processAll(dispatch);
  next();
});

app.listen(3000, () => console.log("Example app on port 3000"));
