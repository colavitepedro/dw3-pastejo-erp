require('dotenv').config({ path: require('node:path').resolve(__dirname, '../.env') });
const express = require('express');
const helmet = require('helmet');
const path = require('node:path');

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], connectSrc: ["'self'", ...(process.env.API_URL_PUBLIC ? [process.env.API_URL_PUBLIC] : ['http://localhost:40000'])], imgSrc: ["'self'", 'data:'] } } }));
app.get('/config.js', (req, res) => {
  res.type('application/javascript').set('Cache-Control', 'no-store');
  res.send(`window.APP_CONFIG = ${JSON.stringify({ apiBaseUrl: process.env.API_URL_PUBLIC || 'http://localhost:40000' })};`);
});
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));

const port = Number(process.env.WEB_PORT || 40100);
if (require.main === module) app.listen(port, '0.0.0.0', () => console.log(`Interface disponível na porta ${port}.`));
module.exports = app;
