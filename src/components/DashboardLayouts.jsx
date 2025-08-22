import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../hooks/useNotification";
import { toast, Toaster } from "react-hot-toast";
import Navbar from "./Navbar";
export default function DashboardLayouts() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const { isAuthenticated } = useAuth();
  
  // 🔔 Use notification hook (akan handle WebSocket internally)
  const { 
    notifications, 
    removeNotification, 
    clearAllNotifications,
    isWebSocketConnected,
    connectionState,
    testNotification // untuk debugging
  } = useNotification();

  // 🔔 Show toast notifications ketika ada notifikasi baru
  useEffect(() => {
    notifications.forEach((notification) => {
      // Cek apakah notifikasi sudah ditampilkan (berdasarkan timestamp yang very recent)
      const isNewNotification = Date.now() - new Date(notification.timestamp).getTime() < 2000;
      
      if (isNewNotification) {
        const toastOptions = {
          id: notification.id, // prevent duplicates
          duration: 4000,
          position: 'top-right',
        };

        switch (notification.type) {
          case 'success':
            toast.success(notification.message, toastOptions);
            break;
          case 'error':
            toast.error(notification.message, toastOptions);
            break;
          case 'warning':
            toast(notification.message, { 
              ...toastOptions, 
              icon: '⚠️',
              style: {
                background: '#fbbf24',
                color: '#92400e',
              }
            });
            break;
          case 'info':
          default:
            toast(notification.message, { 
              ...toastOptions,
              icon: '📦',
              style: {
                background: '#3b82f6',
                color: '#ffffff',
              }
            });
            break;
        }
      }
    });
  }, [notifications]);

  // Auto-collapse sidebar on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleMobileSidebar = () => setIsMobileSidebarOpen((prev) => !prev);
  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);
  const toggleSidebarCollapse = () => setIsSidebarCollapsed((prev) => !prev);

  // Fullscreen functionality
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch((err) =>
          console.error(`Error attempting to enable fullscreen: ${err.message}`)
        );
    } else {
      document
        .exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch((err) =>
          console.error(`Error attempting to exit fullscreen: ${err.message}`)
        );
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === "F11") {
        event.preventDefault();
        toggleFullscreen();
      }
      if (event.ctrlKey && event.shiftKey && event.key === "F") {
        event.preventDefault();
        toggleFullscreen();
      }
      
      // Debug key untuk test notifications (Ctrl+Shift+T)
      if (process.env.NODE_ENV === 'development' && event.ctrlKey && event.shiftKey && event.key === "T") {
        event.preventDefault();
        testNotification('success');
        console.log("Test notification triggered");
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [testNotification]);

  return (
    <div className="flex h-screen flex-col h-full w-full bg-slate-100">
      {/* Advanced Toaster with better styling */}
      <Toaster 
        position="top-right" 
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          // Global toast options
          className: '',
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            maxWidth: '400px',
          },
          
          // Success toasts
          success: {
            duration: 4000,
            style: {
              background: '#10b981',
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#10b981',
            },
          },
          
          // Error toasts  
          error: {
            duration: 6000,
            style: {
              background: '#ef4444',
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff', 
              secondary: '#ef4444',
            },
          },
        }}
      />

      {/* Debug Panel - hanya tampil di development */}
      {/* {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-4 left-4 z-50 bg-black/80 text-white p-2 rounded text-xs">
          <div>🔌 WS: {isWebSocketConnected ? '✅' : '❌'} ({connectionState})</div>
          <div>📬 Notifications: {notifications.length}</div>
          <div className="flex gap-1 mt-1">
            <button 
              onClick={() => testNotification('success')}
              className="px-1 bg-green-600 rounded text-xs"
            >
              Success
            </button>
            <button 
              onClick={() => testNotification('warning')}
              className="px-1 bg-yellow-600 rounded text-xs"
            >
              Warning 
            </button>
            <button 
              onClick={() => testNotification('error')}
              className="px-1 bg-red-600 rounded text-xs"
            >
              Error
            </button>
          </div>
        </div>
      )} */}

      {/* Body: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isOpen={isMobileSidebarOpen}
          onClose={closeMobileSidebar}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
        />
        <main
          className={`
          flex-1 overflow-hidden w-full max-h-screen block p-2
          transition-all duration-300 ease-in-out 
          ${isSidebarCollapsed ? "lg:px-2" : "lg:px-0"}
        `}
        >
          <Navbar toggleMobileSidebar={toggleMobileSidebar}/>
          <Outlet />
        </main>
      </div>

      {/* Fullscreen Toggle Button */}
      <button
        onClick={toggleFullscreen}
        className="fixed bottom-6 right-6 z-30 p-3 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors duration-200 shadow-lg hover:shadow-xl"
        title={isFullscreen ? "Exit Fullscreen (F11)" : "Enter Fullscreen (F11)"}
      >
        {isFullscreen ? (
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
            />
          </svg>
        )}
      </button>

      {/* Notification Badge - tampilkan jumlah notifikasi aktif */}
      {notifications.length > 0 && (
        <button
          onClick={clearAllNotifications}
          className="fixed bottom-6 left-6 z-30 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200 shadow-lg"
          title={`${notifications.length} notifikasi aktif - klik untuk clear`}
        >
          <span className="text-sm font-semibold">{notifications.length}</span>
        </button>
      )}
    </div>
  );
}