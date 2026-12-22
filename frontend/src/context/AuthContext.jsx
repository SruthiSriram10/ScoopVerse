import { createContext, useContext, useEffect, useState } from "react";
import {
  getSession,
  loginUser,
  registerUser,
  logoutUser,
  subscribe
} from "../services/store.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSession());

  // Keep the user (and their points) fresh whenever the store changes.
  useEffect(() => subscribe(() => setUser(getSession())), []);

  const login = async (credentials) => {
    const loggedIn = await loginUser(credentials);
    setUser(loggedIn);
    return loggedIn;
  };
  const register = async (details) => {
    const created = await registerUser(details);
    setUser(created);
    return created;
  };
  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
