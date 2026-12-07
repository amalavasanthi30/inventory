import { useEffect, useState } from "react";
import { api, fmtDate } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function Dashboard() {
  const { admin } = useAuth();
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStock, setLowStock] = useState(0);
  const [movements, setMovements] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [p, s, l, i] = await Promise.all([
          api.get("/products"),
          api.get("/suppliers"),
          api.get("/products/low-stock"),
          api.get("/inventory"),
        ]);
        setProducts(p.products || []);
        setSuppliers(s.suppliers || []);
        setLowStock(l.totalLowStockProducts || 0);
        const sorted = [...(i.inventory || [])].sort(
          (a, b) => new Date(b.movementDate || b.createdAt) - new Date(a.movementDate || a.createdAt)
        );
        setMovements(sorted.slice(0, 5));
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  const totalQty = products.reduce((sum, p) => sum + (p.quantity || 0), 0);
  const name = admin?.name || "Admin";

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle={`Welcome back, ${name}!`} chip={`👤 ${name}`} />
      {error && <div className="error-box">{error}</div>}

      <div className="stats">
        <div className="stat blue">
          <div className="icon">📦</div>
          <div className="label">Total Products</div>
          <div className="value">{products.length}</div>
        </div>
        <div className="stat teal">
          <div className="icon">🏢</div>
          <div className="label">Total Suppliers</div>
          <div className="value">{suppliers.length}</div>
        </div>
        <div className="stat amber">
          <div className="icon">⚠️</div>
          <div className="label">Low Stock Items</div>
          <div className="value">{lowStock}</div>
        </div>
        <div className="stat purple">
          <div className="icon">📊</div>
          <div className="label">Total Stock Quantity</div>
          <div className="value">{totalQty}</div>
        </div>
      </div>

      <div className="overview">
        <div>
          <h2>Inventory Overview</h2>
          <p>Manage products, suppliers, stock transactions and users from one place.</p>
        </div>
        <div className="art">📒</div>
      </div>

      <div className="card">
        <h2>Recent Inventory Movements</h2>
        <p className="sub" style={{ marginBottom: 16 }}>Latest stock IN and OUT transactions</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Product Code</th>
                <th>Movement</th>
                <th>Quantity</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {movements.length === 0 && (
                <tr><td className="empty" colSpan="5">No movements yet</td></tr>
              )}
              {movements.map((m) => (
                <tr key={m._id}>
                  <td className="strong">{m.product?.name || "-"}</td>
                  <td className="dim">{m.product?.productCode || "-"}</td>
                  <td>{m.movementType}</td>
                  <td className="strong">{m.quantity}</td>
                  <td>{fmtDate(m.movementDate || m.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
