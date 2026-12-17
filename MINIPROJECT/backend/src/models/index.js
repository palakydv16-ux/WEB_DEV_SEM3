import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Refunded', 'Cancelled'];
export const MESSAGE_STATUSES = ['Unread', 'Read', 'Replied'];

const addressSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    street: { type: String, trim: true, default: '' },
    area: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    pinCode: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, default: '' },
    authProvider: { type: String, enum: ['local', 'google', 'both'], default: 'local' },
    googleId: { type: String, default: null, index: true },
    resetPasswordTokenHash: { type: String, default: null, index: true },
    resetPasswordExpiresAt: { type: Date, default: null },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    phone: { type: String, trim: true, default: '', index: true },
    phoneVerified: { type: Boolean, default: false },
    profilePhoto: { type: String, trim: true, default: '' },
    defaultAddress: { type: addressSchema, default: () => ({}) },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    subtitle: String,
    category: { type: String, required: true },
    skinConcern: String,
    skinType: String,
    volume: String,
    price: { type: Number, required: true, min: 0 },
    inStock: { type: Boolean, default: true },
    featured: Boolean,
    bestseller: Boolean,
    isNewCollection: Boolean,
    ritualStep: String,
    ritualTime: String,
    shortDescription: String,
    description: String,
    benefits: [String],
    packaging: String,
    texture: String,
    ingredientsPlaceholder: String,
    usagePlaceholder: String,
    additionalInfo: String,
    image: String,
    modelImage: String,
    gallery: [String],
    sortOrder: Number,
  },
  { timestamps: true }
);

const cartItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1, max: 20 },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    volume: { type: String, default: '' },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    customerSnapshot: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
    },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    deliveryAddress: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      street: { type: String, required: true, trim: true },
      area: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pinCode: { type: String, required: true, trim: true },
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Order Placed',
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'Pending',
    },
    cancellationReason: { type: String, default: '' },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, trim: true, default: 'General Inquiry' },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: MESSAGE_STATUSES, default: 'Unread' },
  },
  { timestamps: true }
);

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Subscribed', 'Unsubscribed'],
      default: 'Pending',
    },
    verificationTokenHash: { type: String, default: null, index: true },
    verificationExpiresAt: { type: Date, default: null },
    verifiedAt: { type: Date, default: null },
    unsubscribeToken: { type: String, default: null, index: true },
    subscribedAt: { type: Date, default: Date.now },
    unsubscribedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
export const CartModel = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
export const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema);
export const ContactModel =
  mongoose.models.Contact || mongoose.model('Contact', contactSchema);
export const NewsletterModel =
  mongoose.models.Newsletter || mongoose.model('Newsletter', newsletterSchema);
