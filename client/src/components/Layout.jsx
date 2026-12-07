import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const NAV = [
  { to: "/dashboard", icon: "🏠", label: "Dashboard" },
  { to: "/products", icon: "📦", label: "Products" },
  { to: "/suppliers", icon: "🚚", label: "Suppliers" },
  { to: "/inventory", icon: "🏪", label: "Inventory" },
  { to: "/orders", icon: "🧾", label: "Orders" },
  { to: "/reports", icon: "📊", label: "Reports" },
  { to: "/ai-assistant", icon: "🤖", label: "AI Assistant" },
];

export default function Layout({ children }) {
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
