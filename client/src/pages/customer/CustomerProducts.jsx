import { useEffect, useState } from "react";
import { api, money2 } from "../../api.js";
import { useCart } from "../../CartContext.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import ProductImage from "../../components/ProductImage.jsx";

export default function CustomerProducts() {
  const cart = useCart();
  const [products, setProducts] = useState([]);
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [applied, setApplied] = useState({ text: "", category: "" });
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get("/products");
        setProducts(data.products || []);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];

  const search = (e) => {
    e.preventDefault();
    setApplied({ text: text.trim().toLowerCase(), category });
  };

  const shown = products.filter((p) => {
    const matchText =
      !applied.text ||
      p.name.toLowerCase().includes(applied.text) ||
      p.productCode.toLowerCase().includes(applied.text);
    const matchCat = !applied.category || p.category === applied.category;
    return matchText && matchCat;
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  const addToCart = (p) => {
    const result = cart.add(p);
    showToast(result === "max" ? `Only ${p.quantity} available for ${p.name}` : `${p.name} added to cart`);
  };

  return (
    <>
      <PageHeader title="Explore Products" subtitle="Find the products you are looking for." icon="🛍️" />

      <form className="filter-card" onSubmit={search}>
        <input
          placeholder="Search products by name or code..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit">Search</button>
      </form>

      {error && <div className="error-box">{error}</div>}
      <span className="count-pill">Showing {shown.length} products</span>

      <div className="product-grid">
        {shown.map((p) => {
          const out = p.quantity <= 0;
          return (
            <div className="pcard" key={p._id}>
              <div className="pimg"><ProductImage image={p.image} name={p.name} /></div>
              <div className="pbody">
                <h4>{p.name}</h4>
                <div className="pcat">{p.category}</div>
                <div className="pcode">Product Code: {p.productCode}</div>
                <div className="pprice">{money2(p.price)}</div>
                <div className={out ? "pstock out" : "pstock"}>
                  {out ? "✕ Out of Stock" : `✓ In Stock (${p.quantity})`}
                </div>
                <div className="pdesc">{p.description}</div>
                <button className="add-cart" disabled={out} onClick={() => addToCart(p)}>
                  🛒 Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {shown.length === 0 && !error && <p className="sub" style={{ marginTop: 20 }}>No products found.</p>}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
