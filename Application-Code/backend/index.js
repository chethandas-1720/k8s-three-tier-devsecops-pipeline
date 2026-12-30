const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let isDbConnected = false;

// Product & Order Schemas
const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  description: String,
  image: String,
  stock: Number
});

const orderSchema = new mongoose.Schema({
  customerName: String,
  email: String,
  items: Array,
  totalAmount: Number,
  status: { type: String, default: "Confirmed" },
  createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

const SEED_PRODUCTS = [
  { name: "Cloud-Native Mechanical Keyboard", category: "Hardware", price: 149, description: "Hot-swappable tactile switches with custom Kubernetes keycaps.", image: "https://unsplash.com", stock: 25 },
  { name: "DevSecOps Ultrawide Monitor 34\"", category: "Monitors", price: 599, description: "Curved IPS display built for multi-terminal kubectl & Grafana dashboards.", image: "https://unsplash.com", stock: 12 },
  { name: "ARM64 Edge Mini Server", category: "Compute", price: 299, description: "Low-power 16GB bare-metal node ideal for local K3s/Kind clusters.", image: "https://unsplash.com", stock: 18 },
  { name: "Noise-Cancelling Deep Work Headphones", category: "Audio", price: 249, description: "Active noise cancellation for uninterrupted incident response.", image: "https://unsplash.com", stock: 30 },
  { name: "Ergonomic Standing Desk Mat", category: "Workspace", price: 69, description: "High-density anti-fatigue support for long deployment sessions.", image: "https://unsplash.com", stock: 40 },
  { name: "USB-C Thunderbolt 4 Dock", category: "Hardware", price: 199, description: "Single-cable 96W charging and dual 4K display hub.", image: "https://unsplash.com", stock: 22 }
];

async function connectDB() {
  try {
    const options = {};
    if (process.env.USE_DB_AUTH === "true") {
      options.user = process.env.MONGO_USERNAME;
      options.pass = process.env.MONGO_PASSWORD;
    }
    await mongoose.connect(process.env.MONGO_CONN_STR, options);
    isDbConnected = true;
    console.log("Connected to MongoDB for E-Commerce API");

    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(SEED_PRODUCTS);
      console.log("Seeded initial e-commerce product catalog");
    }
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    setTimeout(connectDB, 5000);
  }
}
connectDB();

// Kubernetes Health Probes
app.get("/healthz", (req, res) => res.status(200).send("OK"));
app.get("/started", (req, res) => res.status(200).send("Started"));
app.get("/ready", (req, res) => {
  if (isDbConnected) return res.status(200).send("Ready");
  return res.status(503).send("Database not ready");
});

// E-Commerce REST Endpoints
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3500;
app.listen(PORT, () => console.log(`E-Commerce API listening on port ${PORT}`));
