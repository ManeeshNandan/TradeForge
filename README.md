# TradeForge
Open-source trading intelligence platform featuring real-time market data, advanced charting, paper trading, strategy backtesting and risk analytics.

# TradeForge

**Research. Analyse. Simulate.**

Dependency-free browser trading research and paper trading workstation.

## Features

Synthetic demo candles; optional Binance public crypto REST and WebSocket feeds; BTC, ETH, SOL and BNB against USDT; five intervals; candlesticks, EMA 20, Bollinger bands, RSI 14 and MACD; virtual 10,000 USDT account; long-only simulated orders; local positions and history; CSV import; responsive light/dark UI.

## Run

Enable GitHub Pages from main, /(root), or run `python3 -m http.server 8080` locally and open http://localhost:8080.

Expected Pages URL: https://maneeshnandan.github.io/TradeForge/

## CSV

Header: `timestamp,open,high,low,close,volume`. Use unique increasing Unix timestamps in milliseconds. Imported charts are read-only.

## Limitations

No real orders. Demo data is synthetic. Optional live feed depends on provider terms and regional access. No API keys. Paper balances are local and inactive positions use last observed marks. Fees, spread and slippage are not modeled. Browser and live-feed qualification pending. Watchlists, chart zoom, automated reconnect, backtesting and Indian market adapters are future work. Intended license GPL-3.0-or-later; full license documentation pending.
