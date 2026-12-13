/**
 * In-memory reference implementation of the Core DedupStore port. The host
 * production implementation injects a single-writer SQLite store behind the
 * same `DedupStore` contract from `dsh-adapter-spec`.
 */

import type {
  DedupKey,
  DedupRecord,
  DedupStore,
  DedupStoreState,
} from "../../dsh-adapter-spec/types.js";

function recordKey(key: DedupKey): string {
  return `${key.chatId}\0${key.messageId}`;
}

export class InMemoryDedupStore implements DedupStore {
  private readonly records: Record<string, DedupRecord> = {};

  begin(key: DedupKey): DedupRecord {
    const existing = this.get(key);
    if (existing?.state === "done" || existing?.state === "aborted") {
      return existing;
    }
    const record: DedupRecord = {
      key: { ...key },
      state: "inflight",
      updatedAt: Date.now(),
    };
    this.records[recordKey(key)] = record;
    return record;
  }

  complete(key: DedupKey): DedupRecord {
    return this.transition(key, "done", "inflight");
  }

  abort(key: DedupKey): DedupRecord {
    return this.transition(key, "aborted", "inflight");
  }

  get(key: DedupKey): DedupRecord | undefined {
    const existing = this.records[recordKey(key)];
    return existing ? { ...existing, key: { ...existing.key } } : undefined;
  }

  private transition(key: DedupKey, next: DedupStoreState, expected: DedupStoreState): DedupRecord {
    const existing = this.get(key);
    if (!existing) {
      throw new Error(`DedupStore record not found for ${recordKey(key)}`);
    }
    if (existing.state !== expected) {
      throw new Error(`Cannot ${next} a ${existing.state} DedupStore record`);
    }
    const record: DedupRecord = {
      ...existing,
      state: next,
      updatedAt: Date.now(),
    };
    this.records[recordKey(key)] = record;
    return record;
  }
}
