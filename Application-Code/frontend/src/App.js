import React, { useEffect, useState } from "react";
import axios from "axios";

const e = React.createElement;

export default function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [primeOnly, setPrimeOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [view, setView] = useState("store");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI / Credit Card");
  const [reviewUser, setReviewUser] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const fetchData = async () => {
    try {
      const [prodRes, ordRes] = await Promise.all([
        axios.get("/api/products"),
        axios.get("/api/orders")
      ]);
      if (Array.isArray(prodRes.data)) setProducts(prodRes.data);
      if (Array.isArray(ordRes.data)) setOrders(ordRes.data);
    } catch (err) {
      console.error("Failed to load store data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToCart = (product) => {
    if (product.stock <= 0) return notify("Out of stock!");
    setCart((prev) => {
      const found = prev.find((item) => item._id === product._id);
      if (found) {
        return prev.map((item) => item._id === product._id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    notify("Added to Cart: " + product.name);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item._id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p._id === product._id);
      if (exists) {
        notify("Removed from Wishlist");
        return prev.filter((p) => p._id !== product._id);
      }
      notify("Saved to Wishlist: " + product.name);
      return [...prev, product];
    });
  };

  const handleCheckout = async (ev) => {
    ev.preventDefault();
    if (cart.length === 0) return;
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const tax = Math.round(subtotal * 0.08);
    const totalAmount = subtotal + tax;
    try {
      await axios.post("/api/orders", {
        customerName,
        email,
        address,
        paymentMethod,
        items: cart,
        subtotal,
        tax,
        totalAmount
      });
      setCart([]);
      setCustomerName("");
      setEmail("");
      setAddress("");
      notify("Order confirmed! Tracking available under Orders.");
      fetchData();
      setView("orders");
    } catch (err) {
      notify("Checkout failed. Please retry.");
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await axios.patch("/api/orders/" + orderId + "/cancel");
      notify("Order cancelled.");
      fetchData();
    } catch (err) {
      notify("Unable to cancel order.");
    }
  };

  const handleReviewSubmit = async (ev) => {
    ev.preventDefault();
    if (!selectedProduct) return;
    try {
      const res = await axios.post("/api/products/" + selectedProduct._id + "/reviews", {
        user: reviewUser,
        rating: reviewRating,
        comment: reviewComment
      });
      setSelectedProduct(res.data);
      setReviewUser("");
      setReviewComment("");
      notify("Review posted!");
      fetchData();
    } catch (err) {
      notify("Could not submit review.");
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const filteredProducts = products
    .filter((p) => (category === "All" || p.category === category))
    .filter((p) => (!primeOnly || p.prime))
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || (p.brand || "").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return 0;
    });

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = Math.round(subtotal * 0.08);

  const inputStyle = { padding: "10px 12px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#f8fafc", width: "100%", boxSizing: "border-box" };

  return e(
    "div",
    { style: { minHeight: "100vh", background: "#0b1120", color: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" } },
    // Top Amazon-style Header
    e(
      "header",
      { style: { background: "#131921", padding: "12px 28px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px", position: "sticky", top: 0, zIndex: 20, borderBottom: "1px solid #232f3e" } },
      e(
        "div",
        { onClick: () => { setView("store"); setSelectedProduct(null); }, style: { cursor: "pointer", display: "flex", alignItems: "baseline", gap: "4px" } },
        e("span", { style: { fontSize: "24px", fontWeight: 800, color: "#ffffff", letterSpacing: "-0.5px" } }, "kube"),
        e("span", { style: { fontSize: "24px", fontWeight: 800, color: "#ff9900" } }, "store"),
        e("span", { style: { fontSize: "11px", color: "#94a3b8", marginLeft: "4px" } }, ".in")
      ),
      // Search Bar with Category Selector
      e(
        "div",
        { style: { flex: 1, minWidth: "260px", display: "flex", borderRadius: "8px", overflow: "hidden", border: "2px solid #ff9900" } },
        e(
          "select",
          { value: category, onChange: (ev) => setCategory(ev.target.value), style: { background: "#e2e8f0", color: "#0f172a", border: "none", padding: "10px", fontWeight: 600, cursor: "pointer" } },
          categories.map((c) => e("option", { key: c, value: c }, c))
        ),
        e("input", {
          type: "text",
          placeholder: "Search KubeStore.in for keyboards, monitors, ARM64 servers...",
          value: search,
          onChange: (ev) => setSearch(ev.target.value),
          style: { flex: 1, padding: "10px 14px", border: "none", outline: "none", fontSize: "14px", color: "#0f172a" }
        }),
        e("button", { onClick: () => setView("store"), style: { background: "#febd69", border: "none", padding: "0 18px", fontWeight: 700, color: "#0f172a", cursor: "pointer" } }, "Search")
      ),
      // Header Navigation Actions
      e(
        "div",
        { style: { display: "flex", gap: "10px", alignItems: "center" } },
        e("button", { onClick: () => setView("wishlist"), style: { background: "transparent", color: "#f8fafc", border: "1px solid #334155", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: 600 } }, "Wishlist (" + wishlist.length + ")"),
        e("button", { onClick: () => setView("orders"), style: { background: "transparent", color: "#f8fafc", border: "1px solid #334155", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: 600 } }, "Returns & Orders (" + orders.length + ")"),
        e("button", { onClick: () => setView("cart"), style: { background: "#ff9900", color: "#0f172a", border: "none", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontWeight: 800 } }, "Cart (" + totalItems + ")")
      )
    ),
    // Sub-header Category Strip
    e(
      "div",
      { style: { background: "#232f3e", padding: "8px 28px", display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center", fontSize: "13px" } },
      categories.map((cat) =>
        e("span", {
          key: cat,
          onClick: () => { setCategory(cat); setView("store"); setSelectedProduct(null); },
          style: { cursor: "pointer", color: category === cat ? "#ff9900" : "#e2e8f0", fontWeight: category === cat ? 700 : 400 }
        }, cat)
      ),
      e("label", { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", color: "#38bdf8", fontWeight: 700 } },
        e("input", { type: "checkbox", checked: primeOnly, onChange: (ev) => setPrimeOnly(ev.target.checked) }),
        "Prime Fast Delivery Only"
      )
    ),
    toast && e("div", { style: { background: "#10b981", color: "#064e3b", padding: "10px", textAlign: "center", fontWeight: 700 } }, toast),
    e(
      "main",
      { style: { maxWidth: "1240px", margin: "0 auto", padding: "24px" } },
      view === "store" && e(
        "div",
        null,
        e(
          "div",
          { style: { background: "linear-gradient(90deg, #1e3a8a 0%, #0f172a 100%)", padding: "24px 32px", borderRadius: "12px", marginBottom: "24px", border: "1px solid #334155", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" } },
          e("div", null,
            e("span", { style: { background: "#cc0c39", color: "#fff", padding: "3px 10px", borderRadius: "4px", fontSize: "12px", fontWeight: 700 } }, "CLOUD-NATIVE DEALS"),
            e("h2", { style: { margin: "8px 0 4px", fontSize: "24px" } }, "Up to 25% Off DevSecOps & Home-Lab Gear"),
            e("p", { style: { margin: 0, color: "#cbd5e1", fontSize: "14px" } }, "Running on Multi-Node Kubernetes • Automated with GitHub Actions & ArgoCD")
          ),
          e("div", { style: { display: "flex", alignItems: "center", gap: "10px" } },
            e("span", { style: { fontSize: "13px", color: "#cbd5e1" } }, "Sort by:"),
            e(
              "select",
              { value: sortBy, onChange: (ev) => setSortBy(ev.target.value), style: { padding: "8px 12px", borderRadius: "6px", background: "#1e293b", color: "#f8fafc", border: "1px solid #475569" } },
              e("option", { value: "featured" }, "Featured"),
              e("option", { value: "price-asc" }, "Price: Low to High"),
              e("option", { value: "price-desc" }, "Price: High to Low"),
              e("option", { value: "rating" }, "Avg. Customer Review")
            )
          )
        ),
        e(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" } },
          filteredProducts.map((p) => {
            const discount = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
            const isWished = wishlist.some((w) => w._id === p._id);
            return e(
              "div",
              { key: p._id, style: { background: "#1e293b", borderRadius: "10px", padding: "18px", border: "1px solid #334155", display: "flex", flexDirection: "column", justifyContent: "space-between" } },
              e(
                "div",
                null,
                e("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                  e("span", { style: { fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", fontWeight: 700 } }, p.brand + " • " + p.category),
                  e("button", { onClick: () => toggleWishlist(p), style: { background: "transparent", border: "none", color: isWished ? "#f43f5e" : "#94a3b8", cursor: "pointer", fontSize: "16px", fontWeight: 700 } }, isWished ? "♥ Saved" : "♡ Save")
                ),
                e("h3", { onClick: () => setSelectedProduct(p), style: { margin: "8px 0", fontSize: "16px", cursor: "pointer", color: "#f8fafc", lineHeight: 1.35 } }, p.name),
                e("div", { style: { fontSize: "13px", color: "#fbbf24", marginBottom: "8px" } }, "★ " + p.rating + " (" + p.numReviews + " reviews)"),
                e("div", { style: { display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "6px" } },
                  discount > 0 && e("span", { style: { color: "#f43f5e", fontWeight: 700, fontSize: "14px" } }, "-" + discount + "%"),
                  e("span", { style: { fontSize: "24px", fontWeight: 800 } }, "$" + p.price),
                  p.originalPrice && e("span", { style: { fontSize: "13px", color: "#94a3b8", textDecoration: "line-through" } }, "$" + p.originalPrice)
                ),
                p.prime && e("div", { style: { fontSize: "12px", color: "#38bdf8", fontWeight: 700, marginBottom: "6px" } }, "✓ Prime FREE Tomorrow Delivery"),
                e("div", { style: { fontSize: "12px", color: p.stock > 0 ? "#10b981" : "#ef4444", marginBottom: "14px" } }, p.stock > 0 ? "In Stock (" + p.stock + " left)" : "Currently Out of Stock")
              ),
              e(
                "div",
                { style: { display: "flex", gap: "8px" } },
                e("button", { onClick: () => addToCart(p), disabled: p.stock <= 0, style: { flex: 1, background: p.stock > 0 ? "#ffd814" : "#475569", color: "#0f172a", border: "none", padding: "9px", borderRadius: "20px", fontWeight: 700, cursor: p.stock > 0 ? "pointer" : "not-allowed" } }, "Add to Cart"),
                e("button", { onClick: () => setSelectedProduct(p), style: { background: "#334155", color: "#f8fafc", border: "none", padding: "9px 12px", borderRadius: "20px", fontWeight: 600, cursor: "pointer" } }, "Details")
              )
            );
          })
        )
      ),
      selectedProduct && e(
        "div",
        { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 50, padding: "20px" } },
        e(
          "div",
          { style: { background: "#1e293b", maxWidth: "680px", width: "100%", maxHeight: "88vh", overflowY: "auto", borderRadius: "12px", padding: "28px", border: "1px solid #475569" } },
          e("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "start" } },
            e("h2", { style: { marginTop: 0, fontSize: "22px" } }, selectedProduct.name),
            e("button", { onClick: () => setSelectedProduct(null), style: { background: "#334155", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" } }, "Close")
          ),
          e("p", { style: { color: "#cbd5e1", lineHeight: 1.5 } }, selectedProduct.description),
          e("h4", { style: { marginBottom: "8px", color: "#38bdf8" } }, "Key Specifications:"),
          e("ul", { style: { color: "#e2e8f0", paddingLeft: "20px" } }, (selectedProduct.specs || []).map((s, idx) => e("li", { key: idx, style: { marginBottom: "4px" } }, s))),
          e("div", { style: { display: "flex", gap: "12px", margin: "20px 0" } },
            e("button", { onClick: () => { addToCart(selectedProduct); setSelectedProduct(null); }, style: { background: "#ffd814", color: "#0f172a", border: "none", padding: "10px 22px", borderRadius: "20px", fontWeight: 700, cursor: "pointer" } }, "Add to Cart — $" + selectedProduct.price),
            e("button", { onClick: () => toggleWishlist(selectedProduct), style: { background: "#334155", color: "#fff", border: "none", padding: "10px 18px", borderRadius: "20px", cursor: "pointer" } }, "Save to Wishlist")
          ),
          e("hr", { style: { borderColor: "#334155", margin: "20px 0" } }),
          e("h4", { style: { margin: "0 0 12px" } }, "Customer Reviews (" + selectedProduct.numReviews + ")"),
          e(
            "form",
            { onSubmit: handleReviewSubmit, style: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" } },
            e("div", { style: { display: "flex", gap: "8px" } },
              e("input", { required: true, placeholder: "Your Name", value: reviewUser, onChange: (ev) => setReviewUser(ev.target.value), style: inputStyle }),
              e("select", { value: reviewRating, onChange: (ev) => setReviewRating(ev.target.value), style: { ...inputStyle, width: "130px" } },
                [5, 4, 3, 2, 1].map((r) => e("option", { key: r, value: r }, r + " Stars"))
              )
            ),
            e("input", { required: true, placeholder: "Write your review...", value: reviewComment, onChange: (ev) => setReviewComment(ev.target.value), style: inputStyle }),
            e("button", { type: "submit", style: { background: "#38bdf8", color: "#0f172a", border: "none", padding: "8px 14px", borderRadius: "6px", fontWeight: 700, cursor: "pointer", alignSelf: "flex-start" } }, "Post Review")
          ),
          (selectedProduct.reviews || []).map((rev, idx) =>
            e("div", { key: idx, style: { background: "#0f172a", padding: "10px 14px", borderRadius: "8px", marginBottom: "8px" } },
              e("strong", { style: { fontSize: "13px", color: "#fbbf24" } }, rev.user + " — ★ " + rev.rating),
              e("p", { style: { margin: "4px 0 0", fontSize: "13px", color: "#cbd5e1" } }, rev.comment)
            )
          )
        )
      ),
      view === "wishlist" && e(
        "div",
        { style: { maxWidth: "900px", margin: "0 auto" } },
        e("h2", null, "Your Saved Wishlist (" + wishlist.length + ")"),
        wishlist.length === 0
          ? e("p", { style: { color: "#94a3b8" } }, "No saved items yet.")
          : wishlist.map((item) =>
              e("div", { key: item._id, style: { background: "#1e293b", padding: "16px 20px", borderRadius: "10px", border: "1px solid #334155", marginBottom: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                e("div", null, e("strong", null, item.name), e("div", { style: { color: "#38bdf8", fontWeight: 700 } }, "$" + item.price)),
                e("div", { style: { display: "flex", gap: "10px" } },
                  e("button", { onClick: () => addToCart(item), style: { background: "#ffd814", color: "#0f172a", border: "none", padding: "8px 16px", borderRadius: "20px", fontWeight: 700, cursor: "pointer" } }, "Move to Cart"),
                  e("button", { onClick: () => toggleWishlist(item), style: { background: "#ef4444", color: "#fff", border: "none", padding: "8px 12px", borderRadius: "20px", cursor: "pointer" } }, "Remove")
                )
              )
            )
      ),
      view === "cart" && e(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" } },
        e(
          "div",
          { style: { background: "#1e293b", padding: "24px", borderRadius: "12px", border: "1px solid #334155" } },
          e("h2", { style: { marginTop: 0 } }, "Shopping Cart"),
          cart.length === 0
            ? e("p", { style: { color: "#94a3b8" } }, "Your KubeStore Cart is empty.")
            : cart.map((item) =>
                e("div", { key: item._id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #334155" } },
                  e("div", null,
                    e("strong", null, item.name),
                    e("div", { style: { fontSize: "13px", color: "#94a3b8" } }, "$" + item.price + " each")
                  ),
                  e("div", { style: { display: "flex", alignItems: "center", gap: "8px" } },
                    e("button", { onClick: () => updateQty(item._id, -1), style: { background: "#334155", color: "#fff", border: "none", width: "28px", height: "28px", borderRadius: "6px", cursor: "pointer" } }, "-"),
                    e("strong", null, item.qty),
                    e("button", { onClick: () => updateQty(item._id, 1), style: { background: "#334155", color: "#fff", border: "none", width: "28px", height: "28px", borderRadius: "6px", cursor: "pointer" } }, "+")
                  )
                )
              )
        ),
        cart.length > 0 && e(
          "div",
          { style: { background: "#1e293b", padding: "24px", borderRadius: "12px", border: "1px solid #334155" } },
          e("h3", { style: { marginTop: 0 } }, "Order Summary"),
          e("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "6px", color: "#cbd5e1" } }, e("span", null, "Items (" + totalItems + "):"), e("span", null, "$" + subtotal)),
          e("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "6px", color: "#cbd5e1" } }, e("span", null, "Shipping:"), e("span", { style: { color: "#10b981" } }, "FREE")),
          e("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "12px", color: "#cbd5e1" } }, e("span", null, "Estimated GST (8%):"), e("span", null, "$" + tax)),
          e("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "20px", fontWeight: 800, color: "#ff9900", borderTop: "1px solid #334155", paddingTop: "12px", marginBottom: "18px" } }, e("span", null, "Order Total:"), e("span", null, "$" + (subtotal + tax))),
          e(
            "form",
            { onSubmit: handleCheckout, style: { display: "flex", flexDirection: "column", gap: "10px" } },
            e("input", { required: true, placeholder: "Full Name", value: customerName, onChange: (ev) => setCustomerName(ev.target.value), style: inputStyle }),
            e("input", { required: true, type: "email", placeholder: "Email Address", value: email, onChange: (ev) => setEmail(ev.target.value), style: inputStyle }),
            e("input", { required: true, placeholder: "Delivery Address (City, State, PIN)", value: address, onChange: (ev) => setAddress(ev.target.value), style: inputStyle }),
            e("select", { value: paymentMethod, onChange: (ev) => setPaymentMethod(ev.target.value), style: inputStyle },
              e("option", { value: "UPI / Credit Card" }, "UPI / Credit Card"),
              e("option", { value: "Net Banking" }, "Net Banking"),
              e("option", { value: "Cash on Delivery" }, "Cash on Delivery")
            ),
            e("button", { type: "submit", style: { background: "#ffd814", color: "#0f172a", border: "none", padding: "12px", borderRadius: "20px", fontWeight: 800, fontSize: "15px", cursor: "pointer", marginTop: "6px" } }, "Place Your Order")
          )
        )
      ),
      view === "orders" && e(
        "div",
        { style: { maxWidth: "900px", margin: "0 auto" } },
        e("h2", null, "Your Orders & Live Tracking"),
        orders.length === 0
          ? e("p", { style: { color: "#94a3b8" } }, "You haven't placed any orders yet.")
          : orders.map((ord) =>
              e("div", { key: ord._id, style: { background: "#1e293b", padding: "20px", borderRadius: "12px", border: "1px solid #334155", marginBottom: "16px" } },
                e("div", { style: { display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #334155", paddingBottom: "10px", marginBottom: "10px" } },
                  e("div", null,
                    e("strong", null, "ORDER #" + ord._id.slice(-8).toUpperCase()),
                    e("div", { style: { fontSize: "12px", color: "#94a3b8" } }, "Ship to: " + ord.customerName + (ord.address ? " (" + ord.address + ")" : "") + " • Paid via " + (ord.paymentMethod || "Card"))
                  ),
                  e("div", { style: { display: "flex", alignItems: "center", gap: "10px" } },
                    e("span", { style: { background: ord.status === "Cancelled" ? "#ef4444" : "#10b981", color: ord.status === "Cancelled" ? "#fff" : "#064e3b", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 800 } }, ord.status),
                    ord.status !== "Cancelled" && e("button", { onClick: () => handleCancelOrder(ord._id), style: { background: "transparent", color: "#f87171", border: "1px solid #f87171", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", cursor: "pointer" } }, "Cancel Order")
                  )
                ),
                e("div", { style: { fontSize: "14px", color: "#e2e8f0", marginBottom: "8px" } }, ord.items.map((i) => i.name + " (x" + i.qty + ")").join(" • ")),
                e("strong", { style: { color: "#ff9900" } }, "Total Paid: $" + ord.totalAmount)
              )
            )
      )
    )
  );
}
