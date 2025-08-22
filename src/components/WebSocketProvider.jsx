import React, { createContext, useContext, useEffect, useRef } from 'react';
import { websocketService } from '../services/websocketService';
import { useAuth } from '../contexts/AuthContext';

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children }) {
  const { getToken, isAuthenticated, user } = useAuth();
  const initializationRef = useRef(false);
  const connectionRef = useRef(null);

  useEffect(() => {
    // Only initialize if user is authenticated and we haven't initialized yet
    if (isAuthenticated && user && !initializationRef.current) {
      try {
        console.log('[WebSocket Provider] Initializing WebSocket service...');
        websocketService.init(getToken);
        initializationRef.current = true;
        connectionRef.current = websocketService;
        
        // Optional: Add connection status logging
        const checkConnection = setInterval(() => {
          const state = websocketService.getConnectionState();
          if (state !== 'connected' && isAuthenticated) {
            console.log(`[WebSocket Provider] Connection state: ${state}`);
          }
        }, 10000); // Check every 10 seconds

        return () => clearInterval(checkConnection);
      } catch (error) {
        console.error('[WebSocket Provider] Failed to initialize WebSocket:', error);
        initializationRef.current = false;
      }
    }
    
    // Clean up when user logs out
    if (!isAuthenticated && initializationRef.current) {
      console.log('[WebSocket Provider] User logged out, disconnecting WebSocket...');
      websocketService.disconnect();
      initializationRef.current = false;
      connectionRef.current = null;
    }
  }, [isAuthenticated, user, getToken]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (initializationRef.current) {
        console.log('[WebSocket Provider] Component unmounting, disconnecting WebSocket...');
        websocketService.disconnect();
      }
    };
  }, []);

  // Refresh connection when token changes (optional)
  useEffect(() => {
    if (isAuthenticated && initializationRef.current) {
      // Small delay to ensure token is updated
      const timeoutId = setTimeout(() => {
        try {
          websocketService.refreshAuth();
        } catch (error) {
          console.error('[WebSocket Provider] Failed to refresh auth:', error);
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [getToken, isAuthenticated]);

  const value = {
    websocketService: connectionRef.current,
    isConnected: websocketService.isSocketConnected(),
    connectionState: websocketService.getConnectionState(),
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
}

// Optional: Hook for debugging WebSocket connection
export function useWebSocketDebug() {
  const { connectionState, isConnected } = useWebSocket();
  
  useEffect(() => {
    console.log(`[WebSocket Debug] Connection state: ${connectionState}, Connected: ${isConnected}`);
  }, [connectionState, isConnected]);

  return { connectionState, isConnected };
}