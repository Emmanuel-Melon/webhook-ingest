import type { QueueAdapter, QueueJob } from "../types";

export class MemoryQueue implements QueueAdapter {
  private jobs: QueueJob[] = [];

  async enqueue(job: QueueJob): Promise<void> {
    this.jobs.push(job);
  }

  getJobs(): QueueJob[] {
    return [...this.jobs];
  }

  async processAll(dispatch: (job: QueueJob) => Promise<void>): Promise<void> {
    while (this.jobs.length > 0) {
      const job = this.jobs.shift();
      if (job) await dispatch(job);
    }
  }
}
