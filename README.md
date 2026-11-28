# Portfolio Intelligence

A single-page market research dashboard backed by [Finnhub](https://finnhub.io). The browser never sees the API key. An Express server calls Finnhub on its behalf, caches responses for 30 seconds, and can put the whole site behind HTTP Basic Auth.

## Stack

- `index.html`: the dashboard (plain HTML/CSS/JS)
- `server.js`: Express server with Basic Auth, the Finnhub proxy, and a 30s in-memory cache

## Run it

```bash
npm install
FINNHUB_KEY=your_key PORTFOLIO_PASS=choose_one npm start
# open http://localhost:3000  (user: dante, or set PORTFOLIO_USER)
```

| Variable | Purpose |
|---|---|
| `FINNHUB_KEY` | Finnhub API key (required for data) |
| `PORTFOLIO_PASS` | turns on Basic Auth; leave unset for open access locally |
| `PORTFOLIO_USER` | Basic Auth username (default `dante`) |
| `PORT` | port to listen on (default 3000) |

Keys live in environment variables only. Nothing secret is committed.
