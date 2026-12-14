// Mock API for Marketly.
// It behaves as documented in API.md. Candidates don't need to change anything in this folder.

import express from 'express';
import http from 'node:http';

const PORT = 3000;
// The app's dev server port (4200 Angular, 5173 Vite), passed by `npm run api`.
// The API waits for it, so StackBlitz's preview opens the app and not the API.
const WEB_PORT = Number(process.argv[2]) || 0;
const ACCESS_TOKEN = 'mk_demo_alice_7f3a9c'; // the token the app received at login

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const PRODUCTS = [
  { id: 'p-101', title: 'Lumo LED Desk Lamp', brand: 'Lumo', category: 'home', price: 39, rating: 4.5, reviewCount: 1204, emoji: '💡', tint: '#fdf3d8' },
  { id: 'p-102', title: 'Arc Floor Lamp, Brass', brand: 'Halden', category: 'home', price: 129, rating: 4.2, reviewCount: 318, emoji: '🛋️', tint: '#f6ece2' },
  { id: 'p-103', title: 'Nova X2 Smartphone', brand: 'Kestrel', category: 'electronics', price: 649, rating: 4.6, reviewCount: 2381, emoji: '📱', tint: '#e7eefc' },
  { id: 'p-104', title: 'Pulse Buds Pro Earbuds', brand: 'Sonora', category: 'electronics', price: 129, rating: 4.3, reviewCount: 912, emoji: '🎧', tint: '#f1ecfb' },
  { id: 'p-105', title: 'Volt 20K Power Bank', brand: 'Amperly', category: 'electronics', price: 49, rating: 4.7, reviewCount: 5120, emoji: '🔋', tint: '#e6f6ee' },
  { id: 'p-106', title: 'Aero 14 Laptop', brand: 'Kestrel', category: 'electronics', price: 1199, rating: 4.4, reviewCount: 640, emoji: '💻', tint: '#e8edf3' },
  { id: 'p-107', title: 'Trail Runner 3 Shoes', brand: 'Stride', category: 'shoes', price: 119, rating: 4.4, reviewCount: 1530, emoji: '👟', tint: '#fde9e4' },
  { id: 'p-108', title: 'Glass Water Bottle, 750 ml', brand: 'Clearly', category: 'home', price: 24, rating: 4.1, reviewCount: 287, emoji: '🍶', tint: '#e4f4f7' },
  { id: 'p-109', title: 'Classic Wool Blanket', brand: 'Halden', category: 'home', price: 89, rating: 4.8, reviewCount: 455, emoji: '🧶', tint: '#f4ece6' },
  { id: 'p-110', title: 'Pour-Over Coffee Set', brand: 'Brewly', category: 'kitchen', price: 45, rating: 4.6, reviewCount: 873, emoji: '☕', tint: '#f1e9e1' },
  { id: 'p-111', title: 'Cast Iron Skillet, 26 cm', brand: 'Forge & Co', category: 'kitchen', price: 59, rating: 4.9, reviewCount: 3302, emoji: '🍳', tint: '#ececec' },
  { id: 'p-112', title: 'Yoga Mat, Non-Slip', brand: 'Stride', category: 'sports', price: 35, rating: 4.3, reviewCount: 699, emoji: '🧘', tint: '#e9f3e3' },
];

const REVIEWS = {
  'p-101': [
    { author: 'Maya R.', stars: 5, text: 'Bright, warm light and the dimmer is smooth.' },
    { author: 'Tom B.', stars: 4, text: 'Great lamp. The base is a little light.' },
  ],
  'p-103': [
    { author: 'Noa K.', stars: 5, text: 'Battery easily lasts two days.' },
    { author: 'Eli S.', stars: 4, text: 'Camera is great in daylight, average at night.' },
    { author: 'Dana L.', stars: 5, text: 'Fast and the screen is gorgeous.' },
  ],
  'p-104': [{ author: 'Avi G.', stars: 4, text: 'Noise cancelling works well on the train.' }],
  'p-105': [
    { author: 'Ron M.', stars: 5, text: 'Charges my laptop too.' },
    { author: 'Lior P.', stars: 5, text: 'Heavy but worth it.' },
  ],
  'p-107': [{ author: 'Shira T.', stars: 4, text: 'Comfortable from the first run.' }],
  'p-110': [{ author: 'Gal A.', stars: 5, text: 'Makes a lovely cup.' }],
  'p-111': [
    { author: 'Yael D.', stars: 5, text: 'Will outlive me.' },
    { author: 'Omer H.', stars: 5, text: 'Perfect sear every time.' },
  ],
};

// ---------------------------------------------------------------------------
// In-memory state
// ---------------------------------------------------------------------------
let state = freshState();

function freshState() {
  return { cart: [], address: null, subscribers: [] };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Search takes longer for short queries (more rows to scan and rank).
function searchDelayMs(query) {
  const len = query.trim().length;
  if (len === 0) return 300;
  return Math.max(300, 3000 - 600 * len); // 1 char: 2.4 s, 2: 1.8 s, 3: 1.2 s, 4: 0.6 s, 5+: 0.3 s
}

function cartView() {
  const items = state.cart.map((line) => {
    const p = PRODUCTS.find((x) => x.id === line.productId);
    return { productId: line.productId, title: p?.title ?? line.productId, price: p?.price ?? 0, qty: line.qty };
  });
  return { items, count: items.reduce((n, i) => n + i.qty, 0) };
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const app = express();
app.use(express.json()); // parses bodies sent as Content-Type: application/json

// --- interviewer tools (no auth) ----------------------------------------------
app.get('/api/dev/state', (req, res) => {
  res.json({ cart: cartView(), address: state.address, subscribers: state.subscribers });
});
app.post('/api/dev/reset', (req, res) => {
  state = freshState();
  res.json({ ok: true });
});

// --- auth: every other /api route needs the access token ---------------------------
const api = express.Router();
api.use(async (req, res, next) => {
  await sleep(150);
  if (req.headers.authorization !== `Bearer ${ACCESS_TOKEN}`) {
    return res.status(401).json({ error: 'Missing or invalid access token' });
  }
  next();
});

api.get('/products', async (req, res) => {
  const query = String(req.query.q ?? '');
  await sleep(searchDelayMs(query));
  const q = query.trim().toLowerCase();
  const products = q
    ? PRODUCTS.filter((p) => [p.title, p.brand, p.category].some((f) => f.toLowerCase().includes(q)))
    : PRODUCTS;
  res.json({ query, products });
});

api.get('/products/:id/reviews', (req, res) => {
  if (!PRODUCTS.some((p) => p.id === req.params.id)) return res.status(404).json({ error: 'Unknown product' });
  res.json({ productId: req.params.id, reviews: REVIEWS[req.params.id] ?? [] });
});

api.get('/cart', (req, res) => res.json(cartView()));

api.post('/cart/items', async (req, res) => {
  await sleep(250);
  const productId = req.body?.productId;
  if (!PRODUCTS.some((p) => p.id === productId)) return res.status(400).json({ error: 'productId is required' });
  const line = state.cart.find((l) => l.productId === productId);
  if (line) line.qty += 1;
  else state.cart.push({ productId, qty: 1 });
  res.status(201).json(cartView());
});

api.get('/address', (req, res) => res.json({ address: state.address }));

api.put('/address', (req, res) => {
  const { street, city, zip } = req.body ?? {};
  if (![street, city, zip].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ error: 'street, city and zip are required' });
  }
  state.address = { street: street.trim(), city: city.trim(), zip: zip.trim() };
  res.json({ address: state.address });
});

api.post('/newsletter', async (req, res) => {
  await sleep(400);
  const email = req.body?.email;
  if (typeof email !== 'string' || !email.includes('@')) return res.status(400).json({ error: 'A valid email is required' });
  if (!state.subscribers.includes(email)) state.subscribers.push(email);
  res.status(201).json({ ok: true, email });
});

app.use('/api', api);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Someone opened the API's port in the browser: point them to the app.
app.get('/', (req, res) => {
  res.type('html').send(
    `<p style="font: 16px system-ui; margin: 40px">This is the Marketly mock API (port ${PORT}). ` +
      `The app runs on port ${WEB_PORT || 'of the dev server'}: choose that port in the preview's port menu.</p>`,
  );
});

startWhenAppIsUp();

async function startWhenAppIsUp() {
  if (WEB_PORT) {
    const deadline = Date.now() + 180_000;
    while (Date.now() < deadline && !(await isListening(WEB_PORT))) await sleep(500);
  }
  app.listen(PORT, () => console.log(`Mock API listening on http://localhost:${PORT}`));
}

function isListening(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: 'localhost', port, path: '/', timeout: 1000 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(false));
  });
}
