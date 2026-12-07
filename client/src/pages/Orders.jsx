import { useEffect, useState } from "react";
import { api, fmtDateTime, money2 } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [itemsByOrder, setItemsByOrder] = useState({});
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      const [o, i] = await Promise.all([api.get("/orders"), api.get("/order-items")]);
      const grouped = {};
      for (const item of i.orderItems || []) {
        const oid = item.order?._id || item.order;
        (grouped[oid] ||= []).push(item);
      }
      setItemsByOrder(grouped);
      // latest first
      setOrders(
        [...(o.orders || [])].sort(
          (a, b) => new Date(b.orderDate || b.createdAt) - new Date(a.orderDate || a.createdAt)
        )
      );
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (order, status) => {
    if (!window.confirm(`${status === "Confirmed" ? "Confirm" : "Reject"} order ${order.orderNumber}?`)) return;
    setBusyId(order._id);
    setError("");
    try {
      await api.patch(`/orders/${order._id}`, { status });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const pending = orders.filter((o) => o.status === "Pending").length;

  return (
    <>
      <PageHeader
        title="Customer Orders"
        subtitle="Review the orders customers have placed and confirm or reject them."
        icon="🧾"
      />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Orders</h2>
            <p className="sub">Latest orders appear first.</p>
          </div>
          <span className="pending-pill">{pending} Pending</span>
        </div>

        {error && <div className="error-box">{error}</div>}

        <div className="table-wrap" style={{ border: "none" }}>
          <table className="orders-table">
            <thead>
              <tr>
                <th>#</th><th>Order ID</th><th>Customer</th><th>Date</th>
                <th>Products</th><th>Total</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && <tr><td className="empty" colSpan="8">No orders yet</td></tr>}
              {orders.map((o, idx) => {
                const items = itemsByOrder[o._id] || [];
                return (
                  <tr key={o._id}>
                    <td className="link">{idx + 1}</td>
                    <td className="strong">{o.orderNumber}</td>
                    <td>
                      <div>{o.customer?.name || "-"}</div>
                      <div className="small">{o.customer?.phone || ""}</div>
                    </td>
                    <td>{fmtDateTime(o.orderDate || o.createdAt)}</td>
                    <td>
                      {items.length === 0 && "-"}
                      {items.map((it) => (
                        <div className="line" key={it._id}>
                          <div className="strong">{it.productName || it.product?.name}</div>
                          <div className="small link">{money2(it.price)} × {it.quantity}</div>
                        </div>
                      ))}
                    </td>
                    <td>
                      {items.map((it) => (
                        <div className="strong line" key={it._id}>{money2(it.subtotal)}</div>
                      ))}
                      <div className="small strong">Order total: {money2(o.totalAmount)}</div>
                    </td>
                    <td><span className={`badge ${String(o.status).toLowerCase()}`}>{o.status}</span></td>
                    <td>
                      {o.status === "Pending" && (
                        <>
                          <button className="btn-confirm" disabled={busyId === o._id} onClick={() => setStatus(o, "Confirmed")}>Confirm</button>
                          <button className="btn-reject" disabled={busyId === o._id} onClick={() => setStatus(o, "Rejected")}>Reject</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
