import mongoose from 'mongoose';
import { productsSeed } from '../data/productsSeed.js';
import { ProductModel } from '../models/index.js';

export async function ensureSeedProducts() {
  if (mongoose.connection.readyState !== 1) return;
  for (const item of productsSeed) {
    await ProductModel.findOneAndUpdate(
      { id: item.id },
      { $set: item },
      { upsert: true, new: true }
    );
  }
}

export async function queryProducts({ category, concern, priceRange, search, sort } = {}) {
  const filter = {};

  if (category && category !== 'All') {
    filter.category = new RegExp(`^${category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }

  if (concern && concern !== 'All') {
    filter.skinConcern = new RegExp(`^${concern.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }

  if (priceRange && priceRange !== 'All') {
    if (priceRange === 'under-50') filter.price = { $lt: 50 };
    if (priceRange === '50-65') filter.price = { $gte: 50, $lte: 65 };
    if (priceRange === 'over-65') filter.price = { $gt: 65 };
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(escaped, 'i');
    filter.$or = [
      { name: rx },
      { category: rx },
      { skinConcern: rx },
      { shortDescription: rx },
      { subtitle: rx },
    ];
  }

  let sortObj = { sortOrder: 1 };
  if (sort === 'price-asc') sortObj = { price: 1 };
  if (sort === 'price-desc') sortObj = { price: -1 };
  if (sort === 'newest') sortObj = { sortOrder: -1 };
  if (sort === 'name-asc') sortObj = { name: 1 };

  return ProductModel.find(filter).sort(sortObj).lean();
}

export async function getProductBySlug(slug) {
  return ProductModel.findOne({ $or: [{ slug }, { id: slug }] }).lean();
}
