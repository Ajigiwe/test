import { Router } from 'express';
import { getProducts, getProduct, getCategories, getReviews, addReview } from '../db.js';
import { authenticate, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { search, category, sort, min, max, page, limit } = req.query;
    res.json(
      await getProducts({
        search,
        category,
        sort,
        min: min != null ? Number(min) : undefined,
        max: max != null ? Number(max) : undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      })
    );
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req, res, next) => {
  try {
    res.json(await getCategories());
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.get('/:id/reviews', async (req, res, next) => {
  try {
    res.json(await getReviews(req.params.id));
  } catch (err) {
    next(err);
  }
});

router.post('/:id/reviews', authenticate, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    if (!rating) return res.status(400).json({ error: 'Rating is required' });
    const review = await addReview(req.params.id, {
      user_id: req.user ? req.user.id : null,
      user_name: req.user ? req.user.email : req.body.user_name,
      rating,
      comment,
    });
    res.status(201).json(review);
  } catch (err) {
    const status = /not found/i.test(err.message) ? 404 : 400;
    res.status(status).json({ error: err.message });
  }
});

export default router;
