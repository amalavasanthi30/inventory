import { createContext, useContext, useState } from "react";
import { api, clearSession, getAdmin, getToken, setSession } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getToken());
  const [user, setUser] = useState(getAdmin());

  // Same login for admin and customer. The backend tells us which one it is (role).
  const login = async (email, password) => {
    const data = await api.post("/auth/login", { email, password });
    const profile = data.user || data.admin || {};
    setSession(data.token, profile);
    setToken(data.token);
    setUser(profile);
    return profile;
  };

  const logout = () => {
    clearSession();
    setToken(null);
    setUser({});
  };

  return (
    <AuthContext.Provider
      value={{ token, user, admin: user, role: user?.role || "Admin", login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// where each role lands after login
export const homeFor = (role) => (role === "Customer" ? "/customer/dashboard" : "/dashboard");
