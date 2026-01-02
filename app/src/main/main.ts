/**
 * 🐢 AetherCast - Main Process Entry Point
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 This is the Electron main process that orchestrates the entire application.
 * 🐢 It manages window creation, IPC communication with renderer, system tray,
 * 🐢 and bridges to the native Rust core for screen capture operations.
 * 🐢
 * 🐢 @module main
 * 🐢 @author @AarontheGalaxy
 */

import { app, BrowserWindow, ipcMain, screen, systemPreferences, Tray, Menu, nativeImage, shell } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

// 🐢 ═══════════════════════════════════════════════════════════════════════════════
// 🐢 NATIVE LIBRARY PATH DETECTION - Development vs Production
// 🐢 ═══════════════════════════════════════════════════════════════════════════════

/**
 * 🐢 Get the path to the native Rust library
 * 🐢 In development: Uses local target/release/ directory
 * 🐢 In production: Uses bundled path in app's Resources directory
 */
function getNativeLibraryPath(): string {
  const isDev = !app.isPackaged;
  const libraryName = 'libaethercast_core.dylib';
  
  if (isDev) {
    // 🐢 Development: Use local Cargo build output
    const devPath = path.join(__dirname, '..', '..', '..', '..', 'core', 'target', 'release', libraryName);
    console.log(`[AetherCast-Core] Development mode - Native library path: ${devPath}`);
    return devPath;
  } else {
    // 🐢 Production: Use bundled library in app Resources/bin/
    const prodPath = path.join(process.resourcesPath, 'bin', libraryName);
    console.log(`[AetherCast-Core] Production mode - Native library path: ${prodPath}`);
    return prodPath;
  }
}

/**
 * 🐢 Check if native library exists and log status
 */
function checkNativeLibrary(): boolean {
  const libPath = getNativeLibraryPath();
  const exists = fs.existsSync(libPath);
  
  if (exists) {
    console.log(`[AetherCast-Core] ✅ Native library found: ${libPath}`);
  } else {
    console.warn(`[AetherCast-Core] ⚠️ Native library not found: ${libPath}`);
    console.warn('[AetherCast-Core] 🐢 Running in mock mode - build Rust core with: cargo build --release');
  }
  
  return exists;
}

// 🐢 Store native library availability
const nativeLibraryAvailable = checkNativeLibrary();
const nativeLibraryPath = getNativeLibraryPath();

// 🐢 AetherCast ASCII Banner - prints on startup
const AETHERCAST_BANNER = `
╔═══════════════════════════════════════════════════════════╗
║     █████╗ ███████╗████████╗██╗  ██╗███████╗██████╗      ║
║    ██╔══██╗██╔════╝╚══██╔══╝██║  ██║██╔════╝██╔══██╗     ║
║    ███████║█████╗     ██║   ███████║█████╗  ██████╔╝     ║
║    ██╔══██║██╔══╝     ██║   ██╔══██║██╔══╝  ██╔══██╗     ║
║    ██║  ██║███████╗   ██║   ██║  ██║███████╗██║  ██║     ║
║    ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝     ║
║                     CAST 🐢                               ║
║  Core Engine by AarontheGalaxy                           ║
║  Visit: https://github.com/AarontheGalaxy                ║
╚═══════════════════════════════════════════════════════════╝
`;

console.log(AETHERCAST_BANNER);
console.log('[AetherCast-Core] Electron main process starting...');

// 🐢 Reference to main window and tray
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

// 🐢 Mock native module interface (replaced by actual Rust bindings in production)
const aethercast = {
  isInitialized: false,
  config: {
    preset: 'high',
    width: 1920,
    height: 1080,
    fps: 60,
    bitrate: 10000,
    signalingPort: 8080,
  },
  stats: {
    fps: 0,
    bitrate: 0,
    latencyMs: 0,
    connectedClients: 0,
    isStreaming: false,
  },
  pin: '0000',
  streaming: false,

  init(config: any) {
    this.config = { ...this.config, ...config };
    this.isInitialized = true;
    this.pin = String(Math.floor(1000 + Math.random() * 9000));
    console.log('[AetherCast-Core] Initialized with config:', this.config);
    return true;
  },

  async startStreaming() {
    console.log('[AetherCast-Core] Starting streaming...');
    this.streaming = true;
    this.stats.isStreaming = true;
    return true;
  },

  async stopStreaming() {
    console.log('[AetherCast-Core] Stopping streaming...');
    this.streaming = false;
    this.stats.isStreaming = false;
    return true;
  },

  getPin() {
    return this.pin;
  },

  regeneratePin() {
    this.pin = String(Math.floor(1000 + Math.random() * 9000));
    return this.pin;
  },

  getStats() {
    // Simulate varying stats when streaming
    if (this.streaming) {
      this.stats.fps = 58 + Math.random() * 4;
      this.stats.bitrate = (this.config.bitrate || 10000) * (0.9 + Math.random() * 0.2);
      this.stats.latencyMs = 5 + Math.random() * 15;
    }
    return { ...this.stats };
  },

  isStreaming() {
    return this.streaming;
  },

  getDisplays() {
    return screen.getAllDisplays().map((display, index) => ({
      id: display.id,
      name: index === 0 ? 'Primary Display' : `Display ${index + 1}`,
      width: display.bounds.width,
      height: display.bounds.height,
      isPrimary: index === 0,
    }));
  },

  updateConfig(config: any) {
    this.config = { ...this.config, ...config };
    return true;
  },

  // 🐢 Check screen recording permission (macOS)
  checkPermission() {
    if (process.platform === 'darwin') {
      // 🐢 Screen recording permission is checked via CGPreflightScreenCaptureAccess
      // 🐢 For now, we assume granted and let ScreenCaptureKit handle the prompt
      // 🐢 systemPreferences only supports 'microphone' and 'camera'
      return true;
    }
    return true;
  },

  // 🐢 Request screen recording permission from user
  requestPermission() {
    if (process.platform === 'darwin') {
      // 🐢 Screen recording permission is requested when ScreenCaptureKit is first used
      // 🐢 The system will show the permission dialog automatically
      // 🐢 We can also open System Preferences directly
      shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture');
      return true;
    }
    return true;
  },

  // 🐢 Get local network address for receiver connection
  getLocalAddress() {
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          return net.address;
        }
      }
    }
    return '127.0.0.1';
  },

  // 🐢 Build WebSocket signaling URL for TV receivers
  getSignalingUrl() {
    const ip = this.getLocalAddress();
    return `ws://${ip}:${this.config.signalingPort}/ws`;
  },
};

/**
 * 🐢 Create the main application window
 * 🐢 Configures frameless window with custom title bar for macOS
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 720,
    minWidth: 400,
    minHeight: 600,
    frame: false,
    transparent: false,
    backgroundColor: '#202123',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    show: false,
  });

  // 🐢 Load the app - development uses Vite dev server
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * 🐢 Create system tray icon and menu
 * 🐢 Allows quick access to streaming controls from menu bar
 * 🐢 Supports background operation when main window is closed
 */
function createTray() {
  // 🐢 Create a tray icon - uses template image for macOS dark/light mode
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  let icon: Electron.NativeImage;
  
  try {
    icon = nativeImage.createFromPath(iconPath);
    // 🐢 Set as template for macOS automatic dark/light mode
    icon.setTemplateImage(true);
  } catch {
    // 🐢 Fallback: create a simple colored icon
    icon = nativeImage.createEmpty();
  }
  
  tray = new Tray(icon);
  
  // 🐢 Build dynamic context menu based on streaming state
  const updateTrayMenu = () => {
    const isStreaming = aethercast.isStreaming();
    const pin = aethercast.getPin();
    
    const contextMenu = Menu.buildFromTemplate([
      { 
        label: '📺 AetherCast', 
        enabled: false,
      },
      { type: 'separator' },
      { 
        label: isStreaming ? '🔴 Streaming...' : '⚪ Not Streaming',
        enabled: false,
      },
      {
        label: `PIN: ${pin}`,
        enabled: false,
      },
      { type: 'separator' },
      { 
        label: 'Show Window', 
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          } else {
            createWindow();
          }
        }
      },
      { type: 'separator' },
      { 
        label: isStreaming ? 'Stop Streaming' : 'Start Streaming', 
        click: async () => {
          if (isStreaming) {
            await aethercast.stopStreaming();
          } else {
            await aethercast.startStreaming();
          }
          mainWindow?.webContents.send('streaming-state-changed', !isStreaming);
          updateTrayMenu(); // 🐢 Refresh menu after state change
        }
      },
      { 
        label: 'Regenerate PIN', 
        click: () => {
          const newPin = aethercast.regeneratePin();
          mainWindow?.webContents.send('pin-changed', newPin);
          updateTrayMenu();
        }
      },
      { type: 'separator' },
      { 
        label: 'About AetherCast',
        click: () => {
          mainWindow?.webContents.send('show-about');
        }
      },
      { type: 'separator' },
      { 
        label: 'Quit AetherCast', 
        accelerator: 'Command+Q',
        click: () => app.quit() 
      },
    ]);

    tray?.setContextMenu(contextMenu);
  };

  // 🐢 Initial menu setup
  updateTrayMenu();
  
  // 🐢 Update menu periodically to reflect streaming state
  setInterval(updateTrayMenu, 5000);

  tray.setToolTip('AetherCast - Screen Mirroring');
  
  // 🐢 Click to show/hide window
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
    } else {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      } else {
        createWindow();
      }
    }
  });
}

/**
 * 🐢 Setup IPC (Inter-Process Communication) Handlers
 * 🐢 These handlers bridge renderer requests to native functionality
 */
function setupIpcHandlers() {
  // 🐢 Core streaming IPC handlers
  ipcMain.handle('aethercast:init', (_, config) => aethercast.init(config));
  ipcMain.handle('aethercast:start-streaming', () => aethercast.startStreaming());
  ipcMain.handle('aethercast:stop-streaming', () => aethercast.stopStreaming());
  ipcMain.handle('aethercast:get-pin', () => aethercast.getPin());
  ipcMain.handle('aethercast:regenerate-pin', () => aethercast.regeneratePin());
  ipcMain.handle('aethercast:get-stats', () => aethercast.getStats());
  ipcMain.handle('aethercast:is-streaming', () => aethercast.isStreaming());
  ipcMain.handle('aethercast:get-displays', () => aethercast.getDisplays());
  ipcMain.handle('aethercast:update-config', (_, config) => aethercast.updateConfig(config));
  ipcMain.handle('aethercast:check-permission', () => aethercast.checkPermission());
  ipcMain.handle('aethercast:request-permission', () => aethercast.requestPermission());
  ipcMain.handle('aethercast:get-local-address', () => aethercast.getLocalAddress());
  ipcMain.handle('aethercast:get-signaling-url', () => aethercast.getSignalingUrl());

  // 🐢 Window control IPC handlers
  ipcMain.on('window:minimize', () => mainWindow?.minimize());
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });
  ipcMain.on('window:close', () => mainWindow?.close());
}

// 🐢 App lifecycle management
app.whenReady().then(() => {
  setupIpcHandlers();
  createWindow();
  createTray();

  // 🐢 macOS: Re-create window when dock icon clicked
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      mainWindow?.show();
    }
  });
});

// 🐢 Quit when all windows closed (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  if (aethercast.isStreaming()) {
    await aethercast.stopStreaming();
  }
});
