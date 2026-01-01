/**
 * 🐢 AetherCast - About Panel Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Displays application information, credits, and GitHub links.
 * 🐢 Features animated reveal and Apple-style design.
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Github, Star, Heart, ExternalLink, Turtle } from 'lucide-react';

// 🐢 App version info
const APP_INFO = {
  version: '1.1.1',
  author: '@AarontheGalaxy',
  github: 'AarontheGalaxy',
  githubUrl: 'https://github.com/AarontheGalaxy',
  repoUrl: 'https://github.com/AarontheGalaxy/AetherCast',
  license: 'MIT',
  year: 2024,
};

/**
 * 🐢 AboutPanel - Modal showing app information
 */
export function AboutPanel({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  // 🐢 Open external URL in default browser
  const openExternal = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 🐢 Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* 🐢 Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] bg-dark-800 rounded-2xl shadow-2xl border border-dark-700 z-50 overflow-hidden"
          >
            {/* 🐢 Header */}
            <div className="relative px-6 pt-6 pb-4 text-center bg-gradient-to-b from-dark-700/50 to-transparent">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-dark-700 hover:bg-dark-600 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-dark-300" />
              </button>

              {/* 🐢 App Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', damping: 15 }}
                className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center shadow-lg"
              >
                <span className="text-4xl">📺</span>
              </motion.div>

              {/* 🐢 App Name */}
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-2xl font-bold text-white mb-1"
              >
                AetherCast
              </motion.h1>

              {/* 🐢 Version */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-dark-400 text-sm"
              >
                Version {APP_INFO.version}
              </motion.p>
            </div>

            {/* 🐢 Content */}
            <div className="px-6 py-4 space-y-4">
              {/* 🐢 Description */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-dark-300 text-sm text-center leading-relaxed"
              >
                Wireless screen mirroring from macOS to Smart TVs.
                Built with Rust, Electron, and React for maximum performance.
              </motion.p>

              {/* 🐢 Author Section */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-center justify-center gap-3 py-3 bg-dark-700/30 rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Turtle className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-white font-medium text-sm">
                    Developed by {APP_INFO.author}
                  </p>
                  <button
                    onClick={() => openExternal(APP_INFO.githubUrl)}
                    className="text-accent-400 text-xs hover:text-accent-300 flex items-center gap-1 transition-colors"
                  >
                    @{APP_INFO.github}
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>

              {/* 🐢 Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="grid grid-cols-2 gap-3"
              >
                {/* 🐢 Star on GitHub */}
                <button
                  onClick={() => openExternal(APP_INFO.repoUrl)}
                  className="flex items-center justify-center gap-2 py-3 bg-accent-500 hover:bg-accent-600 rounded-xl text-white font-medium text-sm transition-colors"
                >
                  <Star className="w-4 h-4" />
                  Star on GitHub
                </button>

                {/* 🐢 View Source */}
                <button
                  onClick={() => openExternal(APP_INFO.repoUrl)}
                  className="flex items-center justify-center gap-2 py-3 bg-dark-700 hover:bg-dark-600 rounded-xl text-white font-medium text-sm transition-colors"
                >
                  <Github className="w-4 h-4" />
                  View Source
                </button>
              </motion.div>
            </div>

            {/* 🐢 Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="px-6 py-4 border-t border-dark-700 text-center"
            >
              <p className="text-dark-500 text-xs flex items-center justify-center gap-1">
                Made with <Heart className="w-3 h-3 text-red-500" /> by the open-source community
              </p>
              <p className="text-dark-600 text-xs mt-1">
                © {APP_INFO.year} {APP_INFO.author}. Released under {APP_INFO.license} License.
              </p>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/**
 * 🐢 GitHubStarButton - Compact star button for settings panel
 */
export function GitHubStarButton() {
  const openExternal = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => openExternal(APP_INFO.repoUrl)}
      className="w-full flex items-center justify-between px-4 py-3 bg-dark-700/50 hover:bg-dark-700 rounded-xl border border-dark-600 transition-colors group"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
          <Star className="w-4 h-4 text-yellow-500" />
        </div>
        <div className="text-left">
          <p className="text-white text-sm font-medium">Star on GitHub</p>
          <p className="text-dark-400 text-xs">Support the project</p>
        </div>
      </div>
      <ExternalLink className="w-4 h-4 text-dark-400 group-hover:text-white transition-colors" />
    </motion.button>
  );
}

/**
 * 🐢 DeveloperLink - Clickable developer attribution
 */
export function DeveloperLink() {
  const openExternal = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <button
      onClick={() => openExternal(APP_INFO.githubUrl)}
      className="inline-flex items-center gap-1 text-accent-400 hover:text-accent-300 transition-colors"
    >
      <Turtle className="w-4 h-4" />
      <span className="text-sm">@{APP_INFO.github}</span>
      <ExternalLink className="w-3 h-3" />
    </button>
  );
}
