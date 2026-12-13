import { RelayState } from "../src/index.js";

function assertTrue(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export function relayStateContractTests(): void {
  const state = new RelayState({ chatId: "oc_group_demo" });

  assertTrue(state.autoRelayEnabled === false, "autoRelayEnabled must default to false");
  assertTrue(state.relayEnabled === true, "relayEnabled must default to true");
  assertTrue(state.localTurnCount === 0, "localTurnCount must default to zero");
  assertTrue(state.peerStopReceived === false, "peerStopReceived must default to false");

  state.autoRelayEnabled = true;
  state.resetOnRestartOrConfigChange();
  const autoRelayAfterReset = Boolean(state.autoRelayEnabled);
  assertTrue(autoRelayAfterReset === false, "restart/config change must fail closed and disable auto relay");

  const capped = new RelayState({ chatId: "oc_group_demo", relayMaxTurns: 2 });
  const first = capped.recordPeerTurn("peer-a");
  const second = capped.recordPeerTurn("peer-a");
  assertTrue(first.turnIndex === 1 && first.isFinalTurn === false, "first turn must not be final under cap 2");
  assertTrue(second.turnIndex === 2 && second.isFinalTurn === true, "second turn must be final under cap 2");

  let rejected = false;
  try {
    new RelayState({ chatId: "oc_group_demo", relayMaxTurns: 13 });
  } catch {
    rejected = true;
  }
  assertTrue(rejected, "relayMaxTurns above 12 must be rejected");
}

void relayStateContractTests;
