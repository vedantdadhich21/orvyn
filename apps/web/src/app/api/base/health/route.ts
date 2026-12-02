import 'server-only';

import {NextResponse} from 'next/server';

import {mainnetReadsEnabled} from '@/server/base/flags';
import {mainnetRpcHealth} from '@/server/base/rpc';

export const dynamic = 'force-dynamic';

const diagnostics = () => ({
  readsFlag: process.env.MAINNET_READS_ENABLED ?? null,
  vercelEnvironment: process.env.VERCEL_ENV ?? null,
  commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
});

export async function GET() {
  if (!mainnetReadsEnabled()) {
    return NextResponse.json(
      {ok: false, error: 'Mainnet reads are disabled.', ...diagnostics()},
      {status: 503},
    );
  }
  const health = await mainnetRpcHealth();
  return NextResponse.json({...health, ...diagnostics()}, {status: health.ok ? 200 : 503});
}
