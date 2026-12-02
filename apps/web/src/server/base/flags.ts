import 'server-only';

/**
 * Base Mainnet feature flags.
 * Reads are enabled by default in mainnet deployments; set
 * MAINNET_READS_ENABLED=false to turn them off temporarily.
 */
export function mainnetReadsEnabled(): boolean {
  return process.env.MAINNET_READS_ENABLED?.trim().toLowerCase() !== 'false';
}

export function mainnetWritesEnabled(): boolean {
  return process.env.MAINNET_WRITES_ENABLED?.trim().toLowerCase() !== 'false';
}

export function builderProofEnabled(): boolean {
  return process.env.BUILDER_PROOF_ENABLED?.trim().toLowerCase() === 'true';
}
