# ORVYN

**Portfolios, programmed.**

Live: <https://orvyn-io.vercel.app>

Most portfolios are a list of stocks and a lot of instinct. ORVYN adds the part that was
missing: the rules. Pick what you own, set the limits, and see exactly when the portfolio
drifts off plan.

> **Base Mainnet (chain 8453).** Non-custodial portfolio builder, Base Mainnet wallet &
> tokenized stock reader, and immutable onchain strategy registry. Nothing here is
> investment advice.

## Status

ORVYN runs completely on **Base Mainnet (`8453`)**:
- Build a portfolio, set allocation targets and limits, inspect drift using live Coinbase
  tokenized stock NAV reference prices, price rebalances, and publish strategies to the
  ownerless `StrategyRegistry` on Base Mainnet.
- Read any Base Mainnet wallet's verified token balances (`ETH`, `WETH`, `USDC`, `cbBTC`,
  `AERO`, `VIRTUAL`) and Coinbase tokenized stock holdings at `/mainnet`.
- Copy any published strategy from the home gallery into an editable local draft with no
  wallet required.

Drafts and approvals live in the browser; no brokerage or custody is involved. Set
`NEXT_PUBLIC_STRATEGY_REGISTRY` to your deployed Base Mainnet registry address to turn
onchain publishing on.

## Stack

- Next.js 16 (App Router), TypeScript, Tailwind CSS 4
- shadcn/ui primitives on a shared design-token package
- Bun + Turborepo monorepo

The web app is `apps/web`. Shared colour, spacing and type values live in
`packages/design-tokens`. The repo also contains an inherited native client
(`apps/mobile`) that is not part of Chapter 1.

## Run it locally

```bash
bun install
bun run dev:web
```

Open <http://localhost:3000>. The app runs in simulation mode with no credentials
configured; copy `apps/web/.env.example` to `apps/web/.env.local` only when a task needs a
third-party key.

## Checks

```bash
bun run check     # generated tokens, lint, strict typecheck
bun run build     # production build
bun test          # domain tests
```

## The strategy registry

`apps/web/contracts/StrategyRegistry.sol` is a small, ownerless contract for **Base Mainnet
(`8453`)**. `publish(name, payload)` stores a readable line: the strategy name, its limits
and its target weights. Holdings, units, prices and addresses never go onchain.

The live Base Mainnet deployment is
[`0x5c85d471d6e76644bd6e490f595dcace3ae77d55`](https://basescan.org/address/0x5c85d471d6e76644bd6e490f595dcace3ae77d55).
The app reads this deployment by default; set `NEXT_PUBLIC_STRATEGY_REGISTRY` only to
override it after a new deployment.

Deploy it to Base Mainnet with a funded deployer wallet:

```bash
cd apps/web
# Dry run first (validates balance and gas estimate without sending)
DEPLOYER_PRIVATE_KEY=0x... bun run contracts:deploy -- --dry-run

# Live deployment to Base Mainnet
DEPLOYER_PRIVATE_KEY=0x... bun run contracts:deploy
```

The script verifies the RPC chain ID (`8453`), checks the balance, prices the deployment,
waits for the receipt, writes `apps/web/deployments/base-mainnet.json`, and prints the value
for `NEXT_PUBLIC_STRATEGY_REGISTRY`. Set that variable locally and on the host, then
redeploy; `/publish/<draft>` turns on. Without it the screen still shows the exact payload
and explains why publishing is disabled.

The compiled ABI and bytecode are committed in `src/lib/orvyn/strategy-registry.ts`.
Regenerate them after a contract change with `bun run contracts:build`. The contract has no
owner, no upgrade path and no function that moves funds.

To verify the source on [BaseScan](https://basescan.org), open the contract, choose
**Verify and Publish**, select Solidity single file, compiler `0.8.24`, optimizer `200` and
EVM version `cancun`.

The gallery at the bottom of the home page reads `count()` and `get()` through
`/api/registry`, parses each published line back into limits and targets, and can copy one
into an editable local draft. Copying needs no wallet. `BASE_MAINNET_RPC_URL` (and optional
`BASE_MAINNET_RPC_FALLBACKS`) selects the read endpoints and defaults to the Base Mainnet
resilient RPC pool.

### Trust pages

- `/s/<id>` renders one published strategy with its targets, limits and exact line, plus a
  generated share card for X.
- `/proof` reads live registry counts from the contract and links to the address.
- `/how-it-works` explains the four steps and what the product deliberately does not do.
- `/changelog` lists what shipped in each release.
- `/admin` is a wallet signature gate. Set `ADMIN_WALLETS` to a comma separated list; an
  empty list disables it.

## Contributing and bounties

Bugs, security reports and pull requests are welcome. Accepted reports and merged changes
get credit and early access; the full scope, process and reporting rules are in
[BOUNTY.md](./BOUNTY.md). Posting about a report on X is appreciated, never required.

## Brand

Palette, type and the logo files live in [BRAND.md](./BRAND.md). The mark, the
favicon, the app icon and the profile picture are all exports of one outline, so
they stay consistent by construction.

## Attribution

ORVYN is built on [TradeTokenStocks](https://github.com/TradeTokenStocks/ui), used under the
MIT License. See [NOTICE.md](./NOTICE.md) and [LICENSE](./LICENSE).

## Licence

MIT.
