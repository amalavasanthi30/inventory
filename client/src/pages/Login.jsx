import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { homeFor, useAuth } from "../AuthContext.jsx";
import { WarehouseBackground, WarehouseBanner } from "../components/Warehouse.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      // admin -> admin dashboard, customer -> customer dashboard
      navigate(homeFor(user.role), { replace: true });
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
        <h3>Welcome Back!</h3>
        <p className="hint">Please login to your account</p>

        {location.state?.registered && (
          <div className="success-box">Registration successful! Please login.</div>
        )}
        {error && <div className="error-box">{error}</div>}

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="submit" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <div className="foot">
          New customer? <Link to="/register">Register here</Link>
        </div>
      </form>
    </div>
  );
}
