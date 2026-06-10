import { IdempotencyStore } from "../types";

export class InMemoryIdempotencyStore implements IdempotencyStore {
  private processed = new Set<string>();

  async has(id: string): Promise<boolean> {
    return this.processed.has(id);
  }

  async set(id: string): Promise<void> {
    this.processed.add(id);
  }
}
