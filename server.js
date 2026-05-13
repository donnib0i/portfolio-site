const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

const USERNAME = process.env.PORTFOLIO_USER || 'dante';
const PASSWORD = process.env.PORTFOLIO_PASS;

app.use((req, res, next) => {
  if (!PASSWORD) return next(); // skip auth if no password set (local dev)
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

app.use(express.static(path.join(__dirname)));

app.get('*', (_, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => console.log('Portfolio running on port ' + PORT));
