import crypto from 'crypto';
import { Router } from 'express';
import { requireDatabase } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { CartModel, OrderModel, ProductModel } from '../models/index.js';
import {
  notifyAdminNewOrder,
  sendCustomerOrderConfirmation,
} from '../services/emailService.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

router.use(requireDatabase, requireAuth);

function generateOrderId() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
    d.getDate()
  ).padStart(2, '0')}`;
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SVN-${ymd}-${rand}`;
}

function validateDeliveryAddress(body = {}) {
  const fields = {
    fullName: String(body.fullName || '').trim(),
    phone: String(body.phone || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    street: String(body.street || '').trim(),
    area: String(body.area || '').trim(),
    city: String(body.city || '').trim(),
    state: String(body.state || '').trim(),
    pinCode: String(body.pinCode || '').trim(),
  };

  if (fields.fullName.length < 2) return { error: 'Full name is required.' };
  if (!PHONE_REGEX.test(fields.phone)) return { error: 'Please enter a valid phone number.' };
  if (!EMAIL_REGEX.test(fields.email)) return { error: 'Please enter a valid email address.' };
  if (fields.street.length < 3)
    return { error: 'House/building and street address are required.' };
  if (fields.area.length < 2) return { error: 'Area or locality is required.' };
  if (fields.city.length < 2) return { error: 'City is required.' };
  if (fields.state.length < 2) return { error: 'State is required.' };
  if (fields.pinCode.length < 4 || fields.pinCode.length > 12)
    return { error: 'Please enter a valid PIN / postal code.' };

  return { address: fields };
}

router.post('/', async (req, res, next) => {
  try {
    const { address, error } = validateDeliveryAddress(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const cartDoc = await CartModel.findOne({ userId: req.user.id });
    if (!cartDoc || cartDoc.items.length === 0) {
      return res.status(400).json({ error: 'Your shopping bag is currently empty.' });
    }

    const productIds = cartDoc.items.map((i) => i.productId);
    const dbProducts = await ProductModel.find({ id: { $in: productIds } }).lean();
    const byId = new Map(dbProducts.map((p) => [p.id, p]));

    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of cartDoc.items) {
      const product = byId.get(cartItem.productId);
      if (!product) {
        return res
          .status(400)
          .json({ error: `Product "${cartItem.productId}" is no longer available.` });
      }
      if (product.inStock === false) {
        return res
          .status(400)
          .json({ error: `"${product.name}" is currently out of stock.` });
      }

      const quantity = Math.max(1, Math.min(20, Number(cartItem.quantity) || 1));
      const lineTotal = product.price * quantity;
      totalAmount += lineTotal;

      orderItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        volume: product.volume || '',
        unitPrice: product.price,
        quantity,
        lineTotal,
      });
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ error: 'No valid products found in your shopping bag.' });
    }

    const orderId = generateOrderId();
    const createdOrder = await OrderModel.create({
      orderId,
      userId: req.user.id,
      customerSnapshot: {
        name: req.user.name,
        email: req.user.email,
      },
      items: orderItems,
      totalAmount,
      deliveryAddress: address,
      orderStatus: 'Order Placed',
      paymentStatus: 'Pending',
      statusHistory: [
        {
          status: 'Order Placed',
          note: 'Order placed by customer. Payment pending upon delivery / confirmation.',
          updatedAt: new Date(),
        },
      ],
    });

    // Clear cart only after order creation succeeds
    cartDoc.items = [];
    await cartDoc.save();

    const orderObj = createdOrder.toObject();

    // Send notifications independently without failing the saved order
    notifyAdminNewOrder(orderObj).catch(() => {});
    sendCustomerOrderConfirmation(orderObj).catch(() => {});

    return res.status(201).json({
      message: 'Order placed successfully.',
      order: orderObj,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/my', async (req, res, next) => {
  try {
    const orders = await OrderModel.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

router.get('/:orderId', async (req, res, next) => {
  try {
    const order = await OrderModel.findOne({ orderId: req.params.orderId.trim() }).lean();
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You are not authorized to view this order.' });
    }
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

export default router;
