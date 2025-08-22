import Echo from "laravel-echo";
import Pusher from "pusher-js";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL.replace("/api/v1", ""), // => http://localhost:8000
  withCredentials: true,
});

/**
 * WebSocketService khusus untuk Laravel Reverb
 * - Menggunakan Pusher JS sebagai client tapi connect ke Reverb server
 * - Token dinamis melalui getToken()
 * - Custom authorizer untuk private/presence auth
 * - Auto-reconnect dengan exponential backoff
 */

// PENTING: Set window.Pusher untuk Laravel Echo
window.Pusher = Pusher;

class WebSocketService {
  constructor() {
    this.echo = null;
    this.isConnected = false;
    this._getToken = () => null;
    this._reconnectAttempts = 0;
    this._reconnectTimer = null;
    this._lastConfig = null;
  }

  /**
   * Inisialisasi khusus untuk Laravel Reverb
   */
  init(getTokenFn) {
    if (typeof getTokenFn === "function") this._getToken = getTokenFn;

    // Clean disconnect sebelum init ulang
    this.disconnect();

    // Konfigurasi khusus Laravel Reverb
    const opts = {
      broadcaster: "reverb", // PENTING: gunakan 'reverb' bukan 'pusher'
      key: import.meta.env.VITE_REVERB_APP_KEY,
      wsHost: import.meta.env.VITE_REVERB_HOST || "127.0.0.1",
      wsPort: import.meta.env.VITE_REVERB_PORT || 6001,
      wssPort: import.meta.env.VITE_REVERB_PORT || 6001,
      forceTLS: (import.meta.env.VITE_REVERB_SCHEME || "http") === "https",
      encrypted: (import.meta.env.VITE_REVERB_SCHEME || "http") === "https",
      
      // Disable stats untuk performa lebih baik
      disableStats: true,
      
      // Hanya gunakan WebSocket transport
      enabledTransports: ["ws", "wss"],
      
      // JANGAN set cluster untuk Reverb - ini yang menyebabkan error
      // cluster: undefined,
      
      // Auth endpoint untuk private/presence channels
      authEndpoint: `${import.meta.env.VITE_API_BASE_URL.replace("/api/v1", "")}/broadcasting/auth`,
      
      // Auth headers
      auth: {
        headers: {
          Authorization: () => `Bearer ${this._getToken()}`,
        },
      },
      
      // Custom authorizer untuk Laravel Reverb
      authorizer: (channel, options) => {
        return {
          authorize: (socketId, callback) => {
            const token = this._getToken();
            if (!token) {
              console.warn("[WS] No auth token available for channel:", channel.name);
              callback(new Error("No authentication token available"));
              return;
            }

            api
              .post(
                "/broadcasting/auth",
                {
                  socket_id: socketId,
                  channel_name: channel.name,
                },
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "application/json",
                  },
                }
              )
              .then((response) => {
                console.log(`[WS] Auth success for channel: ${channel.name}`);
                callback(null, response.data);
              })
              .catch((error) => {
                console.error(`[WS] Auth failed for channel: ${channel.name}`, {
                  status: error.response?.status,
                  data: error.response?.data,
                  message: error.message,
                });
                callback(error);
              });
          },
        };
      },
    };

    this._lastConfig = opts;

    try {
      console.log("[WS] Initializing Laravel Reverb connection...", {
        host: opts.wsHost,
        port: opts.wsPort,
        key: opts.key,
        scheme: import.meta.env.VITE_REVERB_SCHEME || "http",
      });

      this.echo = new Echo(opts);
      this._setupConnectionEvents();
      
    } catch (error) {
      console.error("[WS] Failed to initialize Echo with Reverb:", error);
      return;
    }
  }

  _setupConnectionEvents() {
    if (!this.echo?.connector?.pusher) {
      console.error("[WS] Pusher connector not available");
      return;
    }

    const pusherConn = this.echo.connector.pusher.connection;

    pusherConn.bind("connected", () => {
      this.isConnected = true;
      this._reconnectAttempts = 0;
      
      if (this._reconnectTimer) {
        clearTimeout(this._reconnectTimer);
        this._reconnectTimer = null;
      }
      
      console.log("[WS] ✅ Connected to Laravel Reverb", {
        socketId: pusherConn.socket_id,
        state: pusherConn.state,
      });
    });

    pusherConn.bind("disconnected", () => {
      this.isConnected = false;
      console.warn("[WS] ❌ Disconnected from Reverb");
      this._scheduleReconnect();
    });

    pusherConn.bind("unavailable", () => {
      this.isConnected = false;
      console.warn("[WS] ⚠️ Reverb server unavailable");
      this._scheduleReconnect();
    });

    pusherConn.bind("error", (error) => {
      console.error("[WS] Connection error:", error);
      
      // Cek apakah error karena auth issue
      const token = this._getToken();
      if (!token) {
        console.warn("[WS] No token available, skipping reconnect");
        return;
      }
      
      // Jika ada token, coba reconnect
      this._scheduleReconnect();
    });

    pusherConn.bind("state_change", (states) => {
      console.log(`[WS] State: ${states.previous} → ${states.current}`);
    });

    // Bind ke Reverb specific events jika ada
    pusherConn.bind("pusher:pong", (data) => {
      console.log("[WS] Pong received", data);
    });
  }

  /** Exponential backoff dengan jitter untuk reconnect */
  _scheduleReconnect() {
    if (!this.echo) return;
    
    const maxDelayMs = 30000; // 30 detik max
    const baseDelayMs = 1000; // 1 detik base
    const attempt = Math.min(this._reconnectAttempts + 1, 10);
    const delay = Math.min(baseDelayMs * Math.pow(2, attempt - 1), maxDelayMs);
    const jitter = Math.floor(Math.random() * 500);
    const totalDelay = delay + jitter;

    if (this._reconnectTimer) return; // sudah dijadwalkan

    this._reconnectAttempts = attempt;
    console.log(`[WS] 🔄 Scheduling reconnect in ${totalDelay}ms (attempt ${attempt})`);

    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      
      const token = this._getToken();
      if (!token) {
        console.warn("[WS] Skipping reconnect: no auth token");
        return;
      }

      try {
        console.log("[WS] Attempting to reconnect...");
        this.echo.connector.pusher.connect();
      } catch (error) {
        console.error("[WS] Reconnect attempt failed:", error);
      }
    }, totalDelay);
  }

  /** Refresh auth - rebuild koneksi dengan token terbaru */
  refreshAuth() {
    if (typeof this._getToken !== "function") {
      console.warn("[WS] Cannot refresh auth: no getToken function");
      return;
    }

    console.log("[WS] 🔄 Refreshing WebSocket authentication...");
    const getToken = this._getToken;
    this.init(getToken);
  }

  /** Clean disconnect */
  disconnect() {
    console.log("[WS] 🔌 Disconnecting...");
    
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }

    if (this.echo) {
      try {
        this.echo.disconnect();
      } catch (error) {
        console.warn("[WS] Error during disconnect:", error);
      }
      this.echo = null;
    }

    this.isConnected = false;
    this._reconnectAttempts = 0;
  }

  /** Status helpers */
  isSocketConnected() {
    return (
      this.isConnected &&
      this.echo &&
      this.echo.connector?.pusher?.connection?.state === "connected"
    );
  }

  getConnectionState() {
    if (!this.echo?.connector?.pusher?.connection) return "disconnected";
    return this.echo.connector.pusher.connection.state;
  }

  getSocketId() {
    if (!this.echo?.connector?.pusher?.connection) return null;
    return this.echo.connector.pusher.connection.socket_id;
  }

  /** Public channels */
  listen(channelName, eventName, callback) {
    if (!this.echo) {
      console.warn("[WS] Cannot listen: Echo not initialized");
      return () => {};
    }

    try {
      console.log(`[WS] 📡 Listening to public channel: ${channelName}.${eventName}`);
      const channel = this.echo.channel(channelName);
      channel.listen(eventName, callback);
      
      return () => {
        try {
          this.echo.leave(channelName);
          console.log(`[WS] Left public channel: ${channelName}`);
        } catch (error) {
          console.warn(`[WS] Error leaving public channel ${channelName}:`, error);
        }
      };
    } catch (error) {
      console.error(`[WS] Error setting up public channel listener for ${channelName}:`, error);
      return () => {};
    }
  }

  /** Private channels */
  listenPrivate(channelName, eventName, callback) {
    if (!this.echo) {
      console.warn("[WS] Cannot listen to private channel: Echo not initialized");
      return () => {};
    }

    try {
      console.log(`[WS] 🔒 Listening to private channel: private-${channelName}.${eventName}`);
      const channel = this.echo.private(channelName);
      channel.listen(eventName, callback);
      
      return () => {
        try {
          this.echo.leave(`private-${channelName}`);
          console.log(`[WS] Left private channel: private-${channelName}`);
        } catch (error) {
          console.warn(`[WS] Error leaving private channel ${channelName}:`, error);
        }
      };
    } catch (error) {
      console.error(`[WS] Error setting up private channel listener for ${channelName}:`, error);
      return () => {};
    }
  }

  /** Presence channels */
  joinPresence(channelName, { here, joining, leaving } = {}) {
    if (!this.echo) {
      console.warn("[WS] Cannot join presence channel: Echo not initialized");
      return () => {};
    }

    try {
      console.log(`[WS] 👥 Joining presence channel: presence-${channelName}`);
      const presence = this.echo.join(channelName);
      
      if (here) presence.here(here);
      if (joining) presence.joining(joining);
      if (leaving) presence.leaving(leaving);
      
      return () => {
        try {
          this.echo.leave(`presence-${channelName}`);
          console.log(`[WS] Left presence channel: presence-${channelName}`);
        } catch (error) {
          console.warn(`[WS] Error leaving presence channel ${channelName}:`, error);
        }
      };
    } catch (error) {
      console.error(`[WS] Error setting up presence channel for ${channelName}:`, error);
      return () => {};
    }
  }

  // === Application-specific event listeners ===
  
  listenForNewTransaction(callback) {
    return this.listenPrivate("transactions", "NewTransaction", (data) => {
      console.log("[WS] 💰 New transaction received:", data);
      callback(data);
    });
  }

  listenForStockUpdate(callback) {
    return this.listenPrivate("stocks", "StockUpdated", (data) => {
      console.log("[WS] 📦 Stock updated:", data);
      callback(data);
    });
  }

  listenForLowStockAlert(callback) {
    return this.listenPrivate("stocks", "LowStockAlert", (data) => {
      console.log("[WS] ⚠️ Low stock alert:", data);
      callback(data);
    });
  }
}

export const websocketService = new WebSocketService();