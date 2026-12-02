# Base Mainnet Contracts

`StrategyRegistry.sol` is an immutable, ownerless registry deployed to **Base Mainnet (chain ID 8453)**.

| Contract | Job |
| --- | --- |
| `StrategyRegistry.sol` | Stores published strategy names, limits, and target weights (`publish`, `count`, `get`, `idsOf`). No owner, no admin, no upgrade path, and no custody of funds. |

## Build and deploy to Base Mainnet

```bash
cd apps/web
bun run contracts:build

# Dry run (validates key, balance, and gas estimate on Base Mainnet)
DEPLOYER_PRIVATE_KEY=0x... bun run contracts:deploy -- --dry-run

# Live deployment to Base Mainnet (writes deployments/base-mainnet.json)
DEPLOYER_PRIVATE_KEY=0x... bun run contracts:deploy
```

Set `NEXT_PUBLIC_STRATEGY_REGISTRY=<deployed-address>` in `apps/web/.env.local` and your host environment to enable publishing in the web app.

## Verification on BaseScan

Verify on [BaseScan](https://basescan.org) using Solidity single file, compiler `0.8.24`, optimizer `200` runs, EVM version `cancun`.
