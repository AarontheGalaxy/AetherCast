/**
 * 🐢 AetherCast - Streaming Controls Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Primary control for starting and stopping the screen stream.
 * 🐢 Shows streaming status and connected client count.
 * 🐢
 * 🐢 @module StreamingControls
 * 🐢 @author @AarontheGalaxy
 */

import React from 'react';
import { Play, Square, Loader2 } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Main streaming control component
export function StreamingControls() {
  const { isStreaming, isConnecting, startStreaming, stopStreaming, stats } = useAetherCastStore();

  // 🐢 Toggle streaming state
  const handleToggleStreaming = async () => {
    if (isStreaming) {
      await stopStreaming();
    } else {
      await startStreaming();
    }
  };

  return (
    <div className="bg-dark-800 rounded-xl p-4 border border-dark-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* 🐢 Status indicator dot */}
          <div className={`status-dot ${isStreaming ? 'streaming' : 'idle'}`} />
          <span className="text-dark-200 font-medium">
            {isStreaming ? 'Streaming' : 'Ready to Stream'}
          </span>
        </div>
        
        {/* 🐢 Connected clients count */}
        {isStreaming && (
          <div className="flex items-center gap-2 text-dark-400 text-sm">
            <span>{stats.connectedClients} client(s)</span>
          </div>
        )}
      </div>

      {/* 🐢 Start/Stop streaming button */}
      <button
        onClick={handleToggleStreaming}
        disabled={isConnecting}
        className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-200 ${
          isStreaming
            ? 'bg-error-600 hover:bg-error-500 text-white'
            : 'bg-accent-600 hover:bg-accent-500 text-white glow-accent'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Connecting...</span>
          </>
        ) : isStreaming ? (
          <>
            <Square className="w-5 h-5" />
            <span>Stop Streaming</span>
          </>
        ) : (
          <>
            <Play className="w-5 h-5" />
            <span>Start Streaming</span>
          </>
        )}
      </button>
    </div>
  );
}
