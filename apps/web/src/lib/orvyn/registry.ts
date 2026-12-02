/**
 * Where the strategy registry lives, and how to link to it.
 *
 * The address is a public deployment fact, so it is a `NEXT_PUBLIC_` value and
 * ships to the browser. It is read once at module load and checked with viem,
 * because a malformed address should turn the publish button off with a clear
 * reason rather than fail halfway through a transaction.
 *
 * ORVYN targets Base Mainnet (chain ID 8453). Publishing elsewhere would put a
 * strategy somewhere this app cannot link to, so the chain is a constant, not
 * a user choice.
 */
import { isAddress, type Address } from 'viem';
import { base } from 'viem/chains';

import type { ParsedStrategy } from './strategy';

export const REGISTRY_CHAIN = base;
export const REGISTRY_CHAIN_ID = base.id;

const EXPLORER_URL = REGISTRY_CHAIN.blockExplorers?.default.url ?? 'https://basescan.org';

/** A trimmed, checksum-safe address, or null. Never throws. */
export function parseRegistryAddress(value: string | undefined | null): Address | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return isAddress(trimmed) ? trimmed : null;
}

const CURRENT_BASE_MAINNET_REGISTRY = '0x5c85d471d6e76644bd6e490f595dcace3ae77d55';

/**
 * The live Base Mainnet StrategyRegistry deployment is the default so a fresh
 * clone, preview, and production site all read the same registry without extra
 * config. Set NEXT_PUBLIC_STRATEGY_REGISTRY to override it after a new deploy.
 */
export const strategyRegistryAddress = parseRegistryAddress(
  process.env.NEXT_PUBLIC_STRATEGY_REGISTRY || CURRENT_BASE_MAINNET_REGISTRY,
);

export const isRegistryConfigured = strategyRegistryAddress !== null;

export function explorerAddressUrl(address: string): string {
  return `${EXPLORER_URL}/address/${address}`;
}

export function explorerTxUrl(hash: string): string {
  return `${EXPLORER_URL}/tx/${hash}`;
}

/** One strategy as the registry returns it, already shaped for the gallery. */
export type RegistryEntry = {
  id: string;
  author: string;
  name: string;
  payload: string;
  /** ISO timestamp derived from the contract's uint64 seconds. */
  publishedAt: string;
  /** Null when the line is from a format this build does not understand. */
  parsed: ParsedStrategy | null;
};
