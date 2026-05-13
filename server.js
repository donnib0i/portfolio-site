const express = require('express');
const path    = require('path');
const app     = express();
const PORT    = process.env.PORT || 3000;

const USERNAME    = process.env.PORTFOLIO_USER || 'dante';
const PASSWORD    = process.env.PORTFOLIO_PASS;
const FINNHUB_KEY = process.env.FINNHUB_KEY;
const FH_BASE     = 'https://finnhub.io/api/v1';

// ── Basic Auth ────────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  if (!PASSWORD) return next();
  const auth = req.headers['authorization'];
  if (auth) {
    const [type, creds] = auth.split(' ');
    if (type === 'Basic') {
      const [user, pass] = Buffer.from(creds, 'base64').toString().split(':');
      if (user === USERNAME && pass === PASSWORD) return next();
    }
  }
  res.set('WWW-Authenticate', 'Basic realm="Portfolio"');
  res.status(401).send('Unauthorized');
});

// ── Server-side cache (30s TTL) ───────────────────────────────────────────────
const cache = new Map();
async function fh(path, params = {}) {
  if (!FINNHUB_KEY) throw new Error('FINNHUB_KEY not set');
  const qs  = new URLSearchParams({ ...params, token: FINNHUB_KEY }).toString();
  const url = `${FH_BASE}${path}?${qs}`;
  const key = url;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.ts < 30_000) return hit.data;
  const res  = await fetch(url);
  if (!res.ok) throw new Error(`Finnhub ${res.status}`);
  const data = await res.json();
  cache.set(key, { ts: Date.now(), data });
  return data;
}

// ── API Routes ────────────────────────────────────────────────────────────────
app.get('/api/quote', async (req, res) => {
  try {
    res.json(await fh('/quote', { symbol: req.query.symbol }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/metric', async (req, res) => {
  try {
    res.json(await fh('/stock/metric', { symbol: req.query.symbol, metric: 'all' }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/earnings', async (req, res) => {
  try {
    res.json(await fh('/calendar/earnings', {
      symbol: req.query.symbol,
      from:   req.query.from,
      to:     req.query.to,
    }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/econ', async (req, res) => {
  try {
    res.json(await fh('/calendar/economic'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/news', async (req, res) => {
  try {
    res.json(await fh('/company-news', {
      symbol: req.query.symbol,
      from:   req.query.from,
      to:     req.query.to,
    }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Static ────────────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname)));
app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => console.log(`Portfolio running on port ${PORT}`));
