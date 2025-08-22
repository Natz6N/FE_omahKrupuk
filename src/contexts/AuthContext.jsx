import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback } from "react";
import { apiService } from "../services/apiService";
const getStoredUser = () => {
  try {
    const user = localStorage.getItem("user");

    // Hindari parse "undefined" atau string kosong
    if (!user || user === "undefined" || user === "null") {
      localStorage.removeItem("user");
      return null;
    }

    return JSON.parse(user);
  } catch (error) {
    console.error("Error parsing stored user:", error);
    localStorage.removeItem("user"); // hapus data corrupt
    return null;
  }
};

/** ---------- Safe Storage Utilities ---------- */
const safeJSONParse = (raw, fallback = null) => {
  if (raw == null || raw === "" || raw === "undefined" || raw === "null") return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const storage = {
  get(key, fallback = null) {
    try {
      return localStorage.getItem(key) ?? null;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
  // read typed
  getJSON(key, fallback = null) {
    return safeJSONParse(this.get(key), fallback);
  },
};

/** ---------- Initial State via init fn (hindari crash saat SSR/test) ---------- */
const initState = () => {
  const token = storage.get("token", null);
  const user = storage.getJSON("user", null);
  return {
    user: user && typeof user === "object" ? user : null,
    token: typeof token === "string" && token.length ? token : null,
    loading: true,
    error: null,
  };
};

const AuthContext = createContext(null);

/** ---------- Reducer ---------- */
function authReducer(state, action) {
  switch (action.type) {
    case "LOGIN_START":
      return { ...state, loading: true, error: null };
    case "LOGIN_SUCCESS": {
      const { user, token } = action.payload || {};
      // persist safely
      storage.set("user", JSON.stringify(user ?? null));
      storage.set("token", token ?? "");
      return { ...state, user: user ?? null, token: token ?? null, loading: false, error: null };
    }
    case "LOGIN_FAILURE":
      return { ...state, user: null, token: null, loading: false, error: action.payload ?? "Login gagal" };
    case "SET_USER": {
      const user = action.payload ?? null;
      storage.set("user", JSON.stringify(user));
      return { ...state, user, loading: false };
    }
    case "SET_TOKEN": {
      const token = action.payload ?? null;
      if (token) storage.set("token", token);
      else storage.remove("token");
      return { ...state, token };
    }
    case "LOGOUT":
      storage.remove("user");
      storage.remove("token");
      return { user: null, token: null, loading: false, error: null };
    case "SET_LOADING":
      return { ...state, loading: !!action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, undefined, initState);
  const tokenRef = useRef(state.token);

  /** ---------- Keep axios header in sync ---------- */
  const applyAxiosAuth = useCallback((token) => {
    if (token) {
      apiService.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete apiService.defaults.headers.common["Authorization"];
    }
  }, []);

  useEffect(() => {
    tokenRef.current = state.token;
    applyAxiosAuth(state.token);
  }, [state.token, applyAxiosAuth]);

  /** ---------- Login ---------- */
  const login = async (email, password) => {
    try {
      dispatch({ type: "LOGIN_START" });
      const response = await apiService.post("/auth/login", { email, password });
      const { access_token, user } = response.data?.data ?? {};
      dispatch({ type: "LOGIN_SUCCESS", payload: { user, token: access_token } });
      return { success: true };
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Login gagal";
      dispatch({ type: "LOGIN_FAILURE", payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  /** ---------- Logout (selalu aman) ---------- */
  const logout = async () => {
    try {
      if (tokenRef.current) await apiService.post("/auth/logout");
    } catch (err) {
      // jangan gagalkan logout lokal hanya karena API gagal
      console.warn("Logout error (ignored):", err?.message || err);
    } finally {
      dispatch({ type: "LOGOUT" });
    }
  };

  /** ---------- Check Auth on mount ---------- */
  const checkAuth = useCallback(async () => {
    const token = storage.get("token", null);
    if (!token) {
      dispatch({ type: "SET_LOADING", payload: false });
      return;
    }
    try {
      applyAxiosAuth(token);
      const response = await apiService.get("/auth/me");
      const user = response.data?.data?.user ?? response.data?.user ?? null;
      // Jika response tidak valid, paksa logout
      if (!user || typeof user !== "object") throw new Error("Invalid /auth/me response");
      dispatch({ type: "SET_USER", payload: user });
      dispatch({ type: "SET_TOKEN", payload: token });
    } catch (error) {
      // Token invalid/expired -> clear
      dispatch({ type: "LOGOUT" });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [applyAxiosAuth]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /** ---------- Sync antar tab ---------- */
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "token" || e.key === "user") {
        // Jika data corrupt/diubah, re-check untuk konsistensi
        checkAuth();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [checkAuth]);

  /** ---------- Expose getter token aman untuk WebSocket ---------- */
  const getToken = useCallback(() => tokenRef.current ?? null, []);

  const value = {
    user: state.user,
    token: state.token,
    loading: state.loading,
    error: state.error,
    login,
    logout,
    checkAuth,
    getToken, // <- gunakan ini di websocketService agar token selalu terbaru
    isAuthenticated: !!state.user && !!state.token,
    isAdmin: state.user?.role === "admin",
    isCashier: state.user?.role === "kasir",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
