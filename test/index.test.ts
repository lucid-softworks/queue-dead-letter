import { type QueueJob } from "@lucid-softworks/queue-core";
import { MemoryQueueStore } from "@lucid-softworks/queue-store-memory";
import { describe, expect, it } from "vitest";

import {
  listDeadLetterJobs,
  purgeDeadLetterJobs,
  replayDeadLetterJob,
} from "../src/index.js";

const job = (id: string, state: QueueJob["state"]): QueueJob => ({
  attempt: 2,
  availableAt: 0,
  createdAt: 0,
  data: null,
  error: new Error("failed"),
  id,
  lease: { expiresAt: 1, token: "token", workerId: "worker" },
  maxAttempts: 2,
  name: "work",
  priority: 0,
  result: "stale",
  state,
  updatedAt: 0,
});

describe("dead letters", () => {
  it("lists, replays, validates, and purges dead letters", async () => {
    const store = new MemoryQueueStore();
    store.add(job("dead", "dead-letter"));
    store.add(job("waiting", "waiting"));
    expect((await listDeadLetterJobs(store)).map(({ id }) => id)).toEqual([
      "dead",
    ]);
    const replayed = await replayDeadLetterJob(store, "dead", 10);
    expect(replayed).toEqual(
      expect.objectContaining({
        attempt: 0,
        availableAt: 10,
        state: "waiting",
      }),
    );
    expect(replayed).not.toHaveProperty("error");
    expect(replayed).not.toHaveProperty("lease");
    expect(replayed).not.toHaveProperty("result");
    await expect(replayDeadLetterJob(store, "missing", 0)).rejects.toThrow(
      "was not found",
    );
    await expect(replayDeadLetterJob(store, "waiting", 0)).rejects.toThrow(
      "not dead-lettered",
    );
    store.save(job("dead", "dead-letter"));
    expect(await purgeDeadLetterJobs(store)).toBe(1);
    expect(await purgeDeadLetterJobs(store)).toBe(0);
  });
});
