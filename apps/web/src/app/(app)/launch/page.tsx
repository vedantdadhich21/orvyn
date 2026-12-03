import {redirect} from 'next/navigation';

/**
 * The launch market lives on the testnet site. Mainnet keeps old /launch links
 * working by sending visitors to the product home.
 */
export default function LaunchRedirectPage() {
  redirect('/');
}
