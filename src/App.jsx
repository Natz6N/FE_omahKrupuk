import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { websocketService } from "./services/websocketService";
import ProtectedRoute from "./components/ProtectedRoute";
import { WebSocketProvider } from "./components/WebSocketProvider";
import Login from "./pages/Login";
import BarcodePrintPage from "./pages/admin/BarcodePrintPage";
import CashierPage from "./pages/CashierPage";
// import Home from "./pages/admin/Home";
// import LoadingSpinner from "./components/LoadingSpinner";
// import Home from './pages/Home';
import ProductPage from "./pages/admin/Product";
import DashboardLayouts from "./components/DashboardLayouts";
import Home from "./pages/admin/Home";
function AppContent() {
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      // Initialize WebSocket connection
      websocketService.init(token);
    }

    return () => {
      websocketService.disconnect();
    };
  }, [isAuthenticated, token]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayouts />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/cashier" replace />} />

        <Route
          path="cashier"
          element={
            <ProtectedRoute requiredRole="kasir">
              <CashierPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/Product"
          element={
            <ProtectedRoute requiredRole="admin">
              <ProductPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="/print/barcode/:variantId" element={<BarcodePrintPage />} />
      <Route path="/Dashboard" element={<DashboardLayouts />}>
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route index element={<Home />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <WebSocketProvider>
          <AppContent />
        </WebSocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
