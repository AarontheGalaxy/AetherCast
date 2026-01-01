/**
 * 🐢 AetherCast - Main Application Component
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Root React component that orchestrates the entire UI.
 * 🐢 Handles initialization, permission checks, and layout composition.
 * 🐢
 * 🐢 @module App
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { useEffect } from 'react';
import { useAetherCastStore } from './store/useAetherCastStore';
import { useStatsPolling } from './hooks/useStatsPolling';
import { TitleBar } from './components/TitleBar';
import { PinDisplay } from './components/PinDisplay';
import { StreamingControls } from './components/StreamingControls';
import { StatsDisplay } from './components/StatsDisplay';
import { SettingsPanel } from './components/SettingsPanel';
import { ConnectionInfo } from './components/ConnectionInfo';
import { PermissionBanner } from './components/PermissionBanner';
import { ErrorBanner } from './components/ErrorBanner';

/**
 * 🐢 Main App component
 * 🐢 Renders the entire AetherCast desktop application UI
 */
export default function App() {
  const { initialize, isInitialized, hasPermission, error } = useAetherCastStore();
  
  // 🐢 Initialize on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  // 🐢 Poll stats when streaming
  useStatsPolling(500);

  // 🐢 Loading state
  if (!isInitialized) {
    return (
      <div className="h-screen flex items-center justify-center bg-dark-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-400">Initializing AetherCast...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-dark-900 select-none">
      {/* 🐢 Title Bar */}
      <TitleBar />
      
      {/* 🐢 Main Content */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 🐢 Error Banner */}
        {error && <ErrorBanner />}
        
        {/* 🐢 Permission Banner */}
        {!hasPermission && <PermissionBanner />}
        
        {/* 🐢 PIN Display */}
        <PinDisplay />
        
        {/* 🐢 Streaming Controls */}
        <StreamingControls />
        
        {/* 🐢 Stats Display */}
        <StatsDisplay />
        
        {/* 🐢 Connection Info */}
        <ConnectionInfo />
        
        {/* 🐢 Settings */}
        <SettingsPanel />
      </main>
      
      {/* 🐢 Footer */}
      <footer className="px-4 py-2 border-t border-dark-700 text-center text-dark-500 text-xs">
        AetherCast v1.0.0 — Open Source Screen Mirroring
      </footer>
    </div>
  );
}
