/**
 * Product surface switch. Mainnet builds hide the Base Sepolia launch market.
 * The testnet branch keeps its existing code and does not need this flag.
 */
export function testnetFeaturesEnabled(): boolean {
  return process.env.NEXT_PUBLIC_TESTNET_FEATURES_ENABLED?.trim().toLowerCase() === 'true';
}
