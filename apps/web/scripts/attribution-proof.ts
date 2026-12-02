/**
 * Send one Base Sepolia attribution proof transaction.
 *
 * Dry run by default:
 *
 *   BUILDER_CODE=bc_... bun run attribution:proof
 *
 * Send only after explicit approval:
 *
 *   BUILDER_CODE=bc_... bun run attribution:proof -- --send
 *
 * The key is read from PROOF_PRIVATE_KEY, ~/.orvyn-proof-key, or the existing
 * testnet deployer key. It is never printed.
 */
import {existsSync, readFileSync} from 'node:fs';

import {
  createPublicClient,
  createWalletClient,
  formatEther,
  formatGwei,
  http,
  isHex,
} from 'viem';
import {privateKeyToAccount} from 'viem/accounts';
import {baseSepolia} from 'viem/chains';

import {parseBuilderCode} from '../src/lib/base/attribution';
import {ATTRIBUTION_MARKER, buildProofData, verifyProofData} from '../src/lib/base/proof';

const RPC_URL = process.env.BASE_SEPOLIA_RPC_URL ?? 'https://sepolia.base.org';
const EXPLORER = baseSepolia.blockExplorers.default.url;
const SEND = process.argv.includes('--send');

function fail(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

function readKey(): {key: `0x${string}`; source: string} {
  const env = process.env.PROOF_PRIVATE_KEY?.trim();
  if (env) {
    const key = env.startsWith('0x') ? env : `0x${env}`;
    if (!isHex(key, {strict: true}) || key.length !== 66) fail('PROOF_PRIVATE_KEY is malformed.');
    return {key: key as `0x${string}`, source: 'PROOF_PRIVATE_KEY'};
  }

  for (const source of ['~/.orvyn-proof-key', '~/.orvyn-deployer-key']) {
    const path = `${process.env.HOME}/${source.slice(2)}`;
    if (!existsSync(path)) continue;
    const raw = readFileSync(path, 'utf8').trim();
    const key = raw.startsWith('0x') ? raw : `0x${raw}`;
    if (!isHex(key, {strict: true}) || key.length !== 66) fail(`${source} is malformed.`);
    return {key: key as `0x${string}`, source};
  }

  fail('No proof key. Set PROOF_PRIVATE_KEY or create ~/.orvyn-proof-key.');
}

async function main() {
  const builderCode = parseBuilderCode(process.env.BUILDER_CODE ?? process.env.NEXT_PUBLIC_BUILDER_CODE);
  if (!builderCode) fail('BUILDER_CODE is missing or invalid.');

  const {key, source} = readKey();
  const account = privateKeyToAccount(key);
  const publicClient = createPublicClient({chain: baseSepolia, transport: http(RPC_URL)});
  const wallet = createWalletClient({account, chain: baseSepolia, transport: http(RPC_URL)});

  const commit = process.env.GIT_COMMIT ?? 'local';
  const proof = `ORVYN_APP_PROOF_V1|${commit}|${new Date().toISOString()}`;
  const data = buildProofData(proof, builderCode);
  const verified = verifyProofData(data);
  if (!verified.marker) fail('The encoded suffix marker is missing.');
  if (!verified.codes.includes(builderCode)) fail('The encoded Builder Code is missing.');

  const balance = await publicClient.getBalance({address: account.address});
  const gasPrice = await publicClient.getGasPrice();
  const gas = await publicClient.estimateGas({
    account,
    to: account.address,
    value: BigInt(0),
    data,
  });
  const estimatedCost = gas * gasPrice;

  console.log(`Network     ${baseSepolia.name} (${baseSepolia.id})`);
  console.log(`Sender      ${account.address}`);
  console.log(`Key source  ${source}`);
  console.log(`Balance     ${formatEther(balance)} ETH`);
  console.log(`Builder     ${builderCode}`);
  console.log(`Proof       ${proof}`);
  console.log(`Data bytes  ${(data.length - 2) / 2}`);
  console.log(`Gas         ${gas.toString()}`);
  console.log(`Gas price   ${formatGwei(gasPrice)} gwei`);
  console.log(`Max cost    ${formatEther(estimatedCost)} ETH`);
  console.log(`Marker      ${ATTRIBUTION_MARKER}`);
  console.log(`Decoded     ${verified.codes.join(', ')}`);

  if (!SEND) {
    console.log('\nDry run only. Re-run with --send after explicit approval.');
    return;
  }

  if (balance < estimatedCost) fail('The sender does not have enough Base Sepolia ETH.');

  const hash = await wallet.sendTransaction({
    account,
    chain: baseSepolia,
    to: account.address,
    value: BigInt(0),
    data,
  });
  const receipt = await publicClient.waitForTransactionReceipt({hash});

  const evidence = {
    network: baseSepolia.name,
    chainId: baseSepolia.id,
    sender: account.address,
    builderCode,
    proof,
    transactionHash: hash,
    receiptStatus: receipt.status,
    blockNumber: receipt.blockNumber.toString(),
    gasUsed: receipt.gasUsed.toString(),
    data,
    last32Characters: data.slice(-32),
    marker: verified.marker,
    decodedCodes: verified.codes,
    explorer: `${EXPLORER}/tx/${hash}`,
  };

  console.log('\nPROOF EVIDENCE');
  console.log(JSON.stringify(evidence, null, 2));

  if (receipt.status !== 'success') fail('The proof transaction reverted.');
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : 'The proof transaction failed.');
});
