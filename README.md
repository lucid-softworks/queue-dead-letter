# `@lucid-softworks/queue-dead-letter`

Inspect, replay, and purge exhausted queue jobs.

```ts
import { replayDeadLetterJob } from "@lucid-softworks/queue-dead-letter";
import type { QueueJob } from "@lucid-softworks/queue-core";
import { MemoryQueueStore } from "@lucid-softworks/queue-store-memory";

const store = new MemoryQueueStore();
const job: QueueJob = {
  attempt: 2,
  availableAt: 0,
  createdAt: 0,
  data: null,
  error: new Error("Failed"),
  id: "job-1",
  maxAttempts: 2,
  name: "send-email",
  priority: 0,
  state: "dead-letter",
  updatedAt: 0,
};
store.add(job);

await replayDeadLetterJob(store, job.id, Date.now());
```

Replay clears stale result, error, and lease data; resets attempts to zero; and
returns the job to `waiting`. Only dead-letter jobs can be replayed. Purging
deletes every current dead letter and returns the successful deletion count.
