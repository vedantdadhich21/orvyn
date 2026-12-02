import {base} from 'viem/chains';

export const BASE_MAINNET_CHAIN = base;

export const BASE_MAINNET_CONFIG = {
  chainId: base.id,
  name: 'Base Mainnet',
  rpcUrl: base.rpcUrls.default.http[0],
  explorerUrl: base.blockExplorers.default.url,
} as const;
