require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Product = require("./models/Product");
const Order = require("./models/Order");
const sampleProducts = require("./data/products");

const app = express();
app.use(cors());
app.use(express.json());

const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 59;

function handleError(res, err) {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id" });
  }
  console.error(err);
  res.status(500).json({ message: "Server error" });
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* ---------------- Products ---------------- */

// GET /api/products?category=Plants&search=monstera&sort=price-asc
app.get("/api/products", async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    const filter = {};
    if (category && category !== "All") filter.category = category;
    if (search) filter.name = { $regex: escapeRegex(String(search)), $options: "i" };

    const sorts = {
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      rating: { rating: -1 },
    };
    const products = await Product.find(filter).sort(sorts[sort] || { createdAt: 1 });
    res.json(products);
  } catch (err) {
    handleError(res, err);
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    handleError(res, err);
  }
});

// Admin: add a product (send header  x-admin-key: <ADMIN_KEY from .env>)
app.post("/api/products", async (req, res) => {
  if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: "Not authorised" });
  }
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    handleError(res, err);
  }
});

/* ---------------- Orders ---------------- */

app.post("/api/orders", async (req, res) => {
  try {
    const { customer, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Prices and stock always come from the database, never from the browser.
    const lines = [];
    for (const item of items) {
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      const product = await Product.findById(item.productId);
      if (!product) return res.status(400).json({ message: "A product in your cart no longer exists" });
      if (product.stock < qty) {
        return res.status(400).json({ message: `Only ${product.stock} left of ${product.name}` });
      }
      lines.push({ product, qty });
    }

    const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
    const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;

    const order = await Order.create({
      customer,
      items: lines.map((l) => ({
        product: l.product._id,
        name: l.product.name,
        price: l.product.price,
        qty: l.qty,
      })),
      subtotal,
      shipping,
      total: subtotal + shipping,
    });

    for (const l of lines) {
      await Product.updateOne({ _id: l.product._id }, { $inc: { stock: -l.qty } });
    }

    res.status(201).json(order);
  } catch (err) {
    handleError(res, err);
  }
});

app.get("/api/orders/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    handleError(res, err);
  }
});

/* ---------------- Start ---------------- */
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    // First run: fill an empty database with the sample products automatically.
    if ((await Product.countDocuments()) === 0) {
      await Product.insertMany(sampleProducts);
      console.log(`Added ${sampleProducts.length} sample products`);
    }
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
