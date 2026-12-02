'use client';

import { usePrivy } from '@privy-io/react-auth';
import { ArrowRight, Check, Copy, ExternalLink, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useConnection, useDisconnect, useSwitchChain } from 'wagmi';

import { Chip, Display, Num, Panel, SandboxNote, SectionLabel } from '@/components/primitives';
import { ScreenField } from '@/components/screen-field';
import { Button } from '@/components/ui/button';
import { defaultChain } from '@/lib/chains';
import { explorerAddressUrl } from '@/lib/orvyn/registry';
import { isPrivyConfigured } from '@/lib/privy';
import { useSession } from '@/lib/session';

export function WalletScreen() {
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const { address, isConnected, chain } = useConnection();
  const { mutate: switchChain, isPending: switching } = useSwitchChain();

  const onBaseMainnet = !isConnected || chain?.id === defaultChain.id;
  const shortAddress = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : 'No wallet connected';

  const copyAddress = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice('Your browser blocked clipboard access. Copy the address shown above directly.');
    }
  };

  return (
    <div className="space-y-8">
      <ScreenField ramp="wallet" intensity={0.7} />

      <header>
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="positive">Base Mainnet · {defaultChain.id}</Chip>
          <Chip tone="neutral">Self-custodial</Chip>
        </div>
        <Display as="h1" className="mt-4 text-3xl">
          Wallet &amp; account
        </Display>
        <p className="mt-1.5 max-w-[54ch] text-[12.5px] leading-relaxed text-ink-tertiary">
          Self-custodial by construction. ORVYN never holds your private key and never moves your
          funds.
        </p>
      </header>

      <div className="specular relative overflow-hidden rounded-xl bg-gradient-to-br from-cobalt to-cobalt-deep p-6 shadow-[0_16px_50px_-16px_rgba(52,72,220,0.65)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Display className="text-2xl text-white">{shortAddress}</Display>
            {isPrivyConfigured ? (
              <PrivyWalletSubtitle
                fallback={isConnected ? `${chain?.name ?? defaultChain.name} · connected wallet` : 'Sign in to connect a Base Mainnet wallet'}
                chainName={chain?.name ?? defaultChain.name}
              />
            ) : (
              <p className="mt-1 text-[12px] text-white/70">
                {isConnected ? `${chain?.name ?? defaultChain.name} · connected wallet` : 'Wallet sign-in is not configured in this build'}
              </p>
            )}
          </div>
          <span className="rounded-pill border border-white/25 bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-white">
            {onBaseMainnet ? 'Base Mainnet' : (chain?.name ?? 'Wrong network')}
          </span>
        </div>

        {address ? (
          <Num className="mt-5 block break-all text-[11px] text-white/65">{address}</Num>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2.5">
          {address ? (
            <>
              <Button variant="secondary" onClick={copyAddress}>
                {copied ? (
                  <>
                    <Check className="size-3.5" aria-hidden /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden /> Copy address
                  </>
                )}
              </Button>
              <Button asChild variant="secondary">
                <Link href={`/mainnet?address=${encodeURIComponent(address)}`}>
                  Read Base balances
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <a href={explorerAddressUrl(address)} target="_blank" rel="noreferrer">
                  BaseScan
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </Button>
            </>
          ) : null}

          {isConnected && !onBaseMainnet ? (
            <Button
              variant="secondary"
              disabled={switching}
              onClick={() => switchChain({ chainId: defaultChain.id })}>
              {switching ? 'Switching…' : 'Switch to Base Mainnet'}
            </Button>
          ) : null}

          {isPrivyConfigured ? <PrivyCardAuthButton /> : null}
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-stroke-hairline bg-fill-subtle p-4">
          <p className="flex-1 text-[12.5px] leading-relaxed text-ink-secondary">{notice}</p>
          <Button variant="ghost" size="sm" onClick={() => setNotice(null)}>
            Dismiss
          </Button>
        </div>
      ) : null}

      <section>
        <SectionLabel>Network &amp; custody</SectionLabel>
        <Panel className="mt-3">
          <ul className="divide-y divide-stroke-hairline">
            <SettingRow
              title="Target network"
              meta="All onchain strategy publications and balance reads target Base Mainnet."
              trailing={<Chip tone="positive">Base · 8453</Chip>}
            />
            <SettingRow
              title="Key custody"
              meta="Embedded wallets are created and secured by Privy; keys are exportable at any time."
              trailing={<Chip tone="neutral">Self-custody</Chip>}
            />
            <SettingRow
              title="Onchain portfolio reader"
              meta="Inspect native ETH, verified Base tokens, and Coinbase tokenized stocks without signing."
              trailing={
                <Button asChild variant="ghost" size="sm">
                  <Link href={address ? `/mainnet?address=${encodeURIComponent(address)}` : '/mainnet'}>
                    Open
                  </Link>
                </Button>
              }
            />
          </ul>
        </Panel>
      </section>

      <SandboxNote>
        Base Mainnet (chain 8453). Publishing a strategy requires a small amount of Base ETH for
        gas. Reading balances at /mainnet is always free and requires no signature.
      </SandboxNote>
    </div>
  );
}

function PrivyWalletSubtitle({
  fallback,
  chainName,
}: {
  fallback: string;
  chainName: string;
}) {
  const { ready, authenticated, user } = usePrivy();
  if (!ready || !authenticated || !user) {
    return <p className="mt-1 text-[12px] text-white/70">{fallback}</p>;
  }
  const email = user.email?.address;
  return (
    <p className="mt-1 text-[12px] text-white/70">
      {email ? `${email} · ` : ''}{chainName} · embedded wallet
    </p>
  );
}

function PrivyCardAuthButton() {
  const { ready, authenticated, logout } = usePrivy();
  const { disconnect } = useDisconnect();
  const { leaveSandbox } = useSession();
  const [busy, setBusy] = useState(false);

  if (!ready) return null;

  if (authenticated) {
    return (
      <Button
        variant="secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await logout();
            disconnect();
            leaveSandbox();
          } finally {
            setBusy(false);
          }
        }}>
        <LogOut className="size-3.5" aria-hidden />
        {busy ? 'Signing out…' : 'Sign out'}
      </Button>
    );
  }

  return (
    <Button asChild variant="secondary">
      <Link href="/sign-in">Sign in with Privy</Link>
    </Button>
  );
}

function SettingRow({
  title,
  meta,
  trailing,
}: {
  title: string;
  meta: string;
  trailing: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold">{title}</span>
        <span className="mt-0.5 block text-[11.5px] text-ink-tertiary">{meta}</span>
      </span>
      <span className="shrink-0">{trailing}</span>
    </li>
  );
}
