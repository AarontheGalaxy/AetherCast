/**
 * 🐢 AetherCast - Global State Management
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Zustand store that manages the entire application state.
 * 🐢 Handles streaming state, configuration, stats, and IPC communication.
 * 🐢
 * 🐢 @module useAetherCastStore
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { create } from 'zustand';
import type { Stats, Display, StreamConfig } from '../types/electron';

// 🐢 Main application state interface
interface AetherCastState {
  // 🐢 Connection state
  isInitialized: boolean;
  isStreaming: boolean;
  isConnecting: boolean;
  
  // 🐢 PIN for TV pairing
  pin: string;
  
  // 🐢 Streaming statistics
  stats: Stats;
  
  // 🐢 Stream configuration
  config: StreamConfig;
  
  // 🐢 Available displays
  displays: Display[];
  selectedDisplayId: number;
  
  // 🐢 Network information
  localAddress: string | null;
  signalingUrl: string;
  
  // 🐢 Permission status
  hasPermission: boolean;
  
  // 🐢 Error handling
  error: string | null;
  
  // 🐢 Actions
  initialize: () => Promise<void>;
  startStreaming: () => Promise<void>;
  stopStreaming: () => Promise<void>;
  regeneratePin: () => Promise<void>;
  updateConfig: (config: Partial<StreamConfig>) => Promise<void>;
  refreshStats: () => Promise<void>;
  refreshDisplays: () => Promise<void>;
  requestPermission: () => Promise<void>;
  setSelectedDisplay: (displayId: number) => void;
  clearError: () => void;
}

// 🐢 Create the Zustand store with all state and actions
export const useAetherCastStore = create<AetherCastState>((set, get) => ({
  // 🐢 Initial state
  isInitialized: false,
  isStreaming: false,
  isConnecting: false,
  pin: '0000',
  stats: {
    fps: 0,
    bitrate: 0,
    latencyMs: 0,
    connectedClients: 0,
    isStreaming: false,
  },
  config: {
    preset: 'high',
    width: 1920,
    height: 1080,
    fps: 60,
    bitrate: 10000,
    signalingPort: 8080,
  },
  displays: [],
  selectedDisplayId: 0,
  localAddress: null,
  signalingUrl: 'ws://localhost:8080/ws',
  hasPermission: false,
  error: null,

  // 🐢 Initialize the AetherCast system
  initialize: async () => {
    try {
      set({ isConnecting: true, error: null });
      
      const { config } = get();
      await window.aethercast.init(config);
      
      // 🐢 Fetch initial state from native module
      const pin = await window.aethercast.getPin();
      const hasPermission = await window.aethercast.checkPermission();
      const displays = await window.aethercast.getDisplays();
      const localAddress = await window.aethercast.getLocalAddress();
      const signalingUrl = await window.aethercast.getSignalingUrl();
      
      set({
        isInitialized: true,
        isConnecting: false,
        pin,
        hasPermission,
        displays,
        localAddress,
        signalingUrl,
        selectedDisplayId: displays.find(d => d.isPrimary)?.id ?? displays[0]?.id ?? 0,
      });

      // 🐢 Listen for streaming state changes from main process
      window.aethercast.onStreamingStateChanged((isStreaming) => {
        set({ isStreaming });
      });
    } catch (error) {
      set({ 
        isConnecting: false, 
        error: error instanceof Error ? error.message : 'Failed to initialize AetherCast. Please check system requirements.' 
      });
    }
  },

  // 🐢 Start screen streaming
  startStreaming: async () => {
    try {
      set({ isConnecting: true, error: null });
      await window.aethercast.startStreaming();
      set({ isStreaming: true, isConnecting: false });
    } catch (error) {
      set({ 
        isConnecting: false, 
        error: error instanceof Error ? error.message : 'Failed to start streaming. Please check screen recording permission.' 
      });
    }
  },

  // 🐢 Stop screen streaming
  stopStreaming: async () => {
    try {
      await window.aethercast.stopStreaming();
      set({ isStreaming: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to stop streaming.' 
      });
    }
  },

  // 🐢 Generate a new pairing PIN
  regeneratePin: async () => {
    try {
      const pin = await window.aethercast.regeneratePin();
      set({ pin });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to regenerate PIN.' 
      });
    }
  },

  // 🐢 Update streaming configuration
  updateConfig: async (newConfig) => {
    try {
      const { config } = get();
      const updatedConfig = { ...config, ...newConfig };
      await window.aethercast.updateConfig(updatedConfig);
      set({ config: updatedConfig });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update configuration.' 
      });
    }
  },

  // 🐢 Refresh streaming statistics
  refreshStats: async () => {
    try {
      const stats = await window.aethercast.getStats();
      set({ stats, isStreaming: stats.isStreaming });
    } catch (error) {
      // 🐢 Silently fail for stats refresh to avoid UI spam
    }
  },

  // 🐢 Refresh available displays
  refreshDisplays: async () => {
    try {
      const displays = await window.aethercast.getDisplays();
      set({ displays });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to detect displays.' 
      });
    }
  },

  // 🐢 Request screen recording permission from user
  requestPermission: async () => {
    try {
      await window.aethercast.requestPermission();
      const hasPermission = await window.aethercast.checkPermission();
      set({ hasPermission });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to request screen recording permission.' 
      });
    }
  },

  // 🐢 Set selected display for capture
  setSelectedDisplay: (displayId) => {
    set({ selectedDisplayId: displayId });
  },

  // 🐢 Clear error state
  clearError: () => {
    set({ error: null });
  },
}));
