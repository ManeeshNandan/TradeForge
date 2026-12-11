# TradeForge

**Research. Analyse. Simulate.**

Browser-based open-source trading workstation — v0.2 development preview.

[Open dashboard](https://maneeshnandan.github.io/TradeForge/) (requires Pages deployment).

## Features
- Synthetic demo and optional Binance public REST/WebSocket data.
- Ten crypto/USDT pairs, market search and persistent favorites.
- Five intervals, adjustable visible candle count, crosshair, OHLCV inspection and volume.
- EMA 20, Bollinger bands, RSI 14 and MACD.
- Bounded exponential reconnect, request timeout and stale-feed detection.
- Virtual 10,000 USDT long-only paper account, local positions and history.
- Historical CSV charts, mobile layout and light/dark themes.

## Run
Enable Pages from main /(root), or run `python3 -m http.server 8080` locally.

CSV header: `timestamp,open,high,low,close,volume`. Use increasing unique Unix milliseconds. CSV is chart-only.

## Limitations
No real orders. Demo data is synthetic. Live access depends on provider terms, region and browser networking. Watchlist shortcuts select markets; simultaneous live quotes are not implemented. Chart zoom changes visible candle count. Inactive positions use last observed marks. No fees, spread or slippage. Browser and live-feed execution tests pending. Full GPL-3.0-or-later license documentation pending.

## Roadmap
Market screener, heatmap, backtesting, realistic paper execution, risk analytics and private broker adapters.
