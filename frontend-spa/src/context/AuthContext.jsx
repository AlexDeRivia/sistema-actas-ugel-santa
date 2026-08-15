import { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../api/endpoints/auth.api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState(""); 

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    const handleSessionExpired = (e) => {
      setUser((prevUser) => {
        if (prevUser === null) {
          return null;
        }
        setAuthNotice(e.detail?.message || "Tu sesión ha finalizado. Por favor, ingresa nuevamente.");
        return null;
      });
    };

    window.addEventListener("session-expired", handleSessionExpired);
    return () => window.removeEventListener("session-expired", handleSessionExpired);
  }, []);

  const checkSession = async () => {
    try {
      const { data } = await authApi.me();
      setUser(data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    await authApi.getCsrfCookie();
    const { data } = await authApi.login({ email, password });
    setUser(data.user);
    setAuthNotice("");
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const actualizarPerfil = async (datos) => {
    const { data } = await authApi.updateProfile(datos);
    setUser(data.user);
    return data.user;
  };

  const clearAuthNotice = () => setAuthNotice("");

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        actualizarPerfil,
        authNotice,
        setAuthNotice,   
        clearAuthNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}