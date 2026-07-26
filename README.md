# `@lucid-softworks/queue-dead-letter`

Inspect, replay, and purge exhausted queue jobs.

```ts
import { replayDeadLetterJob } from "@lucid-softworks/queue-dead-letter";

await replayDeadLetterJob(store, jobId, clock.now());
```

Replay clears stale result, error, and lease data; resets attempts to zero; and
returns the job to `waiting`. Only dead-letter jobs can be replayed. Purging
deletes every current dead letter and returns the successful deletion count.
