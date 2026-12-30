const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let isDbConnected = false;

const reviewSchema = new mongoose.Schema({
  user: String,
  rating: Number,
  comment: String,
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  name: String,
  brand: String,
  category: String,
  price: Number,
  originalPrice: Number,
  rating: { type: Number, default: 4.5 },
  numReviews: { type: Number, default: 12 },
  prime: { type: Boolean, default: true },
  description: String,
  specs: [String],
  stock: Number,
  reviews: [reviewSchema]
});

const orderSchema = new mongoose.Schema({
  customerName: String,
  email: String,
  address: String,
  paymentMethod: String,
  items: Array,
  subtotal: Number,
  tax: Number,
  totalAmount: Number,
  status: { type: String, default: "Confirmed" },
  createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

const SEED_PRODUCTS = [
  {
    name: "Keychron Q1 Pro Cloud-Native Mechanical Keyboard",
    brand: "Keychron",
    category: "Hardware",
    price: 149,
    originalPrice: 199,
    rating: 4.8,
    numReviews: 342,
    prime: true,
    description: "Wireless QMK/VIA custom mechanical keyboard with hot-swappable tactile switches and CNC aluminum frame.",
    specs: ["75% Layout with Programmable Knob", "Hot-swappable Tactile Switches", "macOS & Linux Keycaps Included"],
    stock: 25,
    reviews: [{ user: "Arjun K.", rating: 5, comment: "Best keyboard for long kubectl and Terraform sessions." }]
  },
  {
    name: "LG UltraGear 34\" Curved QHD DevSecOps Monitor",
    brand: "LG",
    category: "Monitors",
    price: 549,
    originalPrice: 699,
    rating: 4.7,
    numReviews: 218,
    prime: true,
    description: "34-inch 21:9 UltraWide QHD IPS display built for side-by-side Grafana dashboards, IDEs, and terminal panes.",
    specs: ["3440 x 1440 Resolution", "144Hz Refresh Rate & HDR10", "USB-C 90W Power Delivery"],
    stock: 10,
    reviews: [{ user: "Sneha R.", rating: 5, comment: "Fits ArgoCD, terminal, and browser side-by-side effortlessly." }]
  },
  {
    name: "Raspberry Pi 5 16GB ARM64 Edge Cluster Node",
    brand: "Raspberry Pi",
    category: "Compute",
    price: 129,
    originalPrice: 149,
    rating: 4.9,
    numReviews: 510,
    prime: true,
    description: "Quad-core ARM Cortex-A76 edge compute node ideal for bare-metal K3s, Docker Swarm, and home-lab clusters.",
    specs: ["2.4GHz Quad-Core ARM64 CPU", "PCIe 2.0 NVMe SSD Support", "Dual 4K HDMI & Gigabit Ethernet"],
    stock: 18,
    reviews: [{ user: "Vikram M.", rating: 5, comment: "Runs K3s and Prometheus stack smoothly at 5W power." }]
  },
  {
    name: "Sony WH-1000XM5 Noise-Cancelling Headphones",
    brand: "Sony",
    category: "Audio",
    price: 298,
    originalPrice: 399,
    rating: 4.8,
    numReviews: 890,
    prime: true,
    description: "Industry-leading active noise cancellation with 30-hour battery life for uninterrupted incident response.",
    specs: ["8 Microphones & Auto NC Optimizer", "Multipoint Bluetooth Connection", "30-Hour Battery + Quick Charge"],
    stock: 30,
    reviews: []
  },
  {
    name: "CalDigit TS4 Thunderbolt 4 18-Port Dock",
    brand: "CalDigit",
    category: "Hardware",
    price: 359,
    originalPrice: 419,
    rating: 4.6,
    numReviews: 174,
    prime: true,
    description: "Single-cable 98W laptop charging with 2.5GbE Ethernet, DisplayPort 1.4, and 8 USB ports.",
    specs: ["98W Host Charging", "2.5 Gigabit Ethernet Port", "Supports Dual 6K 60Hz Displays"],
    stock: 14,
    reviews: []
  },
  {
    name: "Samsung 990 PRO 2TB PCIe 4.0 NVMe SSD",
    brand: "Samsung",
    category: "Compute",
    price: 169,
    originalPrice: 229,
    rating: 4.9,
    numReviews: 640,
    prime: true,
    description: "Ultra-fast sequential read speeds up to 7,450 MB/s for instant Docker image builds and local VMs.",
    specs: ["7,450 MB/s Read Speed", "Nickel-Coated Thermal Controller", "2TB Enterprise-Grade Endurance"],
    stock: 42,
    reviews: []
  },
  {
    name: "Herman Miller Aeron Ergonomic Task Chair",
    brand: "Herman Miller",
    category: "Workspace",
    price: 1195,
    originalPrice: 1450,
    rating: 4.8,
    numReviews: 412,
    prime: false,
    description: "Breathable Pellicle suspension mesh chair with PostureFit SL lumbar support for 12-hour engineering shifts.",
    specs: ["PostureFit SL Spine Support", "Fully Adjustable Arms & Tilt", "12-Year Warranty"],
    stock: 6,
    reviews: []
  },
  {
    name: "YubiKey 5C NFC Hardware Security Key",
    brand: "Yubico",
    category: "Security",
    price: 55,
    originalPrice: 65,
    rating: 4.9,
    numReviews: 920,
    prime: true,
    description: "Phishing-resistant FIDO2/WebAuthn hardware authentication for GitHub, AWS IAM, and SSH keys.",
    specs: ["USB-C & NFC Tap Support", "FIDO2, U2F, OpenPGP & PIV", "IP68 Water & Crush Resistant"],
    stock: 50,
    reviews: [{ user: "Chethan D.", rating: 5, comment: "Essential for securing GitHub and cloud root accounts." }]
  }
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
    console.log("Connected to MongoDB for KubeStore Amazon-Edition API");

    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(SEED_PRODUCTS);
      console.log("Seeded 8 Amazon-style tech products");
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

// Products & Reviews API
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/products/:id/reviews", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const { user, rating, comment } = req.body;
    product.reviews.unshift({ user: user || "Verified Buyer", rating: Number(rating), comment });
    const totalReviews = product.numReviews + 1;
    product.rating = Number(((product.rating * product.numReviews + Number(rating)) / totalReviews).toFixed(1));
    product.numReviews = totalReviews;

    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Orders & Inventory Management API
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

    for (const item of req.body.items || []) {
      await Product.findByIdAndUpdate(item._id, { $inc: { stock: -item.qty } });
    }
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/orders/:id/cancel", async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: "Cancelled" }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3500;
app.listen(PORT, () => console.log(`KubeStore Amazon-Edition API listening on port ${PORT}`));
