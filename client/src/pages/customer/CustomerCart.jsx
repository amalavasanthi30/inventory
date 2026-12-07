import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, money2 } from "../../api.js";
import { useCart } from "../../CartContext.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import ProductImage from "../../components/ProductImage.jsx";

export default function CustomerCart() {
  const cart = useCart();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const checkout = async () => {
    setError("");
    setPlacing(true);
    try {
      await api.post("/orders", {
        items: cart.items.map((i) => ({ productId: i._id, quantity: i.quantity })),
      });
      cart.clear();
      navigate("/customer/orders");
    } catch (e) {
      setError(e.message);
    } finally {
      setPlacing(false);
    }
  };

  const empty = cart.items.length === 0;

  return (
    <>
      <PageHeader title="My Cart 🛒" subtitle="Review your selected products." icon="🛍️" />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Cart Items</h2>
            <p className="sub">Manage your selected products.</p>
          </div>
          <span className="pending-pill">{cart.count} Items</span>
        </div>

        {error && <div className="error-box">{error}</div>}

        {empty ? (
          <div className="cart-empty">
            <div className="big">🛒</div>
            <h3>Your Cart is Empty</h3>
            <p>Add products from the Products page.</p>
            <Link to="/customer/products">Explore Products</Link>
          </div>
        ) : (
          <div className="table-wrap" style={{ border: "none" }}>
            <table className="orders-table">
              <thead>
                <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                {cart.items.map((i) => (
                  <tr key={i._id}>
                    <td>
                      <div className="cart-prod">
                        <div className="thumb"><ProductImage image={i.image} name={i.name} /></div>
                        <div>
                          <div className="strong">{i.name}</div>
                          <div className="small">{i.productCode}</div>
                        </div>
                      </div>
                    </td>
                    <td>{money2(i.price)}</td>
                    <td>
                      <div className="qty">
                        <button type="button" onClick={() => cart.setQty(i._id, i.quantity - 1)}>−</button>
                        <span>{i.quantity}</span>
                        <button type="button" onClick={() => cart.setQty(i._id, i.quantity + 1)}>+</button>
                      </div>
                    </td>
                    <td className="strong">{money2(i.price * i.quantity)}</td>
                    <td><button className="btn-delete" onClick={() => cart.remove(i._id)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="cart-total">
          <div className="row">
            <span>Total Amount</span>
            <strong>{money2(cart.total)}</strong>
          </div>
          <button disabled={empty || placing} onClick={checkout}>
            {placing ? "Placing order..." : "Proceed to Checkout →"}
          </button>
        </div>
      </div>
    </>
  );
}
