import { useEffect, useState } from "react";
import { api, money } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Modal from "../components/Modal.jsx";

const EMPTY = { name: "", productCode: "", category: "", price: "", quantity: "", description: "", image: "" };

// Reads an image file, shrinks it (max 400px) and returns a small JPEG data URL
// so it fits in the product's `image` string field without any upload endpoint.
function fileToSmallDataUrl(file, max = 400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff"; // white behind transparent PNGs
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Works for full URLs, data URLs, "/images/x.jpg" and plain file names like "keyboard.jpg"
// (plain names are looked up in client/public). Shows 📦 if the picture can't load.
function Thumb({ image, name }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [image]);
  if (!image || failed) return <div className="thumb">📦</div>;
  const src = /^(https?:|data:|\/)/.test(image) ? image : `/${image}`;
  return (
    <div className="thumb">
      <img src={src} alt={name} onError={() => setFailed(true)} />
    </div>
  );
}

export default function Products() {
  const { admin } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null); // null = closed
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const data = await api.get("/products");
      setProducts(data.products || []);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditId(null); setForm(EMPTY); setError(""); };
  const openEdit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name, productCode: p.productCode, category: p.category,
      price: p.price, quantity: p.quantity, description: p.description || "", image: p.image || "",
    });
    setError("");
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
    try {
      if (editId) await api.put(`/products/${editId}`, body);
      else await api.post("/products", body);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await api.del(`/products/${p._id}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const q = search.toLowerCase();
  const shown = products.filter((p) =>
    [p.name, p.productCode, p.category].some((v) => (v || "").toLowerCase().includes(q))
  );
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const image = await fileToSmallDataUrl(file);
      setForm((f) => ({ ...f, image }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Products Management" subtitle="Manage all your inventory products" chip={`👤 ${admin?.name || "Admin"}`} />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Product List</h2>
            <p className="sub">View, add, edit and delete products</p>
          </div>
          <button className="btn-primary" onClick={openAdd}>+ Add Product</button>
        </div>

        {error && !form && <div className="error-box">{error}</div>}
        <input className="search" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Image</th><th>Product Name</th><th>Product Code</th>
                <th>Category</th><th>Price</th><th>Quantity</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td className="empty" colSpan="7">No products found</td></tr>}
              {shown.map((p) => (
                <tr key={p._id}>
                  <td>
                    <Thumb image={p.image} name={p.name} />
                  </td>
                  <td className="strong">{p.name}</td>
                  <td className="code">{p.productCode}</td>
                  <td>{p.category}</td>
                  <td className="price">{money(p.price)}</td>
                  <td>{p.quantity}</td>
                  <td>
                    <button className="btn-edit" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn-delete" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <Modal title={editId ? "Edit Product" : "Add Product"} className="product-modal" onClose={() => setForm(null)}>
          <form onSubmit={save}>
            {error && <div className="error-box">{error}</div>}
            <label>Product Name</label>
            <input value={form.name} onChange={set("name")} required />
            <label>Product Code</label>
            <input value={form.productCode} onChange={set("productCode")} required />
            <label>Category</label>
            <input value={form.category} onChange={set("category")} required />
            <label>Price</label>
            <input type="number" min="0" value={form.price} onChange={set("price")} required />
            <label>Quantity</label>
            <input type="number" min="0" value={form.quantity} onChange={set("quantity")} required />
            <label>Description</label>
            <textarea value={form.description} onChange={set("description")} />
            <label>Product Image</label>
            <input type="file" accept="image/*" onChange={pickImage} />
            {form.image && (
              <div className="img-preview">
                <img src={form.image} alt="Preview" />
                <button type="button" className="btn-delete" onClick={() => setForm({ ...form, image: "" })}>
                  Remove
                </button>
              </div>
            )}
            <div className="btns">
              <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Product"}</button>
              <button type="button" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
