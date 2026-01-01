/**
 * 🐢 AetherCast - Electron Type Declarations
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 TypeScript type definitions for the IPC bridge between
 * 🐢 the Electron main process and React renderer.
 * 🐢
 * 🐢 @module electron.d.ts
 * 🐢 @author Eren (@AarontheGalaxy)
 */

// 🐢 Type declarations for the Electron preload API

// 🐢 Streaming statistics interface
export interface Stats {
  fps: number;
  bitrate: number;
  latencyMs: number;
  connectedClients: number;
  isStreaming: boolean;
}

// 🐢 Display information interface
export interface Display {
  id: number;
  name: string;
  width: number;
  height: number;
  isPrimary: boolean;
}

// 🐢 Stream configuration options
export interface StreamConfig {
  preset?: 'low' | 'medium' | 'high' | 'ultra';
  width?: number;
  height?: number;
  fps?: number;
  bitrate?: number;
  signalingPort?: number;
}

// 🐢 Main AetherCast API exposed to renderer
export interface AetherCastAPI {
  init: (config: StreamConfig) => Promise<boolean>;
  startStreaming: () => Promise<boolean>;
  stopStreaming: () => Promise<boolean>;
  getPin: () => Promise<string>;
  regeneratePin: () => Promise<string>;
  getStats: () => Promise<Stats>;
  isStreaming: () => Promise<boolean>;
  getDisplays: () => Promise<Display[]>;
  updateConfig: (config: Partial<StreamConfig>) => Promise<boolean>;
  checkPermission: () => Promise<boolean>;
  requestPermission: () => Promise<boolean>;
  getLocalAddress: () => Promise<string | null>;
  getSignalingUrl: () => Promise<string>;
  onStreamingStateChanged: (callback: (isStreaming: boolean) => void) => void;
}

// 🐢 Window control API for custom title bar
export interface WindowAPI {
  minimize: () => void;
  maximize: () => void;
  close: () => void;
}

export interface PlatformInfo {
  isMac: boolean;
  isWindows: boolean;
  isLinux: boolean;
}

declare global {
  interface Window {
    aethercast: AetherCastAPI;
    windowControls: WindowAPI;
    platform: PlatformInfo;
  }
}
