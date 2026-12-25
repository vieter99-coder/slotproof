# SlotProof · 谁把工单转给了谁？

A bilingual Knowledge Image for a specific English → Simplified Chinese localization error. A notification can keep every placeholder and still tell the recipient that **they sent** a ticket they actually received.

Open [index.html](index.html) locally and switch between the five handoff examples. Edit a translation to see its rendered text and verdict. The browser uses the bundled rules, keeps edits local and creates no new receipts.

| Source or candidate | Result |
| --- | --- |
| `{sender} assigned {ticket} to {recipient}.` | English source |
| `{recipient} 将 {ticket} 转给了 {sender}。` | BLOCK · wrong direction |
| `{recipient} 收到了 {sender} 转来的 {ticket}。` | PASS · same direction with recipient first |
| `{ticket} 由 {sender} 交接给 {recipient}。` | REVIEW · unfamiliar wording |

## Reproduce

Run in the repository root with Node.js 22+ and npm. Tested on Windows with Node.js 24.18.0. Only the initial package download needs network access. No global install or API key is needed.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run verify
npm run demo
```

1. The 19 tests include all 12 slot assignments across the two supported Chinese sentence frames. Exactly two preserve their roles.
2. `verify` checks the three saved query bundles against [files.v5](proof/files.v5) with Knolo CLI 6.2.11 and compares the verification and citation output against [proof/](proof/).
3. `demo` uses Knolo Box 0.1.2 to build and export only [pack/](pack/) with an isolated home. It compares the pin, starts Knolo MCP 0.2.4 over stdio and runs three `knolo_search` queries. Each must return one matching excerpt. The script exports, verifies and cites each receipt, checks the object IDs, then reads the RULE lines from those excerpts to evaluate [15 catalog variants](fixtures/catalog.json).
4. Compare the [saved decisions](proof/report.json) with fresh output in `.build/run-*/public/`. Expect 11 BLOCK, 1 REVIEW and 3 PASS. A new run can issue new receipt IDs. Rebuild the offline preview with `node scripts/preview.mjs`.

## Reuse the pack

Search for [relaydirection](pack/direction.md) to bind sender, ticket and recipient in the two Chinese frames. [slotledger](pack/tokens.md) enforces case-sensitive placeholder counts per message, and [branchmatrix](pack/coverage.md) lists the keys required by this fictional application. For another catalog, adapt the contract, frames and fixtures together and publish a fresh pin. The simple token syntax excludes ICU MessageFormat and escaped braces.

The `outside-scope` example passes even though a queue message incorrectly says the tickets are complete. Only the handoff has role checks. Other messages receive structural checks. A receipt establishes the integrity of a lookup. The linguistic judgment remains open to human review.

## Inspect one lookup

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/relaydirection.receipt.json --pack proof/files.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/relaydirection.receipt.json --pack proof/files.v5
```

[Receipt](proof/relaydirection.receipt.json) · [Verification output](proof/relaydirection.verify.json) · [Citation output](proof/relaydirection.cite.json) · [Pin](proof/pin.json)

- SHA-256 `441d54d2a4a0540e71a9e7a16c05a7e2dfb06e50ff21014b0d6e749db05c3601`
- State root `sha256-80a38713b8bbf5697c6e70bdc78468ce908dde3540e21ca7906511a939c6bcf7`

## 中文速览

解压后双击 `index.html`，切换交接句式，试着调换发送人和接收人。变量都还在，通知仍可能把交接方向说反。新句式交由人工复核。若要核验凭证，请在项目根目录按上面的顺序运行四条命令。浏览器演示只使用内置样例，正式复跑会重新构建知识包并查询三条规则。凭证能核对检索记录，无法保证翻译正确。

## Provenance

Original synthetic examples with fictional names and tickets. An AI coding agent created the bilingual rules, fixtures, checker, preview and documentation, and ran the local tests and Knolo commands. [Apache-2.0](LICENSE) covers the original pack, fixtures and code. Dependencies retain their respective licenses.
