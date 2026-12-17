import { Router } from 'express';
import mongoose from 'mongoose';
import { requireDatabase } from '../config/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import {
  ContactModel,
  MESSAGE_STATUSES,
  NewsletterModel,
  ORDER_STATUSES,
  OrderModel,
  PAYMENT_STATUSES,
  ProductModel,
  UserModel,
} from '../models/index.js';

const router = Router();
router.use(requireDatabase, requireAuth, requireAdmin);

// Orders
router.get('/orders', async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (status && status !== 'All' && ORDER_STATUSES.includes(status)) {
      filter.orderStatus = status;
    }
    if (search && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderId: rx },
        { 'customerSnapshot.email': rx },
        { 'customerSnapshot.name': rx },
        { 'deliveryAddress.email': rx },
      ];
    }
    const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

router.patch('/orders/:orderId', async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, cancellationReason, note } = req.body || {};
    const order = await OrderModel.findOne({ orderId: req.params.orderId.trim() });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (orderStatus) {
      if (!ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ error: 'Invalid order status.' });
      }
      if (orderStatus === 'Cancelled' && (!cancellationReason || !cancellationReason.trim())) {
        return res
          .status(400)
          .json({ error: 'Please provide a cancellation reason when cancelling an order.' });
      }
      if (order.orderStatus !== orderStatus) {
        order.orderStatus = orderStatus;
        order.statusHistory.push({
          status: orderStatus,
          note:
            orderStatus === 'Cancelled'
              ? `Cancelled: ${cancellationReason.trim()}`
              : String(note || `Status updated to ${orderStatus}`).trim(),
          updatedAt: new Date(),
        });
      }
      if (orderStatus === 'Cancelled') {
        order.cancellationReason = cancellationReason.trim();
      }
    }

    if (paymentStatus) {
      if (!PAYMENT_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({ error: 'Invalid payment status.' });
      }
      order.paymentStatus = paymentStatus;
    }

    await order.save();
    return res.json({ order: order.toObject(), message: 'Order updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

// Customers
router.get('/customers', async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const users = await UserModel.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    const orderStats = await OrderModel.aggregate([
      {
        $group: {
          _id: '$userId',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
        },
      },
    ]);
    const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));

    const customers = users.map((u) => {
      const st = statsMap.get(u._id.toString()) || { orderCount: 0, totalSpent: 0 };
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone || '',
        createdAt: u.createdAt,
        orderCount: st.orderCount,
        totalSpent: st.totalSpent,
      };
    });

    return res.json({ customers });
  } catch (err) {
    return next(err);
  }
});

router.get('/customers/:id/orders', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid customer ID.' });
    }
    const orders = await OrderModel.find({ userId: req.params.id })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// Contact Messages
router.get('/messages', async (_req, res, next) => {
  try {
    const messages = await ContactModel.find().sort({ createdAt: -1 }).lean();
    return res.json({ messages });
  } catch (err) {
    return next(err);
  }
});

router.patch('/messages/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid message ID.' });
    }
    const { status } = req.body || {};
    if (!MESSAGE_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid message status.' });
    }
    const updated = await ContactModel.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Contact message not found.' });
    }
    return res.json({ messageItem: updated });
  } catch (err) {
    return next(err);
  }
});

// Products
router.get('/products', async (_req, res, next) => {
  try {
    const products = await ProductModel.find().sort({ sortOrder: 1 }).lean();
    return res.json({ products });
  } catch (err) {
    return next(err);
  }
});

router.patch('/products/:id', async (req, res, next) => {
  try {
    const { price, inStock } = req.body || {};
    const updates = {};
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({ error: 'Price must be a positive number.' });
      }
      updates.price = numericPrice;
    }
    if (inStock !== undefined) {
      updates.inStock = Boolean(inStock);
    }
    const updated = await ProductModel.findOneAndUpdate(
      { id: req.params.id },
      { $set: updates },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ product: updated });
  } catch (err) {
    return next(err);
  }
});

// Newsletter Subscribers
router.get('/newsletter', async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.email = rx;
    }
    const subscribers = await NewsletterModel.find(filter)
      .select('-unsubscribeToken -verificationTokenHash')
      .sort({ subscribedAt: -1 })
      .lean();
    return res.json({ subscribers });
  } catch (err) {
    return next(err);
  }
});

export default router;
