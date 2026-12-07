import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const NAV = [
  { to: "/customer/dashboard", icon: "🏠", label: "Dashboard" },
  { to: "/customer/products", icon: "📦", label: "Products" },
  { to: "/customer/cart", icon: "🛒", label: "My Cart" },
  { to: "/customer/orders", icon: "🧾", label: "My Orders" },
];

export default function CustomerLayout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">📦 Inventory</div>
        <nav className="nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? "active" : "")}>
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <button className="logout" onClick={handleLogout}>
          🚪 Logout
        </button>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
