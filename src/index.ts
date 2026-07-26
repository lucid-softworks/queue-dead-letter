import {
  QueueJobNotFoundError,
  type QueueJob,
  type QueueStore,
} from "@lucid-softworks/queue-core";

export async function listDeadLetterJobs(
  store: QueueStore,
): Promise<QueueJob[]> {
  return (await store.list()).filter((job) => job.state === "dead-letter");
}

export async function replayDeadLetterJob(
  store: QueueStore,
  id: string,
  now: number,
): Promise<QueueJob> {
  const job = await store.get(id);
  if (job === undefined) throw new QueueJobNotFoundError(id);
  if (job.state !== "dead-letter")
    throw new TypeError(`Queue job "${id}" is not dead-lettered`);
  const { error: _error, lease: _lease, result: _result, ...replayable } = job;
  const replayed: QueueJob = {
    ...replayable,
    attempt: 0,
    availableAt: now,
    state: "waiting",
    updatedAt: now,
  };
  await store.save(replayed);
  return replayed;
}

export async function purgeDeadLetterJobs(store: QueueStore): Promise<number> {
  const jobs = await listDeadLetterJobs(store);
  const deleted = await Promise.all(jobs.map((job) => store.delete(job.id)));
  return deleted.filter(Boolean).length;
}
