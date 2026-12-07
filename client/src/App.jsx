import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { homeFor, useAuth } from "./AuthContext.jsx";
import { CartProvider } from "./CartContext.jsx";
import Layout from "./components/Layout.jsx";
import CustomerLayout from "./components/CustomerLayout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Suppliers from "./pages/Suppliers.jsx";
import Inventory from "./pages/Inventory.jsx";
import Orders from "./pages/Orders.jsx";
import Reports from "./pages/Reports.jsx";
import AIAssistant from "./pages/AIAssistant.jsx";
import CustomerDashboard from "./pages/customer/CustomerDashboard.jsx";
import CustomerProducts from "./pages/customer/CustomerProducts.jsx";
import CustomerCart from "./pages/customer/CustomerCart.jsx";
import CustomerOrders from "./pages/customer/CustomerOrders.jsx";

// Admin pages: must be logged in as admin
function Protected({ children }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (role === "Customer") return <Navigate to="/customer/dashboard" replace />;
  return <Layout>{children}</Layout>;
}

// Customer pages: must be logged in as customer
function CustomerRoute() {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (role !== "Customer") return <Navigate to="/dashboard" replace />;
  return (
    <CartProvider>
      <CustomerLayout>
        <Outlet />
      </CustomerLayout>
    </CartProvider>
  );
}

export default function App() {
  const { token, role } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to={homeFor(role)} replace /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to={homeFor(role)} replace /> : <Register />} />

      {/* admin */}
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/products" element={<Protected><Products /></Protected>} />
      <Route path="/suppliers" element={<Protected><Suppliers /></Protected>} />
      <Route path="/inventory" element={<Protected><Inventory /></Protected>} />
      <Route path="/orders" element={<Protected><Orders /></Protected>} />
      <Route path="/reports" element={<Protected><Reports /></Protected>} />
      <Route path="/ai-assistant" element={<Protected><AIAssistant /></Protected>} />

      {/* customer */}
      <Route element={<CustomerRoute />}>
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/products" element={<CustomerProducts />} />
        <Route path="/customer/cart" element={<CustomerCart />} />
        <Route path="/customer/orders" element={<CustomerOrders />} />
      </Route>

      <Route path="*" element={<Navigate to={token ? homeFor(role) : "/login"} replace />} />
    </Routes>
  );
}
