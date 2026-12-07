import { useEffect, useState } from "react";
import { api, fmtDate } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Modal from "../components/Modal.jsx";

export default function Inventory() {
  const [rows, setRows] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [modal, setModal] = useState(null); // "in" | "out" | null
  const [inForm, setInForm] = useState({ productId: "", supplierId: "", quantity: "", notes: "" });
  const [outForm, setOutForm] = useState({ orderId: "", orderItemId: "", quantity: "", notes: "" });
  const [confirmed, setConfirmed] = useState([]);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [i, o, p, s] = await Promise.all([
        api.get("/inventory"),
        api.get("/orders"),
        api.get("/products"),
        api.get("/suppliers"),
      ]);
      const sorted = [...(i.inventory || [])].sort(
        (a, b) => new Date(b.movementDate || b.createdAt) - new Date(a.movementDate || a.createdAt)
      );
      setRows(sorted);
      setOrders(o.orders || []);
      setProducts(p.products || []);
      setSuppliers(s.suppliers || []);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => { load(); }, []);

  const customerOf = (inv) => {
    const id = inv.order?._id || inv.order;
    return orders.find((o) => o._id === id)?.customer?.name || "-";
  };

  const openIn = () => {
    setInForm({ productId: "", supplierId: "", quantity: "", notes: "" });
    setModalError("");
    setModal("in");
  };

  const openOut = async () => {
    setOutForm({ orderId: "", orderItemId: "", quantity: "", notes: "" });
    setModalError("");
    setModal("out");
    try {
      const data = await api.get("/inventory/confirmed-orders");
      setConfirmed(data.orders || []);
    } catch (e) {
      setModalError(e.message);
    }
  };

  const submitIn = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      await api.post("/inventory/stock-in", {
        productId: inForm.productId,
        supplierId: inForm.supplierId || undefined,
        quantity: Number(inForm.quantity),
        notes: inForm.notes,
      });
      setModal(null);
      load();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const submitOut = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      await api.post("/inventory/stock-out", {
        orderId: outForm.orderId,
        orderItemId: outForm.orderItemId,
        quantity: Number(outForm.quantity),
        notes: outForm.notes,
      });
      setModal(null);
      load();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const selectedOrder = confirmed.find((o) => o.orderId === outForm.orderId);

  const pickOrder = (orderId) => setOutForm({ ...outForm, orderId, orderItemId: "", quantity: "" });
  const pickItem = (orderItemId) => {
    const item = selectedOrder?.items.find((i) => i._id === orderItemId);
    // Backend requires Stock OUT quantity to equal the ordered quantity, so prefill it
    setOutForm({ ...outForm, orderItemId, quantity: item ? String(item.requestedQuantity) : "" });
  };

  const q = search.toLowerCase();
  const shown = rows.filter((r) =>
    [r.product?.name, r.product?.productCode, r.movementType].some((v) => (v || "").toLowerCase().includes(q))
  );

  return (
    <>
      <PageHeader title="Inventory Management" />

      <div className="action-row">
        <button className="btn-in" onClick={openIn}>+ Stock IN</button>
        <button className="btn-out" onClick={openOut}>- Stock OUT</button>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 14 }}>Inventory History</h2>
        {error && <div className="error-box">{error}</div>}
        <input className="search" placeholder="Search product, code or movement type..." value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th><th>Product Code</th><th>Movement</th><th>Quantity</th>
                <th>Supplier</th><th>Customer</th><th>Order ID</th><th>Notes</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td className="empty" colSpan="9">No inventory records</td></tr>}
              {shown.map((r) => (
                <tr key={r._id}>
                  <td className="strong">{r.product?.name || "-"}</td>
                  <td className="dim">{r.product?.productCode || "-"}</td>
                  <td>
                    <span className={`badge ${r.movementType === "IN" ? "in" : "out"}`}>{r.movementType}</span>
                  </td>
                  <td className="strong">{r.quantity}</td>
                  <td>{r.supplier?.supplierName || "-"}</td>
                  <td>{r.movementType === "OUT" ? customerOf(r) : "-"}</td>
                  <td>{r.order?.orderNumber || "-"}</td>
                  <td>{r.notes || "-"}</td>
                  <td className="dim">{fmtDate(r.movementDate || r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "in" && (
        <Modal title="Stock IN" onClose={() => setModal(null)}>
          <form onSubmit={submitIn}>
            {modalError && <div className="error-box">{modalError}</div>}
            <label>Product</label>
            <select value={inForm.productId} onChange={(e) => setInForm({ ...inForm, productId: e.target.value })} required>
              <option value="">Select Product</option>
              {products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.productCode})</option>)}
            </select>
            <label>Supplier</label>
            <select value={inForm.supplierId} onChange={(e) => setInForm({ ...inForm, supplierId: e.target.value })}>
              <option value="">Select Supplier</option>
              {suppliers.map((s) => <option key={s._id} value={s._id}>{s.supplierName}</option>)}
            </select>
            <label>Quantity</label>
            <input type="number" min="1" step="1" value={inForm.quantity} onChange={(e) => setInForm({ ...inForm, quantity: e.target.value })} required />
            <label>Notes</label>
            <textarea value={inForm.notes} onChange={(e) => setInForm({ ...inForm, notes: e.target.value })} />
            <div className="btns">
              <button type="submit" disabled={saving}>{saving ? "Adding..." : "Add Stock"}</button>
              <button type="button" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "out" && (
        <Modal title="Stock OUT" onClose={() => setModal(null)}>
          <form onSubmit={submitOut}>
            {modalError && <div className="error-box">{modalError}</div>}
            <label>Confirmed Order</label>
            <select value={outForm.orderId} onChange={(e) => pickOrder(e.target.value)} required>
              <option value="">Select Confirmed Order</option>
              {confirmed.map((o) => (
                <option key={o.orderId} value={o.orderId}>
                  {o.orderNumber} - {o.customer?.name}
                </option>
              ))}
            </select>
            <label>Product</label>
            <select value={outForm.orderItemId} onChange={(e) => pickItem(e.target.value)} disabled={!selectedOrder} required>
              <option value="">{selectedOrder ? "Select Product" : "Select Order First"}</option>
              {selectedOrder?.items.map((i) => (
                <option key={i._id} value={i._id}>
                  {i.productName} (Ordered: {i.requestedQuantity}, Available: {i.availableQuantity})
                </option>
              ))}
            </select>
            <label>Quantity</label>
            <input type="number" min="1" step="1" value={outForm.quantity} onChange={(e) => setOutForm({ ...outForm, quantity: e.target.value })} required />
            <label>Notes</label>
            <textarea value={outForm.notes} onChange={(e) => setOutForm({ ...outForm, notes: e.target.value })} />
            <div className="btns">
              <button type="submit" disabled={saving}>{saving ? "Removing..." : "Remove Stock"}</button>
              <button type="button" onClick={() => setModal(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
