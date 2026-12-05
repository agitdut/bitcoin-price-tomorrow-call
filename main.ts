// SPDX-License-Identifier: MIT
// Bitcoin Price Tomorrow: One Number, One Reason
// make.fun competition: u-jackxyz72-bitcoin-price-tomorrow-one-number-one-b65aaf2f
//
// Writes one forecast of at most 280 characters to /output/entry.txt:
// a single exact BTC/USD price for the Binance BTC/USDT daily close at
// 00:00 UTC on 7 December 2026 (the day after the entry deadline), plus
// one sentence of reasoning.
//
// The program is fully deterministic and self-contained: it ships the
// market snapshot it reasons from (CoinGecko, 5 Dec 2026 ~23:15 WIB) and
// derives the call from that snapshot with a fixed rule. It reads no
// network, no secret, and no file outside this repository at run time.
//
// Derivation rule (documented, no discretion at run time):
//   After a one-day flush of more than 15%, the first level buyers
//   reclaim is the 38.2% Fibonacci retracement of that day's range,
//   measured up from the day's low. The call is that level, rounded
//   to the nearest dollar.
//
// Usage:
//   node main.ts [output-path]        (default: /output/entry.txt)

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// ---------------------------------------------------------------------------
// Market snapshot (CoinGecko BTC/USD, 5 Dec 2026 ~23:15 WIB / 16:15 UTC)
// ---------------------------------------------------------------------------
const SNAPSHOT = {
  asOf: "2026-12-05T16:15:00Z",
  priceUsd: 42069,
  dayLowUsd: 41034,
  dayHighUsd: 50727,
  change24hPct: -18.0,
  change7dPct: -28.7,
  change30dPct: -46.0,
  volume24hUsd: 114_060_401_927,
} as const;

// Fibonacci retracement of the day's flush range, measured from the low.
const FIB_LEVEL = 0.382;

const PREDICTION_USD = Math.round(
  SNAPSHOT.dayLowUsd +
    FIB_LEVEL * (SNAPSHOT.dayHighUsd - SNAPSHOT.dayLowUsd),
); // 44,737

const TARGET = "the Binance daily close, 00:00 UTC on 7 Dec 2026";

function formatUsd(value: number): string {
  return value.toLocaleString("en-US");
}

function buildEntry(): string {
  const volumeB = Math.round(SNAPSHOT.volume24hUsd / 1_000_000_000);
  return (
    `BTC $${formatUsd(PREDICTION_USD)} at ${TARGET}. ` +
    `After an ${Math.abs(SNAPSHOT.change24hPct)}% flush to the day's low ` +
    `on $${volumeB}B volume, the 38.2% Fibonacci retracement of the day's ` +
    `range is the first level buyers reclaim as sellers exhaust.`
  );
}

function main(): void {
  const entry = buildEntry();
  if (entry.length < 1 || entry.length > 280) {
    throw new Error(
      `entry must be 1-280 characters, got ${entry.length}: ${entry}`,
    );
  }
  // The call must sit inside the day's observed range, and the text must
  // carry exactly one comma-formatted price figure: the prediction
  // itself. Any other price would read as a second call, so the reasoning
  // names levels by percentage and by the day's range, never by another
  // price. ("$114B" is a volume figure, not a price: it has no thousands
  // comma, so the price counter below does not count it.)
  if (
    PREDICTION_USD <= SNAPSHOT.dayLowUsd ||
    PREDICTION_USD >= SNAPSHOT.dayHighUsd
  ) {
    throw new Error(
      `prediction $${PREDICTION_USD} outside day range ` +
        `$${SNAPSHOT.dayLowUsd}-$${SNAPSHOT.dayHighUsd}`,
    );
  }
  const priceFigures = entry.match(/\$\d{1,3}(,\d{3})+/g) ?? [];
  if (priceFigures.length !== 1) {
    throw new Error(
      `entry must carry exactly one price figure, got ${priceFigures.length}: ${entry}`,
    );
  }
  const outPath = process.argv[2] ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, entry + "\n", "utf8");
}

main();
