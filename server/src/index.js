import express from 'express';
import cors from 'cors';
import { seedIfEmpty } from './db.js';
import { authenticate } from './middleware/auth.js';
import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import authRouter from './routes/auth.js';
import couponsRouter from './routes/coupons.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(authenticate);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/coupons', couponsRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const isVercel = !!process.env.VERCEL;

if (!isVercel) {
  app.listen(PORT, async () => {
    const seeded = await seedIfEmpty();
    if (seeded) console.log(`Seeded ${seeded} products.`);
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
