import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { WarehouseBackground, WarehouseBanner } from "../components/Warehouse.jsx";

const EMPTY = { name: "", email: "", phone: "", address: "", password: "", confirm: "" };

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    if (form.password !== form.confirm) return setError("Passwords do not match");

    setLoading(true);
    try {
      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        password: form.password,
      });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <WarehouseBackground />
      <form className="login-card" onSubmit={submit}>
        <WarehouseBanner />
        <div className="title">📦 Inventory Management</div>
        <h3>Create Account</h3>
        <p className="hint">Register as a new customer</p>

        {error && <div className="error-box">{error}</div>}

        <label>Full Name</label>
        <input placeholder="Enter your name" value={form.name} onChange={set("name")} required />
        <label>Email Address</label>
        <input type="email" placeholder="Enter your email" value={form.email} onChange={set("email")} required />
        <label>Phone Number</label>
        <input placeholder="Enter your phone number" value={form.phone} onChange={set("phone")} required />
        <label>Address</label>
        <input placeholder="Enter your address" value={form.address} onChange={set("address")} required />
        <label>Password</label>
        <input type="password" placeholder="At least 6 characters" value={form.password} onChange={set("password")} required />
        <label>Confirm Password</label>
        <input type="password" placeholder="Re-enter your password" value={form.confirm} onChange={set("confirm")} required />

        <button className="submit" type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>
        <div className="foot">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </form>
    </div>
  );
}
