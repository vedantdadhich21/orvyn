import {redirect} from 'next/navigation';

import {testnetFeaturesEnabled} from '@/lib/product-mode';

/**
 * The launch market is a Base Sepolia surface. Mainnet builds send old launch
 * links back to the homepage instead of exposing a 404 to shared posts.
 */
export default function LaunchLayout({children}: {children: React.ReactNode}) {
  if (!testnetFeaturesEnabled()) redirect('/');
  return children;
}
