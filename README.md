# TradeForge

**Research. Analyse. Simulate.**

Browser-based open-source trading workstation — v1.0.0 RC3 — release candidate.

[Open dashboard](https://maneeshnandan.github.io/TradeForge/) (requires Pages deployment).

## Features
- Synthetic demo and optional Binance public REST/WebSocket data.
- Ten crypto/USDT pairs, market search and persistent favorites.
- Five intervals, adjustable visible candle count, crosshair, OHLCV inspection and volume.
- EMA 20, Bollinger bands, RSI 14 and MACD.
- Bounded exponential reconnect, request timeout and stale-feed detection.
- Separate 10,000 USDT demo and live-data paper accounts; market, limit and stop orders, cancellation, position protection, fees, realized/unrealized P/L, allocation, equity history and CSV export.
- Historical CSV charts, mobile layout and light/dark themes.

- Ten-market scanner with 24h price-change snapshots, RSI 14, EMA 9/21 crossovers, relative volume and 20-candle breakouts.
- Heatmap, gainers/losers sorting, filters and local one-shot price alerts.
- Optional 60-second refresh while the tab is visible; hourly indicators use closed candles.

- No-code entry and exit conditions (AND/OR), indicator and numeric comparisons, crossovers, three presets, local strategy library, JSON import/export and closed-candle match previews.

- Historical long-only backtesting of current closed chart candles with next-open signal fills, configurable fees/slippage/allocation, stop-loss/take-profit, equity and drawdown, buy-and-hold benchmark, performance metrics and JSON export.

- Fee-aware long-only risk sizing, reward/risk estimates, daily realized loss threshold monitoring, protected/unprotected exposure, UTC performance calendar and sell-fill streak analytics.
- Separate local demo/live trading journals with mood, tags, reflections, fill references, search and JSON risk report export.

- European Black-Scholes pricing, five Greeks, implied volatility solver, multi-leg expiry payoff analysis, seven strategy presets and fixed-assumption scenario valuation.

- Historical candle replay with speed controls, isolated virtual account, next-open queued orders, template signal preview, rule-based indicator interpretation and session JSON export.

## Release candidate

RC2 pins CI runners to Ubuntu 24.04 to address the RC1 Playwright installation failure on Ubuntu 26.04. RC1 unit checks passed; browser execution was blocked by runner compatibility.

Sticky workspace navigation, keyboard skip link, restrictive CSP, stricter CSV and exchange candle validation, confirmed closed-candle eligibility and 5,000-candle CSV history. The release candidate is not a stable release until qualification is complete.

## Run
Enable Pages from main /(root), or run `python3 -m http.server 8080` locally.

CSV header: `timestamp,open,high,low,close,volume`. Use increasing unique Unix milliseconds. CSV is chart-only.

## Limitations
No real orders. Demo data is synthetic. Live access depends on provider terms, region and browser networking. Watchlist shortcuts select markets; scanner quotes are REST snapshots, not simultaneous WebSocket streams. Chart zoom changes visible candle count. Inactive positions use last observed marks. Paper fills include configurable fees but no spread or slippage. Pending orders do not reserve funds and may be rejected at trigger time. Only observed quotes for the selected market are processed while the page is open. Old v0.5 accounts are retained under their original browser storage key but not migrated to the new account schema. Alerts are in-app only, evaluated on snapshots while the page is open; no background notifications. Partial market responses are explicitly counted. Synthetic scanner snapshots are separate from demo chart data. Desktop/mobile Chromium smoke tests are configured in CI; exact-release results and live-feed qualification remain pending. Strategy previews count condition matches; backtests simulate trades separately. Backtests use the available chart history, one long position, conservative stop-first intrabar assumptions, final liquidation and close-based drawdown. Sharpe assumes regular 365-day market intervals and zero risk-free rate. No liquidity or partial fills are modeled. Synthetic data is not evidence of profitability. Risk thresholds are informational only and do not block orders. Daily P/L and streaks use sell fills rather than round-trip trades; exposure uses last observed marks and protective exits are not guaranteed. Options inputs and premiums are theoretical or user-provided, not live options quotes. Common expiry, no dividends, margin, assignment, liquidity or exercise costs modeled. Replay is session-only unless exported; the main chart remains visible, so this is not a blind test. Analytics are deterministic rules, not an AI model or predictions. See Licensing below.

## Roadmap
Exact-commit CI qualification, live-feed verification, licensing review and future private broker adapters.

## Licensing

The repository already contains an MIT LICENSE, which is preserved. Modules marked SPDX-License-Identifier: GPL-3.0-or-later carry that notice and the full GPL text is provided in LICENSE-GPL-3.0.txt. The combined distribution must respect applicable GPL obligations. Repository-wide licensing intent should be confirmed by the maintainer before stable publication.

## Validation

RC2 code commit 5ba6bc6246cb9233e754db622b9fd5295ecbd67e passed both unit and Chromium browser jobs. RC3 requires its own CI qualification. Live public deployment has not been independently verified.
