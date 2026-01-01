/**
 * AetherCast - Display Selector Component
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 *
 * Multi-monitor selection interface allowing users to choose
 * which display to cast when multiple monitors are connected.
 * Integrates with ScreenCaptureKit's display selection in Rust core.
 *
 * @module DisplaySelector
 * @author Eren (@AarontheGalaxy)
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Check } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Display card animation variants
const cardVariants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  hover: { scale: 1.02, y: -2 },
  tap: { scale: 0.98 },
};

// 🐢 Display Selector Component
export function DisplaySelector() {
  const { 
    displays, 
    selectedDisplayId, 
    setSelectedDisplay, 
    refreshDisplays,
    isStreaming 
  } = useAetherCastStore();

  // 🐢 Refresh displays on mount
  useEffect(() => {
    refreshDisplays();
  }, [refreshDisplays]);

  // 🐢 Handle display selection
  const handleSelect = async (displayId: number) => {
    if (!isStreaming) {
      setSelectedDisplay(displayId);
      // 🐢 Also update via IPC if needed
      try {
        // @ts-ignore - API may be extended
        await window.aethercast?.selectDisplay?.(displayId);
      } catch (e) {
        // 🐢 Fallback - API may not be available
      }
    }
  };

  // 🐢 Don't render if only one display
  if (displays.length <= 1) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-dark-800 rounded-xl p-4 border border-dark-700"
    >
      {/* 🐢 Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-accent-500" />
          <h2 className="text-sm font-medium text-dark-300 uppercase tracking-wider">
            Select Display
          </h2>
        </div>
        <span className="text-xs text-dark-500">
          {displays.length} displays detected
        </span>
      </div>

      {/* 🐢 Display Grid */}
      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence mode="wait">
          {displays.map((display, index) => {
            const isSelected = display.id === selectedDisplayId;
            const aspectRatio = display.width / display.height;
            
            return (
              <motion.button
                key={display.id}
                variants={cardVariants}
                initial="initial"
                animate="animate"
                whileHover={!isStreaming ? cardVariants.hover : undefined}
                whileTap={!isStreaming ? cardVariants.tap : undefined}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleSelect(display.id)}
                disabled={isStreaming}
                className={`
                  relative p-3 rounded-lg border-2 transition-all text-left
                  ${isSelected 
                    ? 'border-accent-500 bg-accent-500/10' 
                    : 'border-dark-600 bg-dark-700/50 hover:border-dark-500'
                  }
                  ${isStreaming ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                {/* 🐢 Selection Indicator */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 rounded-full flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 text-white" />
                  </motion.div>
                )}

                {/* 🐢 Display Preview */}
                <div 
                  className="bg-dark-900 rounded mb-2 flex items-center justify-center relative overflow-hidden"
                  style={{ 
                    aspectRatio: aspectRatio,
                    minHeight: 40,
                    maxHeight: 60
                  }}
                >
                  {/* 🐢 Screen visualization */}
                  <div className="absolute inset-1 rounded-sm bg-gradient-to-br from-dark-700 to-dark-800 flex items-center justify-center">
                    <span className="text-[8px] text-dark-500 font-mono">
                      {display.width}×{display.height}
                    </span>
                  </div>
                  
                  {/* 🐢 Primary display indicator */}
                  {display.isPrimary && (
                    <div className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-success-500 rounded-full" />
                  )}
                </div>

                {/* 🐢 Display Info */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1">
                    <span className={`text-xs font-medium ${isSelected ? 'text-accent-400' : 'text-dark-300'}`}>
                      {display.name || `Display ${index + 1}`}
                    </span>
                    {display.isPrimary && (
                      <span className="text-[9px] px-1 py-0.5 bg-dark-600 rounded text-dark-400">
                        Main
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-dark-500">
                    {display.width} × {display.height}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 🐢 Streaming Warning */}
      {isStreaming && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-warning-500 text-center mt-3"
        >
          Stop streaming to change display
        </motion.p>
      )}
      
      {/* 🐢 Refresh Button */}
      <div className="mt-3 text-center">
        <button
          onClick={() => refreshDisplays()}
          className="text-xs text-dark-500 hover:text-dark-300 transition-colors"
        >
          ↻ Refresh displays
        </button>
      </div>
    </motion.div>
  );
}
