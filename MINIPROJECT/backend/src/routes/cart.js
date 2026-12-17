import { Router } from 'express';
import { requireDatabase } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { CartModel, ProductModel } from '../models/index.js';

const router = Router();
router.use(requireDatabase, requireAuth);

export async function buildHydratedCart(userId) {
  const cartDoc = await CartModel.findOne({ userId }).lean();
  const rawItems = cartDoc?.items || [];
  if (rawItems.length === 0) {
    return { items: [], subtotal: 0, total: 0, itemCount: 0 };
  }

  const productIds = rawItems.map((i) => i.productId);
  const products = await ProductModel.find({ id: { $in: productIds } }).lean();
  const byId = new Map(products.map((p) => [p.id, p]));

  const hydrated = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const item of rawItems) {
    const product = byId.get(item.productId);
    if (!product || product.inStock === false) continue;
    const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    const lineTotal = product.price * quantity;
    subtotal += lineTotal;
    itemCount += quantity;
    hydrated.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      volume: product.volume,
      price: product.price,
      image: product.image,
      quantity,
      lineTotal,
    });
  }

  return { items: hydrated, subtotal, total: subtotal, itemCount };
}

router.get('/', async (req, res, next) => {
  try {
    const summary = await buildHydratedCart(req.user.id);
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body || {};
    const product = await ProductModel.findOne({
      $or: [{ id: productId }, { slug: productId }],
    }).lean();

    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    if (product.inStock === false) {
      return res.status(400).json({ error: 'This product is currently unavailable.' });
    }

    const qtyToAdd = Math.max(1, Math.min(20, Math.round(Number(quantity) || 1)));
    const cartDoc = await CartModel.findOne({ userId: req.user.id });

    if (!cartDoc) {
      await CartModel.create({
        userId: req.user.id,
        items: [{ productId: product.id, quantity: qtyToAdd }],
      });
    } else {
      const idx = cartDoc.items.findIndex((i) => i.productId === product.id);
      if (idx >= 0) {
        cartDoc.items[idx].quantity = Math.min(20, cartDoc.items[idx].quantity + qtyToAdd);
      } else {
        cartDoc.items.push({ productId: product.id, quantity: qtyToAdd });
      }
      await cartDoc.save();
    }

    const summary = await buildHydratedCart(req.user.id);
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

router.put('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body?.quantity);
    if (!Number.isFinite(qty)) {
      return res.status(400).json({ error: 'A valid quantity is required.' });
    }

    const cartDoc = await CartModel.findOne({ userId: req.user.id });
    if (!cartDoc) {
      return res.json({ items: [], subtotal: 0, total: 0, itemCount: 0 });
    }

    if (qty <= 0) {
      cartDoc.items = cartDoc.items.filter((i) => i.productId !== productId);
    } else {
      const idx = cartDoc.items.findIndex((i) => i.productId === productId);
      if (idx >= 0) {
        cartDoc.items[idx].quantity = Math.min(20, Math.round(qty));
      }
    }
    await cartDoc.save();

    const summary = await buildHydratedCart(req.user.id);
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

router.delete('/:productId', async (req, res, next) => {
  try {
    const cartDoc = await CartModel.findOne({ userId: req.user.id });
    if (cartDoc) {
      cartDoc.items = cartDoc.items.filter((i) => i.productId !== req.params.productId);
      await cartDoc.save();
    }
    const summary = await buildHydratedCart(req.user.id);
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

router.post('/clear', async (req, res, next) => {
  try {
    await CartModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { items: [] } },
      { upsert: true }
    );
    return res.json({ items: [], subtotal: 0, total: 0, itemCount: 0 });
  } catch (err) {
    return next(err);
  }
});

export default router;
