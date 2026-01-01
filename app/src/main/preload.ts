/**
 * 🐢 AetherCast - Preload Script
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 This preload script runs in the renderer context with Node.js access.
 * 🐢 It creates a secure bridge between the renderer process and main process,
 * 🐢 exposing only the necessary APIs through contextBridge.
 * 🐢
 * 🐢 @module preload
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { contextBridge, ipcRenderer } from 'electron';

// 🐢 Type definitions for the exposed API
interface AetherCastAPI {
  init: (config: any) => Promise<boolean>;
  startStreaming: () => Promise<boolean>;
  stopStreaming: () => Promise<boolean>;
  getPin: () => Promise<string>;
  regeneratePin: () => Promise<string>;
  getStats: () => Promise<{
    fps: number;
    bitrate: number;
    latencyMs: number;
    connectedClients: number;
    isStreaming: boolean;
  }>;
  isStreaming: () => Promise<boolean>;
  getDisplays: () => Promise<Array<{
    id: number;
    name: string;
    width: number;
    height: number;
    isPrimary: boolean;
  }>>;
  updateConfig: (config: any) => Promise<boolean>;
  checkPermission: () => Promise<boolean>;
  requestPermission: () => Promise<boolean>;
  getLocalAddress: () => Promise<string | null>;
  getSignalingUrl: () => Promise<string>;
  onStreamingStateChanged: (callback: (isStreaming: boolean) => void) => void;
}

// 🐢 Window control API interface
interface WindowAPI {
  minimize: () => void;
  maximize: () => void;
  close: () => void;
}

// 🐢 Expose AetherCast API to renderer process via IPC bridge
contextBridge.exposeInMainWorld('aethercast', {
  init: (config: any) => ipcRenderer.invoke('aethercast:init', config),
  startStreaming: () => ipcRenderer.invoke('aethercast:start-streaming'),
  stopStreaming: () => ipcRenderer.invoke('aethercast:stop-streaming'),
  getPin: () => ipcRenderer.invoke('aethercast:get-pin'),
  regeneratePin: () => ipcRenderer.invoke('aethercast:regenerate-pin'),
  getStats: () => ipcRenderer.invoke('aethercast:get-stats'),
  isStreaming: () => ipcRenderer.invoke('aethercast:is-streaming'),
  getDisplays: () => ipcRenderer.invoke('aethercast:get-displays'),
  updateConfig: (config: any) => ipcRenderer.invoke('aethercast:update-config', config),
  checkPermission: () => ipcRenderer.invoke('aethercast:check-permission'),
  requestPermission: () => ipcRenderer.invoke('aethercast:request-permission'),
  getLocalAddress: () => ipcRenderer.invoke('aethercast:get-local-address'),
  getSignalingUrl: () => ipcRenderer.invoke('aethercast:get-signaling-url'),
  onStreamingStateChanged: (callback: (isStreaming: boolean) => void) => {
    ipcRenderer.on('streaming-state-changed', (_, isStreaming) => callback(isStreaming));
  },
} as AetherCastAPI);

// 🐢 Expose window control methods for custom title bar
contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
} as WindowAPI);

// 🐢 Expose platform information for conditional UI rendering
contextBridge.exposeInMainWorld('platform', {
  isMac: process.platform === 'darwin',
  isWindows: process.platform === 'win32',
  isLinux: process.platform === 'linux',
});
