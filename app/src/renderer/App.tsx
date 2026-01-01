/**
 * 🐢 AetherCast - Main Application Component
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Root React component that orchestrates the entire UI.
 * 🐢 Handles initialization, permission checks, and layout composition.
 * 🐢 Enhanced with Framer Motion animations for Apple-like experience.
 * 🐢
 * 🐢 @module App
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { LiveStatsGraph } from './components/LiveStatsGraph';
import { AboutPanel } from './components/AboutPanel';

// 🐢 Page transition animation variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

/**
 * 🐢 Main App component
 * 🐢 Renders the entire AetherCast desktop application UI
 * 🐢 Features smooth Framer Motion animations throughout
 */
export default function App() {
  const { initialize, isInitialized, hasPermission, error } = useAetherCastStore();
  const [showAbout, setShowAbout] = useState(false);
  
  // 🐢 Initialize on mount
  useEffect(() => {
    initialize();
    
    // 🐢 Listen for show-about event from main process (tray menu)
    const handleShowAbout = () => setShowAbout(true);
    window.electron?.onShowAbout?.(handleShowAbout);
    
    return () => {
      window.electron?.removeShowAboutListener?.(handleShowAbout);
    };
  }, [initialize]);

  // 🐢 Poll stats when streaming
  useStatsPolling(500);

  // 🐢 Loading state with smooth animation
  if (!isInitialized) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-screen flex items-center justify-center bg-dark-900"
      >
        <motion.div 
          className="text-center"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <motion.div 
            className="w-16 h-16 border-4 border-accent-500 border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <motion.p 
            className="text-dark-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Initializing AetherCast...
          </motion.p>
          <motion.p 
            className="text-dark-500 text-sm mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            🐢 Powered by @AarontheGalaxy
          </motion.p>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-dark-900 select-none">
      {/* 🐢 Title Bar */}
      <TitleBar onAboutClick={() => setShowAbout(true)} />
      
      {/* 🐢 Main Content with staggered animations */}
      <motion.main 
        className="flex-1 overflow-y-auto p-4 space-y-4"
        initial="initial"
        animate="animate"
        variants={{
          animate: {
            transition: {
              staggerChildren: 0.1,
            },
          },
        }}
      >
        {/* 🐢 Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div {...pageVariants}>
              <ErrorBanner />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* 🐢 Permission Banner */}
        <AnimatePresence>
          {!hasPermission && (
            <motion.div {...pageVariants}>
              <PermissionBanner />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* 🐢 PIN Display */}
        <motion.div variants={pageVariants}>
          <PinDisplay />
        </motion.div>
        
        {/* 🐢 Streaming Controls */}
        <motion.div variants={pageVariants}>
          <StreamingControls />
        </motion.div>
        
        {/* 🐢 Live Stats Graphs */}
        <motion.div variants={pageVariants}>
          <LiveStatsGraph />
        </motion.div>
        
        {/* 🐢 Stats Display */}
        <motion.div variants={pageVariants}>
          <StatsDisplay />
        </motion.div>
        
        {/* 🐢 Connection Info */}
        <motion.div variants={pageVariants}>
          <ConnectionInfo />
        </motion.div>
        
        {/* 🐢 Settings */}
        <motion.div variants={pageVariants}>
          <SettingsPanel />
        </motion.div>
      </motion.main>
      
      {/* 🐢 Footer */}
      <motion.footer 
        className="px-4 py-2 border-t border-dark-700 text-center text-dark-500 text-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <span>AetherCast v1.0.0 — </span>
        <button 
          onClick={() => setShowAbout(true)}
          className="text-accent-400 hover:text-accent-300 transition-colors"
        >
          Open Source Screen Mirroring
        </button>
        <span className="text-dark-600 ml-2">🐢</span>
      </motion.footer>
      
      {/* 🐢 About Panel Modal */}
      <AboutPanel isOpen={showAbout} onClose={() => setShowAbout(false)} />
    </div>
  );
}
