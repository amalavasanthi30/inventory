import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import { useAuth } from "../../AuthContext.jsx";

// 🖼️ The emoji icons below are placeholders. To use your own pictures, replace e.g.
//    <span className="cust-emoji">👋</span>  with  <img src="/images/wave.png" alt="" />
//    (put the picture files in client/public/images/).
export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [productCount, setProductCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [o, p] = await Promise.all([api.get("/orders/my"), api.get("/products")]);
        setOrders(o.orders || []);
        setProductCount((p.products || []).length);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  const pending = orders.filter((o) => o.status === "Pending").length;
  const completed = orders.filter((o) => o.status === "Delivered").length;

  return (
    <>
      <header className="page-header welcome">
        <div>
          <h1>Welcome, {user?.name || "Customer"}!</h1>
          <p>Welcome to your Inventory Customer Portal.</p>
        </div>
        <span className="welcome-icon"><span className="cust-emoji">👋</span></span>
      </header>

      {error && <div className="error-box">{error}</div>}

      <div className="stats">
        <div className="cstat blue">
          <div className="icon">🛒</div>
          <div className="label">Total Orders</div>
          <div className="value">{orders.length}</div>
          <div className="hint">Your overall orders</div>
        </div>
        <div className="cstat amber">
          <div className="icon">⏳</div>
          <div className="label">Pending Orders</div>
          <div className="value">{pending}</div>
          <div className="hint">Orders waiting for processing</div>
        </div>
        <div className="cstat green">
          <div className="icon">✅</div>
          <div className="label">Completed Orders</div>
          <div className="value">{completed}</div>
          <div className="hint">Successfully delivered orders</div>
        </div>
        <div className="cstat purple">
          <div className="icon">📦</div>
          <div className="label">Available Products</div>
          <div className="value">{productCount}</div>
          <div className="hint">Explore our products</div>
        </div>
      </div>

      <h3 className="quick-title">Quick Actions</h3>
      <div className="quick-grid">
        <div className="quick-card" onClick={() => navigate("/customer/products")}>
          <div className="q-icon"><span className="cust-emoji">🛍️</span></div>
          <div className="q-title">Browse Products</div>
          <div className="q-sub">Explore and purchase products</div>
        </div>
        <div className="quick-card" onClick={() => navigate("/customer/orders")}>
          <div className="q-icon"><span className="cust-emoji">📋</span></div>
          <div className="q-title">View My Orders</div>
          <div className="q-sub">Track your order history</div>
        </div>
      </div>

      <div className="shop-banner">
        <div>
          <h2>Happy Shopping!</h2>
          <p>Discover your favourite products and enjoy shopping with us.</p>
          <button onClick={() => navigate("/customer/products")}>Shop Now</button>
        </div>
        <div className="banner-icons">
          <span className="cust-emoji">🛍️</span>
          <span className="cust-emoji">🛒</span>
          <span className="cust-emoji">🎁</span>
        </div>
      </div>
    </>
  );
}
