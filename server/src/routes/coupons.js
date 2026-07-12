import { Router } from 'express';
import { validateCoupon } from '../db.js';

const router = Router();

router.post('/validate', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'Coupon code required' });
    res.json(await validateCoupon(code));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
