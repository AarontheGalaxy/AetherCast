/**
 * 🐢 AetherCast - Custom Title Bar Component
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Frameless window title bar with app branding and window controls.
 * 🐢 Uses native traffic lights on macOS, custom buttons elsewhere.
 * 🐢
 * 🐢 @module TitleBar
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { Monitor, Minus, Square, X } from 'lucide-react';

// 🐢 Custom title bar component for frameless window
export function TitleBar() {
  // 🐢 Window control handlers
  const handleMinimize = () => window.windowControls.minimize();
  const handleMaximize = () => window.windowControls.maximize();
  const handleClose = () => window.windowControls.close();

  return (
    <header className="h-12 flex items-center justify-between px-4 bg-dark-800 border-b border-dark-700 drag-region">
      {/* 🐢 Logo and Title */}
      <div className="flex items-center gap-2 no-drag">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center">
          <Monitor className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-dark-100">AetherCast</span>
      </div>

      {/* 🐢 Window Controls (hidden on macOS as it uses native traffic lights) */}
      {!window.platform?.isMac && (
        <div className="flex items-center gap-1 no-drag">
          <button
            onClick={handleMinimize}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-dark-700 transition-colors"
            aria-label="Minimize"
          >
            <Minus className="w-4 h-4 text-dark-400" />
          </button>
          <button
            onClick={handleMaximize}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-dark-700 transition-colors"
            aria-label="Maximize"
          >
            <Square className="w-3 h-3 text-dark-400" />
          </button>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-error-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-dark-400 hover:text-white" />
          </button>
        </div>
      )}
    </header>
  );
}
