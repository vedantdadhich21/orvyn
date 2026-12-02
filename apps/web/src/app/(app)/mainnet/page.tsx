import type {Metadata} from 'next';
import {isAddress} from 'viem';

import {MainnetReaderScreen} from '@/features/base/mainnet-reader-screen';
import {mainnetReadsEnabled} from '@/server/base/flags';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Base Mainnet reader',
  description: 'Read-only Base Mainnet balances and Coinbase tokenized stock reference data.',
};

type Props = {
  searchParams: Promise<{address?: string}>;
};

export default async function MainnetReaderPage({searchParams}: Props) {
  const {address} = await searchParams;
  const initialAddress = typeof address === 'string' && isAddress(address.trim()) ? address.trim() : '';
  return <MainnetReaderScreen enabled={mainnetReadsEnabled()} initialAddress={initialAddress} />;
}
