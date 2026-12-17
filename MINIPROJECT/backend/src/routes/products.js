import { Router } from 'express';
import { requireDatabase } from '../config/db.js';
import { getProductBySlug, queryProducts } from '../storage/dataStore.js';

const router = Router();
router.use(requireDatabase);

router.get('/', async (req, res, next) => {
  try {
    const { category, concern, priceRange, search, sort } = req.query;
    const products = await queryProducts({ category, concern, priceRange, search, sort });
    return res.json({ products, count: products.length });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const product = await getProductBySlug(req.params.slug);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ product });
  } catch (err) {
    return next(err);
  }
});

export default router;
