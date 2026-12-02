import {notFound} from 'next/navigation';

import {testnetFeaturesEnabled} from '@/lib/product-mode';

/**
 * The launch market is a Base Sepolia surface. Mainnet builds do not expose it.
 */
export default function LaunchLayout({children}: {children: React.ReactNode}) {
  if (!testnetFeaturesEnabled()) notFound();
  return children;
}
