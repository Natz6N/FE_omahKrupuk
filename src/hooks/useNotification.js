// hooks/useNotification.js
import { useState, useEffect, useCallback, useRef } from "react";
import { websocketService } from "../services/websocketService";
import { useAuth } from "../contexts/AuthContext";

/**
 * Hook notifikasi realtime via WebSocket
 * - Auto-initialize WebSocket ketika authenticated
 * - Clean separation of concerns
 * - Proper cleanup dan error handling
 */
export function useNotification() {
  const [notifications, setNotifications] = useState([]);
  const { isAuthenticated, getToken } = useAuth();
  const isInitializedRef = useRef(false);
  const unsubscribersRef = useRef([]);

  // Initialize WebSocket connection ketika authenticated
  useEffect(() => {
    if (isAuthenticated && !isInitializedRef.current) {
      console.log("[Notifications] Initializing WebSocket for notifications...");
      
      try {
        websocketService.init(getToken);
        isInitializedRef.current = true;
      } catch (error) {
        console.error("[Notifications] Failed to initialize WebSocket:", error);
      }
    } else if (!isAuthenticated && isInitializedRef.current) {
      console.log("[Notifications] User logged out, disconnecting WebSocket...");
      
      // Cleanup subscriptions
      unsubscribersRef.current.forEach(unsub => {
        try { unsub?.(); } catch (e) { console.warn("[Notifications] Cleanup error:", e); }
      });
      unsubscribersRef.current = [];
      
      websocketService.disconnect();
      isInitializedRef.current = false;
    }
  }, [isAuthenticated, getToken]);

  // Setup event listeners ketika WebSocket ready
  useEffect(() => {
    if (!isAuthenticated || !isInitializedRef.current) return;

    // Tunggu sebentar untuk memastikan WebSocket sudah connected
    const timeoutId = setTimeout(() => {
      console.log("[Notifications] Setting up WebSocket event listeners...");

      // Handler untuk tiap event dengan logging
      const handleNewTransaction = (data) => {
        console.log("[Notifications] New transaction received:", data);
        addNotification({
          type: "success",
          title: "Transaksi Baru",
          message: `Transaksi senilai Rp${data.amount?.toLocaleString("id-ID") || "0"} berhasil oleh ${data.user?.name || "User"}`,
          data: data
        });
      };

      const handleStockUpdate = (data) => {
        console.log("[Notifications] Stock update received:", data);
        addNotification({
          type: "info",
          title: "Update Stok",
          message: `Stok ${data.product || "produk"} diperbarui: ${data.new_quantity || 0}`,
          data: data
        });
      };

      const handleLowStockAlert = (data) => {
        console.log("[Notifications] Low stock alert received:", data);
        addNotification({
          type: "warning",
          title: "Peringatan Stok",
          message: `⚠️ Stok ${data.product || "produk"} hampir habis (${data.quantity || 0} tersisa)`,
          data: data
        });
      };

      // Subscribe ke WebSocket events
      try {
        const unsubTx = websocketService.listenForNewTransaction(handleNewTransaction);
        const unsubStock = websocketService.listenForStockUpdate(handleStockUpdate);
        const unsubLow = websocketService.listenForLowStockAlert(handleLowStockAlert);

        // Store unsubscribers untuk cleanup
        unsubscribersRef.current = [unsubTx, unsubStock, unsubLow];

        console.log("[Notifications] WebSocket event listeners setup complete");
      } catch (error) {
        console.error("[Notifications] Failed to setup event listeners:", error);
      }
    }, 1000); // Wait 1 second untuk connection stability

    return () => {
      clearTimeout(timeoutId);
    };
  }, [isAuthenticated]);

  // Cleanup ketika component unmount
  useEffect(() => {
    return () => {
      console.log("[Notifications] Cleaning up notification hook...");
      
      // Cleanup subscriptions
      unsubscribersRef.current.forEach(unsub => {
        try { unsub?.(); } catch (e) { console.warn("[Notifications] Cleanup error:", e); }
      });
      unsubscribersRef.current = [];

      // Disconnect WebSocket jika masih connected
      if (isInitializedRef.current) {
        websocketService.disconnect();
        isInitializedRef.current = false;
      }
    };
  }, []);

  // Utility functions
  const addNotification = useCallback((notif) => {
    const newNotif = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...notif,
    };

    console.log("[Notifications] Adding notification:", newNotif);
    
    setNotifications((prev) => {
      // Limit maksimal notifikasi untuk mencegah memory leak
      const updated = [...prev, newNotif];
      return updated.length > 50 ? updated.slice(-50) : updated;
    });

    // Auto-remove setelah 5 detik
    setTimeout(() => {
      removeNotification(newNotif.id);
    }, 5000);
  }, []);

  const removeNotification = useCallback((id) => {
    console.log("[Notifications] Removing notification:", id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    console.log("[Notifications] Clearing all notifications");
    setNotifications([]);
  }, []);

  // Manual trigger functions untuk testing
  const testNotification = useCallback((type = "info") => {
    const testData = {
      info: {
        type: "info",
        title: "Test Info",
        message: "This is a test info notification"
      },
      success: {
        type: "success", 
        title: "Test Success",
        message: "This is a test success notification"
      },
      warning: {
        type: "warning",
        title: "Test Warning", 
        message: "This is a test warning notification"
      },
      error: {
        type: "error",
        title: "Test Error",
        message: "This is a test error notification"
      }
    };

    addNotification(testData[type] || testData.info);
  }, [addNotification]);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    testNotification, // untuk debugging
    
    // Debug info
    isWebSocketConnected: websocketService.isSocketConnected(),
    connectionState: websocketService.getConnectionState(),
    notificationCount: notifications.length,
  };
}