import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, money } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";

const LOW_LIMIT = 10; // same threshold the backend uses for low stock

export default function Reports() {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [p, i] = await Promise.all([api.get("/products"), api.get("/inventory")]);
        setProducts(p.products || []);
        setInventory(i.inventory || []);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const ins = inventory.filter((m) => m.movementType === "IN");
    const outs = inventory.filter((m) => m.movementType === "OUT");
    const sum = (arr) => arr.reduce((s, m) => s + (m.quantity || 0), 0);

    // per-product movement
    const byProduct = {};
    for (const m of inventory) {
      const key = m.product?._id;
      if (!key) continue;
      byProduct[key] ||= { name: m.product.name, in: 0, out: 0 };
      byProduct[key][m.movementType === "IN" ? "in" : "out"] += m.quantity || 0;
    }

    // per-supplier supplied quantity (stock IN with a supplier)
    const bySupplier = {};
    for (const m of ins) {
      const name = m.supplier?.supplierName;
      if (!name) continue;
      bySupplier[name] ||= { name, count: 0, qty: 0 };
      bySupplier[name].count += 1;
      bySupplier[name].qty += m.quantity || 0;
    }

    return {
      totalIn: sum(ins),
      totalOut: sum(outs),
      inCount: ins.length,
      outCount: outs.length,
      byProduct: Object.values(byProduct),
      suppliers: Object.values(bySupplier),
      suppliedQty: Object.values(bySupplier).reduce((s, x) => s + x.qty, 0),
    };
  }, [inventory]);

  const max = Math.max(1, ...stats.byProduct.flatMap((r) => [r.in, r.out]));
  const low = products.filter((p) => p.quantity < LOW_LIMIT);
  const statusOf = (p) => (p.quantity === 0 ? ["Out of Stock", "outofstock"] : p.quantity < LOW_LIMIT ? ["Low Stock", "lowstock"] : ["Available", "available"]);

  return (
    <>
      <PageHeader title="Reports" />
      {error && <div className="error-box">{error}</div>}

      <div className="card">
        <div className="section-title">Inventory Movement</div>
        <div className="kpis">
          <div className="kpi green"><div className="l">Total Stock IN</div><div className="v">{stats.totalIn}</div></div>
          <div className="kpi orange"><div className="l">Total Stock OUT</div><div className="v">{stats.totalOut}</div></div>
          <div className="kpi cyan"><div className="l">IN Transactions</div><div className="v">{stats.inCount}</div></div>
          <div className="kpi violet"><div className="l">OUT Transactions</div><div className="v">{stats.outCount}</div></div>
        </div>

        <div className="legend">
          <span><i className="dot" style={{ background: "#16a34a" }} />Stock IN</span>
          <span><i className="dot" style={{ background: "#f97316" }} />Stock OUT</span>
        </div>

        {stats.byProduct.map((r) => (
          <div className="bar-row" key={r.name}>
            <div className="code">{r.name}</div>
            <div>
              <div className="bar-line"><div className="bar in" style={{ width: `${(r.in / max) * 94}%` }} />{r.in}</div>
              <div className="bar-line"><div className="bar out" style={{ width: `${(r.out / max) * 94}%` }} />{r.out}</div>
            </div>
          </div>
        ))}

        <Link to="/inventory"><button className="view-btn">View movement history</button></Link>
      </div>

      <div className="card">
        <div className="section-title">Stock Report (Table)</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Code</th><th>Category</th><th>Price</th><th>Available Quantity</th><th>Status</th></tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const [label, cls] = statusOf(p);
                return (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td className="code">{p.productCode}</td>
                    <td>{p.category}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.quantity}</td>
                    <td><span className={`badge ${cls}`}>{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="section-title">Low Stock (Tiles)</div>
        {low.length === 0 && <p className="sub">All products have sufficient stock.</p>}
        <div className="tiles">
          {low.map((p) => (
            <div className="tile" key={p._id}>
              <div className="n">{p.quantity}</div>
              <div className="nm">{p.name}</div>
              <div className="cd">{p.productCode} | {p.category}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title">Supplier Report</div>
        <div className="note-box">
          Report date: {new Date().toLocaleDateString("en-GB").replace(/^0/, "")}. Total supplier: {stats.suppliers.length}.
          Total quantity supplied: {stats.suppliedQty}.
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Supplier</th><th>Stock IN Transactions</th><th>Quantity Supplied</th></tr>
            </thead>
            <tbody>
              {stats.suppliers.length === 0 && <tr><td className="empty" colSpan="3">No supplier data</td></tr>}
              {stats.suppliers.map((s) => (
                <tr key={s.name}><td>{s.name}</td><td>{s.count}</td><td>{s.qty}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
