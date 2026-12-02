import { base } from 'viem/chains';

export const baseMainnet = { ...base, testnet: false } as const;

export const supportedChains = [baseMainnet] as const;
export const defaultChain = baseMainnet;
