import { InMemoryDedupStore } from "../src/index.js";
import type { DedupKey } from "../../dsh-adapter-spec/types.js";

function assertTrue(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export function dedupStoreContractTests(): void {
  const store = new InMemoryDedupStore();
  const key: DedupKey = { chatId: "oc_group_demo", messageId: "msg_001" };

  const started = store.begin(key);
  assertTrue(started.state === "inflight", "begin must mark a record inflight");

  const completed = store.complete(key);
  assertTrue(completed.state === "done", "complete must move inflight record to done");

  const replayed = store.begin(key);
  assertTrue(replayed.state === "done", "replayed completed message must remain done");

  let rejected = false;
  try {
    store.abort(key);
  } catch {
    rejected = true;
  }
  assertTrue(rejected, "aborting a done record must not overwrite terminal state");

  const abortedKey: DedupKey = { chatId: "oc_group_demo", messageId: "msg_002" };
  store.begin(abortedKey);
  const aborted = store.abort(abortedKey);
  assertTrue(aborted.state === "aborted", "abort must move inflight record to aborted");
}

void dedupStoreContractTests;
