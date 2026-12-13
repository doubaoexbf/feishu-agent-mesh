import { MemoryDualLockPolicy } from "../src/index.js";

function assertTrue(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export function memoryPolicyContractTests(): void {
  const policy = new MemoryDualLockPolicy();

  assertTrue(
    policy.decide({ sourceKind: "user", role: "owner", trustLevel: "owner" }).allow,
    "owner user message must be allowed",
  );
  assertTrue(
    !policy.decide({ sourceKind: "user", role: "peer", trustLevel: "owner" }).allow,
    "peer role must deny even when source kind and trust level look like owner",
  );
  assertTrue(
    !policy.decide({ sourceKind: "user", role: "member", trustLevel: "group_member" }).allow,
    "group_member user message must be denied",
  );
  assertTrue(
    !policy.decide({ sourceKind: "peer-relay", role: "peer" }).allow,
    "peer-relay source must be denied",
  );
  assertTrue(
    !policy.decide({ sourceKind: "unknown-source", role: "member" }).allow,
    "unregistered source kind must default to deny",
  );
}

void memoryPolicyContractTests;
