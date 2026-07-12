import { Router } from 'express';
import { createOrder, getOrders, getOrder } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { customer_name, customer_email, items, coupon_code } = req.body;
    const order = await createOrder({
      customer_name,
      customer_email,
      items,
      coupon_code,
      user_id: req.user ? req.user.id : null,
    });
    res.status(201).json(order);
  } catch (err) {
    const status = /not found/i.test(err.message) ? 404 : 400;
    res.status(status).json({ error: err.message });
  }
});

router.get('/', authenticate, async (req, res, next) => {
  try {
    const userId = req.user ? req.user.id : null;
    res.json(await getOrders(userId));
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const order = await getOrder(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

export default router;
