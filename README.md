# ANUBIS

**Personal Investment Intelligence & Capital Protection System**

ANUBIS is an early-stage **educational decision-support prototype** for researching Indian-listed equities, understanding downside risk, practising paper trades, and recording investment reasoning.

> **Important:** Version 2 is a completely offline demonstration. Although it uses familiar NSE company symbols, **all prices, changes and chart shapes are invented**. It does not access NSE/BSE data, forecast stock prices, generate real buy/sell recommendations, or connect to a broker. It cannot place real orders.

## Current modules (V2)

- **Overview:** portfolio summary and safeguards.
- **Market Radar:** sample-company search, sector filters and saved watchlist.
- **Stock Intelligence:** clear evidence status and counter-analysis prompts.
- **Scenario Lab:** user-defined upside/downside outcomes **without invented probabilities**.
- **Capital Guardian:** fee-aware position sizing, planned risk and price-gap stress scenarios.
- **Paper Portfolio:** paper buys/sells, holdings, cost basis, realised/unrealised P/L and a transaction ledger.
- **Income Planner:** annual return illustrations and monthly-goal capital estimates.
- **Decision Journal:** research theses, opposing evidence, delete notes and JSON export.
- **Model Audit:** a checklist of prerequisites before real predictions could be responsibly considered.

## Running the prototype

Download or clone the repository, then open `index.html` in a browser. No build tools, package manager or API keys are required. The page references `styles.css` and `app.js` in the same folder.

### Browser storage and privacy

The sample watchlist, paper trades and journal notes are held in `localStorage` on your own browser, and persist across reloads under the same origin. They are **not encrypted** and should not be used for confidential investment records, account identifiers, passwords, or broker tokens. Use the **Export demo data** button to save a local JSON backup and **Reset** to clear demo records. Clearing browsing data may delete them permanently.

The application does not send data to a backend and has no live brokerage access. GitHub Pages is static hosting, not a secure backend for private financial data.

## Repository workflow

- `main` — stable version.
- `development` — work-in-progress improvements, reviewed before promotion.

The V2 prototype was built on `development` to avoid disrupting the stable homepage.

## Next engineering milestones

1. Add automated browser tests and improve accessibility/mobile QA.
2. Choose a legally permitted market-data provider and implement timestamp/stale-data checks.
3. Add genuine company filings and historical corporate-action-adjusted price data.
4. Implement reproducible backtesting with transaction costs and leakage prevention.
5. Validate and audit any future probability forecasts; keep unsupported buy/sell signals disabled.
6. Design a secure backend before handling personal financial data or broker connectivity.

**No investment return or second income is guaranteed.**