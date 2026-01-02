/**
 * 🐢 AetherCast - Global Type Declarations
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 */

// 🐢 CSS Modules
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

declare module '*.scss' {
  const content: Record<string, string>;
  export default content;
}

// 🐢 Asset imports
declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.webp' {
  const content: string;
  export default content;
}

declare module '*.ico' {
  const content: string;
  export default content;
}

declare module '*.icns' {
  const content: string;
  export default content;
}

// 🐢 Electron API exposed to renderer via preload
interface ElectronAPI {
  init: (config: AetherCastConfig) => Promise<boolean>;
  startStreaming: () => Promise<boolean>;
  stopStreaming: () => Promise<boolean>;
  getPin: () => Promise<string>;
  regeneratePin: () => Promise<string>;
  getStats: () => Promise<StreamStats>;
  isStreaming: () => Promise<boolean>;
  getDisplays: () => Promise<DisplayInfo[]>;
  updateConfig: (config: Partial<AetherCastConfig>) => Promise<boolean>;
  checkPermission: () => Promise<boolean>;
  requestPermission: () => Promise<boolean>;
  getSignalingUrl: () => Promise<string>;
  getLocalAddress: () => Promise<string>;
  getVersion: () => Promise<string>;
  getPlatform: () => Promise<string>;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
}

interface AetherCastConfig {
  preset?: 'low' | 'medium' | 'high' | 'ultra';
  width?: number;
  height?: number;
  fps?: number;
  bitrate?: number;
  signalingPort?: number;
}

interface StreamStats {
  fps: number;
  bitrate: number;
  latencyMs: number;
  connectedClients: number;
  isStreaming: boolean;
}

interface DisplayInfo {
  id: number;
  name: string;
  width: number;
  height: number;
  isPrimary: boolean;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
