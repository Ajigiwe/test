import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isVercel = !!process.env.VERCEL;
const DATA_DIR = isVercel ? '/tmp' : path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

const SEED_PRODUCTS = [
  {
    name: 'Aurora Wireless Headphones',
    category: 'Audio',
    description:
      'Over-ear wireless headphones with active noise cancellation and 30h battery life.',
    price: 149.99,
    image: 'https://picsum.photos/seed/headphones/600/600',
    stock: 25,
  },
  {
    name: 'Nimbus Mechanical Keyboard',
    category: 'Keyboards',
    description: 'Hot-swappable mechanical keyboard with RGB and tactile switches.',
    price: 89.0,
    image: 'https://picsum.photos/seed/keyboard/600/600',
    stock: 40,
  },
  {
    name: 'Lumen Smart Lamp',
    category: 'Lighting',
    description: 'Dimmable smart desk lamp with app control and warm-to-cool light.',
    price: 34.5,
    image: 'https://picsum.photos/seed/lamp/600/600',
    stock: 60,
  },
  {
    name: 'Pulse Fitness Tracker',
    category: 'Wearables',
    description: 'Water-resistant fitness band with heart-rate and sleep tracking.',
    price: 59.99,
    image: 'https://picsum.photos/seed/tracker/600/600',
    stock: 30,
  },
  {
    name: 'Terra Travel Backpack',
    category: 'Travel',
    description: '30L water-repellent backpack with laptop sleeve and USB port.',
    price: 72.0,
    image: 'https://picsum.photos/seed/backpack/600/600',
    stock: 18,
  },
  {
    name: 'Echo Bluetooth Speaker',
    category: 'Audio',
    description: 'Compact portable speaker with 360° sound and 12h playback.',
    price: 45.0,
    image: 'https://picsum.photos/seed/speaker/600/600',
    stock: 50,
  },
];

const SEED_COUPONS = [
  { code: 'SAVE10', type: 'percent', value: 10, expires_at: null },
  { code: 'WELCOME5', type: 'fixed', value: 5, expires_at: null },
];

let db = null;

function load() {
  if (db) return db;
  if (fs.existsSync(DATA_FILE)) {
    db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } else {
    db = {
      products: SEED_PRODUCTS.map((p, i) => ({
        id: i + 1,
        created_at: new Date().toISOString(),
        ...p,
      })),
      reviews: [],
      users: [],
      orders: [],
      orderItems: [],
      coupons: SEED_COUPONS.map((c) => ({ ...c })),
      seq: { products: SEED_PRODUCTS.length, reviews: 0, users: 0, orders: 0, order_items: 0, coupons: SEED_COUPONS.length },
    };
    persist();
  }
  return db;
}

function persist() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function nextId(key) {
  db.seq[key] = (db.seq[key] || 0) + 1;
  return db.seq[key];
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

/* ---------------- Products ---------------- */

export async function getProducts(query = {}) {
  const data = load();
  let items = data.products.slice();

  if (query.search) {
    const q = query.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (query.category) {
    items = items.filter((p) => p.category === query.category);
  }
  if (query.min != null) items = items.filter((p) => p.price >= Number(query.min));
  if (query.max != null) items = items.filter((p) => p.price <= Number(query.max));

  if (query.sort === 'price_asc') items.sort((a, b) => a.price - b.price);
  else if (query.sort === 'price_desc') items.sort((a, b) => b.price - a.price);
  else if (query.sort === 'rating') {
    items.sort((a, b) => ratingOf(b.id) - ratingOf(a.id));
  } else items.sort((a, b) => b.created_at.localeCompare(a.created_at));

  const total = items.length;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Number(query.limit) || 12);
  const pages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  return { items: items.slice(start, start + limit), total, page, limit, pages };
}

export async function getProduct(id) {
  return load().products.find((p) => p.id === Number(id)) || null;
}

export async function getCategories() {
  return [...new Set(load().products.map((p) => p.category))].sort();
}

/* ---------------- Reviews ---------------- */

function ratingOf(productId) {
  const revs = load().reviews.filter((r) => r.product_id === Number(productId));
  if (!revs.length) return 0;
  return revs.reduce((s, r) => s + r.rating, 0) / revs.length;
}

export async function getReviews(productId) {
  const revs = load()
    .reviews.filter((r) => r.product_id === Number(productId))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { reviews: revs, average: ratingOf(productId), count: revs.length };
}

export async function addReview(productId, { user_id, user_name, rating, comment }) {
  const data = load();
  if (!data.products.find((p) => p.id === Number(productId)))
    throw new Error('Product not found');
  const review = {
    id: nextId('reviews'),
    product_id: Number(productId),
    user_id: user_id || null,
    user_name: user_name || 'Anonymous',
    rating: Math.min(5, Math.max(1, Number(rating))),
    comment: comment || '',
    created_at: new Date().toISOString(),
  };
  data.reviews.push(review);
  persist();
  return review;
}

/* ---------------- Users / Auth ---------------- */

export async function registerUser({ name, email, password }) {
  const data = load();
  if (!name || !email || !password) throw new Error('All fields are required');
  if (data.users.find((u) => u.email.toLowerCase() === email.toLowerCase()))
    throw new Error('Email already registered');
  const user = {
    id: nextId('users'),
    name,
    email,
    password: hashPassword(password),
    created_at: new Date().toISOString(),
  };
  data.users.push(user);
  persist();
  return publicUser(user);
}

export async function verifyUser(email, password) {
  const data = load();
  const user = data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== hashPassword(password)) return null;
  return publicUser(user);
}

export async function getUserById(id) {
  const user = load().users.find((u) => u.id === Number(id));
  return user ? publicUser(user) : null;
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email };
}

/* ---------------- Coupons ---------------- */

export async function validateCoupon(code) {
  const coupon = load().coupons.find(
    (c) => c.code.toLowerCase() === String(code).toLowerCase()
  );
  if (!coupon) throw new Error('Invalid coupon code');
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
    throw new Error('Coupon expired');
  return coupon;
}

/* ---------------- Orders ---------------- */

export async function createOrder({
  customer_name,
  customer_email,
  items,
  user_id = null,
  coupon_code = null,
}) {
  const data = load();
  if (!customer_name || !customer_email || !Array.isArray(items) || !items.length)
    throw new Error('customer_name, customer_email and items are required');

  let subtotal = 0;
  const lines = [];
  for (const item of items) {
    const product = data.products.find((p) => p.id === Number(item.product_id));
    if (!product) throw new Error(`Product ${item.product_id} not found`);
    const quantity = Number(item.quantity);
    if (!quantity || quantity < 1) throw new Error(`Invalid quantity for product ${product.id}`);
    subtotal += Number(product.price) * quantity;
    lines.push({
      id: nextId('order_items'),
      order_id: null,
      product_id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });
  }

  let discount = 0;
  let appliedCoupon = null;
  if (coupon_code) {
    const coupon = data.coupons.find(
      (c) => c.code.toLowerCase() === coupon_code.toLowerCase()
    );
    if (!coupon) throw new Error('Invalid coupon code');
    if (coupon.type === 'percent') discount = subtotal * (coupon.value / 100);
    else discount = Math.min(coupon.value, subtotal);
    appliedCoupon = coupon.code;
  }

  const total = Number((subtotal - discount).toFixed(2));
  const order = {
    id: nextId('orders'),
    user_id: user_id ? Number(user_id) : null,
    customer_name,
    customer_email,
    coupon_code: appliedCoupon,
    discount: Number(discount.toFixed(2)),
    total,
    created_at: new Date().toISOString(),
  };
  data.orders.push(order);
  for (const line of lines) line.order_id = order.id;
  data.orderItems.push(...lines);
  persist();

  return { ...order, items: lines };
}

export async function getOrders(userId = null) {
  const data = load();
  let orders = data.orders.slice();
  if (userId) orders = orders.filter((o) => o.user_id === Number(userId));
  orders.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return orders;
}

export async function getOrder(id) {
  const data = load();
  const order = data.orders.find((o) => o.id === Number(id));
  if (!order) return null;
  return { ...order, items: data.orderItems.filter((i) => i.order_id === order.id) };
}

/* ---------------- Seed ---------------- */

export async function seedIfEmpty() {
  const data = load();
  if (data.products.length === 0) {
    data.products = SEED_PRODUCTS.map((p, i) => ({
      id: i + 1,
      created_at: new Date().toISOString(),
      ...p,
    }));
    data.coupons = SEED_COUPONS.map((c) => ({ ...c }));
    data.seq.products = SEED_PRODUCTS.length;
    data.seq.coupons = SEED_COUPONS.length;
    persist();
    return SEED_PRODUCTS.length;
  }
  return 0;
}
