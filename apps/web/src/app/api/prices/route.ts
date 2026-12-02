import 'server-only';

import { CASH_TICKER, STOCKS } from '@/lib/orvyn/stocks';
import { listTokenizedStocks, tokenizedStockForTicker } from '@/server/base/tokenized-stocks';

/**
 * One place where prices come from.
 *
 * Reads live Base Mainnet Coinbase tokenized stock NAV prices first (or an
 * explicit BASE_STOCKS_API_URL override), and falls back cleanly per ticker to
 * reference values if an upstream feed is temporarily unavailable.
 */

const REFERENCE_PRICES: Record<string, number> = Object.fromEntries(
  STOCKS.map((stock) => [stock.ticker, stock.priceUsd]),
);

export async function GET() {
  const url = process.env.BASE_STOCKS_API_URL;
  if (url) {
    try {
      const response = await fetch(url, { next: { revalidate: 60 } });
      if (response.ok) {
        return Response.json(await response.json());
      }
    } catch {
      // Fall through to Base Mainnet Coinbase tokenized stock NAV prices.
    }
  }

  const prices: Record<string, number> = { ...REFERENCE_PRICES };
  try {
    const tokens = await listTokenizedStocks();
    for (const stock of STOCKS) {
      if (stock.ticker === CASH_TICKER) continue;
      const match = tokenizedStockForTicker(tokens, stock.ticker);
      if (match && match.navPrice !== null && Number.isFinite(match.navPrice) && match.navPrice > 0) {
        prices[stock.ticker] = match.navPrice;
      }
    }
  } catch {
    // Keep reference values when Coinbase metadata is temporarily unavailable.
  }

  return Response.json(prices);
}
