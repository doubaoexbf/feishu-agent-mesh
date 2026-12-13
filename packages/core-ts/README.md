# packages/core-ts

与 `packages/core-py` 对称的 TypeScript 参考内核骨架，承载 RFC-003 §3.1 中 Core 侧的纯规则状态与端口契约：

- `relay-state.ts`：接力状态、熔断计数、`autoRelayEnabled` 失败关闭复位；
- `dedup-store.ts`：内存参考实现的同步 `DedupStore` 三态端口；幂等键固定为 `chatId + messageId`，不绑定宿主 `sessionId`；
- `memory-policy.ts`：记忆双锁策略（`source.kind` 策略表 + `role === "peer"` 角色锁）。

## 边界

- 线协议数据形状仍以 `protocol/schema/*.schema.json` 为单一真源；本目录不修改 Schema、fixtures 或生成物。
- 生产 SQLite 去重实现由 DSH 宿主注入到 `DedupStore` 端口之后，Core-TS 只定义参考实现与规则。
- 当前测试为 `tsc --strict --noEmit` 契约检查；运行时测试执行入口随后续 TS 测试 runner 接入补齐。
