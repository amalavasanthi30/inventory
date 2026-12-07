import { useEffect, useState } from "react";
import { api, fmtDateTime, money2 } from "../../api.js";
import PageHeader from "../../components/PageHeader.jsx";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get("/orders/my");
        setOrders(data.orders || []);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  return (
    <>
      <PageHeader title="My Orders" subtitle="Track all the orders you have placed." icon="🛍️" />

      <div className="card">
        <h2>Order History</h2>
        <p className="sub" style={{ marginBottom: 16 }}>Your latest orders appear first.</p>

        {error && <div className="error-box">{error}</div>}

        <div className="table-wrap" style={{ border: "none" }}>
          <table className="orders-table plain-head">
            <thead>
              <tr><th>#</th><th>Order ID</th><th>Date</th><th>Product</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 && <tr><td className="empty" colSpan="6">You have not placed any orders yet</td></tr>}
              {orders.map((o, idx) => (
                <tr key={o._id}>
                  <td>{idx + 1}</td>
                  <td className="strong">{o.orderNumber}</td>
                  <td>{fmtDateTime(o.orderDate || o.createdAt)}</td>
                  <td>
                    {(o.items || []).map((it) => (
                      <div className="line" key={it._id}>
                        <div>{it.productName}</div>
                        <div className="small">{money2(it.price)} × {it.quantity}</div>
                      </div>
                    ))}
                  </td>
                  <td>
                    {(o.items || []).map((it) => (
                      <div className="strong line" key={it._id}>{money2(it.subtotal)}</div>
                    ))}
                    <div className="small strong">Order total: {money2(o.totalAmount)}</div>
                  </td>
                  <td><span className={`badge ${String(o.status).toLowerCase()}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
