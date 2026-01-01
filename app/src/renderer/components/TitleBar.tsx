/**
 * 🐢 AetherCast - Custom Title Bar Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Frameless window title bar with app branding and window controls.
 * 🐢 Uses native traffic lights on macOS, custom buttons elsewhere.
 * 🐢
 * 🐢 @module TitleBar
 * 🐢 @author @AarontheGalaxy
 */

import React from 'react';
import { Monitor, Minus, Square, X, Info } from 'lucide-react';
import { motion } from 'framer-motion';

// 🐢 Props interface for TitleBar
interface TitleBarProps {
  onAboutClick?: () => void;
}

// 🐢 Custom title bar component for frameless window
export function TitleBar({ onAboutClick }: TitleBarProps) {
  // 🐢 Window control handlers
  const handleMinimize = () => window.windowControls.minimize();
  const handleMaximize = () => window.windowControls.maximize();
  const handleClose = () => window.windowControls.close();

  return (
    <header className="h-12 flex items-center justify-between px-4 bg-dark-800 border-b border-dark-700 drag-region">
      {/* 🐢 Logo and Title */}
      <motion.div 
        className="flex items-center gap-2 no-drag"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div 
          className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Monitor className="w-4 h-4 text-white" />
        </motion.div>
        <span className="font-semibold text-dark-100">AetherCast</span>
        {/* 🐢 About button */}
        {onAboutClick && (
          <motion.button
            onClick={onAboutClick}
            className="ml-1 w-6 h-6 flex items-center justify-center rounded-full hover:bg-dark-700 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="About AetherCast"
          >
            <Info className="w-3.5 h-3.5 text-dark-400" />
          </motion.button>
        )}
      </motion.div>

      {/* 🐢 Window Controls (hidden on macOS as it uses native traffic lights) */}
      {!window.platform?.isMac && (
        <motion.div 
          className="flex items-center gap-1 no-drag"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.button
            onClick={handleMinimize}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-dark-700 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Minimize"
          >
            <Minus className="w-4 h-4 text-dark-400" />
          </motion.button>
          <motion.button
            onClick={handleMaximize}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-dark-700 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Maximize"
          >
            <Square className="w-3 h-3 text-dark-400" />
          </motion.button>
          <motion.button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-error-600 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Close"
          >
            <X className="w-4 h-4 text-dark-400 hover:text-white" />
          </motion.button>
        </motion.div>
      )}
    </header>
  );
}
