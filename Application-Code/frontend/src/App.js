import React, { useEffect, useState } from "react";
import axios from "axios";

export default function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("store");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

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
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setMessage("Added " + product.name + " to cart");
    setTimeout(() => setMessage(""), 2500);
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item._id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    try {
      await axios.post("/api/orders", { customerName, email, items: cart, totalAmount });
      setCart([]);
      setCustomerName("");
      setEmail("");
      setMessage("Order placed successfully!");
      fetchData();
      setView("orders");
    } catch (err) {
      setMessage("Checkout failed. Please try again.");
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const filteredProducts = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  const navBtn = (active) => ({
    background: active ? "#38bdf8" : "transparent",
    color: active ? "#0f172a" : "#f8fafc",
    border: "1px solid #334155",
    padding: "8px 16px",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer"
  });

  const inputStyle = {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#f8fafc"
  };

  return React.createElement(
    "div",
    { style: { minHeight: "100vh", background: "#0f172a", color: "#f8fafc" } },
    React.createElement(
      "header",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px", background: "#1e293b", borderBottom: "1px solid #334155", position: "sticky", top: 0 } },
      React.createElement("h1", { onClick: () => setView("store"), style: { margin: 0, fontSize: "22px", color: "#38bdf8", cursor: "pointer" } }, "KubeStore DevSecOps"),
      React.createElement(
        "nav",
        { style: { display: "flex", gap: "12px" } },
        React.createElement("button", { onClick: () => setView("store"), style: navBtn(view === "store") }, "Storefront"),
        React.createElement("button", { onClick: () => setView("cart"), style: navBtn(view === "cart") }, "Cart (" + totalItems + ")"),
        React.createElement("button", { onClick: () => setView("orders"), style: navBtn(view === "orders") }, "Orders (" + orders.length + ")")
      )
    ),
    message && React.createElement("div", { style: { background: "#10b981", color: "#064e3b", padding: "10px", textAlign: "center", fontWeight: 700 } }, message),
    React.createElement(
      "main",
      { style: { maxWidth: "1150px", margin: "0 auto", padding: "32px 24px" } },
      view === "store" && React.createElement(
        "div",
        null,
        React.createElement(
          "div",
          { style: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "16px", marginBottom: "28px" } },
          React.createElement(
            "div",
            { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
            categories.map((cat) =>
              React.createElement("button", {
                key: cat,
                onClick: () => setCategory(cat),
                style: { padding: "8px 16px", borderRadius: "20px", border: "1px solid #334155", background: category === cat ? "#38bdf8" : "#1e293b", color: category === cat ? "#0f172a" : "#e2e8f0", fontWeight: 600, cursor: "pointer" }
              }, cat)
            )
          ),
          React.createElement("input", {
            type: "text",
            placeholder: "Search gear...",
            value: search,
            onChange: (e) => setSearch(e.target.value),
            style: { padding: "8px 16px", borderRadius: "8px", border: "1px solid #334155", background: "#1e293b", color: "#f8fafc", minWidth: "240px" }
          })
        ),
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))", gap: "24px" } },
          filteredProducts.map((product) =>
            React.createElement(
              "div",
              { key: product._id, style: { background: "#1e293b", borderRadius: "14px", padding: "22px", border: "1px solid #334155", display: "flex", flexDirection: "column", justifyContent: "space-between" } },
              React.createElement(
                "div",
                null,
                React.createElement("span", { style: { fontSize: "12px", color: "#38bdf8", fontWeight: 600 } }, product.category),
                React.createElement("h3", { style: { margin: "8px 0", fontSize: "18px" } }, product.name),
                React.createElement("p", { style: { margin: "0 0 18px", fontSize: "14px", color: "#94a3b8" } }, product.description)
              ),
              React.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "12px", borderTop: "1px solid #334155" } },
                React.createElement("span", { style: { fontSize: "20px", fontWeight: 700 } }, "$" + product.price),
                React.createElement("button", { onClick: () => addToCart(product), style: { background: "#38bdf8", color: "#0f172a", border: "none", padding: "9px 16px", borderRadius: "8px", fontWeight: 700, cursor: "pointer" } }, "Add to Cart")
              )
            )
          )
        )
      ),
      view === "cart" && React.createElement(
        "div",
        { style: { maxWidth: "700px", margin: "0 auto", background: "#1e293b", padding: "28px", borderRadius: "14px", border: "1px solid #334155" } },
        React.createElement("h2", { style: { marginTop: 0 } }, "Your Shopping Cart"),
        cart.length === 0
          ? React.createElement("p", { style: { color: "#94a3b8" } }, "Your cart is empty.")
          : React.createElement(
              "div",
              null,
              cart.map((item) =>
                React.createElement(
                  "div",
                  { key: item._id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #334155" } },
                  React.createElement("div", null, React.createElement("strong", null, item.name + " (x" + item.qty + ")")),
                  React.createElement(
                    "div",
                    { style: { display: "flex", alignItems: "center", gap: "12px" } },
                    React.createElement("strong", null, "$" + (item.price * item.qty)),
                    React.createElement("button", { onClick: () => removeFromCart(item._id), style: { background: "#ef4444", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer" } }, "Remove")
                  )
                )
              ),
              React.createElement("h3", { style: { textAlign: "right", color: "#38bdf8" } }, "Total: $" + totalAmount),
              React.createElement(
                "form",
                { onSubmit: handleCheckout, style: { display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" } },
                React.createElement("input", { required: true, placeholder: "Full Name", value: customerName, onChange: (e) => setCustomerName(e.target.value), style: inputStyle }),
                React.createElement("input", { required: true, type: "email", placeholder: "Email Address", value: email, onChange: (e) => setEmail(e.target.value), style: inputStyle }),
                React.createElement("button", { type: "submit", style: { background: "#10b981", color: "#064e3b", border: "none", padding: "12px", borderRadius: "8px", fontWeight: 700, fontSize: "16px", cursor: "pointer" } }, "Complete Order ($" + totalAmount + ")")
              )
            )
      ),
      view === "orders" && React.createElement(
        "div",
        { style: { maxWidth: "800px", margin: "0 auto" } },
        React.createElement("h2", null, "Order History (Persisted in MongoDB)"),
        orders.length === 0
          ? React.createElement("p", { style: { color: "#94a3b8" } }, "No orders placed yet.")
          : orders.map((ord) =>
              React.createElement(
                "div",
                { key: ord._id, style: { background: "#1e293b", padding: "20px", borderRadius: "12px", border: "1px solid #334155", marginBottom: "16px" } },
                React.createElement("strong", null, "Order #" + ord._id.slice(-6).toUpperCase() + " — " + ord.customerName + " (" + ord.status + ")"),
                React.createElement("p", { style: { color: "#94a3b8", margin: "8px 0" } }, ord.items.map((i) => i.name + " (x" + i.qty + ")").join(", ")),
                React.createElement("strong", { style: { color: "#38bdf8" } }, "Total Paid: $" + ord.totalAmount)
              )
            )
      )
    )
  );
}
