import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Modal from "../components/Modal.jsx";

const EMPTY = { supplierName: "", contactPerson: "", email: "", phone: "", address: "" };

export default function Suppliers() {
  const { admin } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const data = await api.get("/suppliers");
      setSuppliers(data.suppliers || []);
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditId(null); setForm(EMPTY); setError(""); };
  const openEdit = (s) => {
    setEditId(s._id);
    setForm({
      supplierName: s.supplierName, contactPerson: s.contactPerson,
      email: s.email, phone: s.phone, address: s.address,
    });
    setError("");
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editId) await api.put(`/suppliers/${editId}`, form);
      else await api.post("/suppliers", form);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete "${s.supplierName}"?`)) return;
    try {
      await api.del(`/suppliers/${s._id}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const q = search.toLowerCase();
  const shown = suppliers.filter((s) =>
    [s.supplierName, s.contactPerson, s.email, s.phone, s.address].some((v) => (v || "").toLowerCase().includes(q))
  );
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <PageHeader title="Suppliers Management" subtitle="Manage your suppliers and supplier information" chip={`👤 ${admin?.name || "Admin"}`} />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Supplier List</h2>
            <p className="sub">View, add, edit and delete suppliers</p>
          </div>
          <button className="btn-primary" onClick={openAdd}>+ Add Supplier</button>
        </div>

        {error && !form && <div className="error-box">{error}</div>}
        <input className="search" placeholder="Search suppliers..." value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Supplier Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td className="empty" colSpan="5">No suppliers found</td></tr>}
              {shown.map((s) => (
                <tr key={s._id}>
                  <td className="strong">{s.supplierName}</td>
                  <td className="link">{s.email}</td>
                  <td>{s.phone}</td>
                  <td className="dim">{s.address}</td>
                  <td>
                    <button className="btn-edit" onClick={() => openEdit(s)}>Edit</button>
                    <button className="btn-delete" onClick={() => remove(s)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <Modal title={editId ? "Edit Supplier" : "Add Supplier"} onClose={() => setForm(null)}>
          <form onSubmit={save}>
            {error && <div className="error-box">{error}</div>}
            <label>Supplier Name</label>
            <input value={form.supplierName} onChange={set("supplierName")} required />
            <label>Contact Person</label>
            <input value={form.contactPerson} onChange={set("contactPerson")} required />
            <label>Email</label>
            <input type="email" value={form.email} onChange={set("email")} required />
            <label>Phone</label>
            <input value={form.phone} onChange={set("phone")} required />
            <label>Address</label>
            <textarea value={form.address} onChange={set("address")} required />
            <div className="btns">
              <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
              <button type="button" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
