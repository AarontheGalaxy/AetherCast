/**
 * 🐢 AetherCast - Settings Panel Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Expandable settings panel for configuring quality presets,
 * 🐢 bitrate, and display selection for multi-monitor setups.
 * 🐢 Includes GitHub Star button for community support.
 * 🐢
 * 🐢 @module SettingsPanel
 * 🐢 @author @AarontheGalaxy
 */

import React, { useState, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Monitor, ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';
import { GitHubStarButton } from './AboutPanel';

// 🐢 Type alias for select change event
type SelectChangeEvent = ChangeEvent<HTMLSelectElement>;

// 🐢 Quality preset options
const QUALITY_PRESETS = [
  { value: 'low', label: 'Low (720p @ 30fps)', bitrate: 2000 },
  { value: 'medium', label: 'Medium (1080p @ 30fps)', bitrate: 5000 },
  { value: 'high', label: 'High (1080p @ 60fps)', bitrate: 10000 },
  { value: 'ultra', label: 'Ultra (4K @ 60fps)', bitrate: 25000 },
];

// 🐢 Bitrate options for manual control
const BITRATE_OPTIONS = [
  { value: 2000, label: '2 Mbps' },
  { value: 5000, label: '5 Mbps' },
  { value: 10000, label: '10 Mbps' },
  { value: 15000, label: '15 Mbps' },
  { value: 20000, label: '20 Mbps' },
  { value: 25000, label: '25 Mbps' },
];

// 🐢 Main settings panel component
export function SettingsPanel() {
  const { config, displays, selectedDisplayId, updateConfig, setSelectedDisplay, isStreaming } = useAetherCastStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false); // 🐢 Audio streaming (BETA)

  // 🐢 Handle quality preset change
  const handlePresetChange = async (preset: string) => {
    const presetConfig = QUALITY_PRESETS.find(p => p.value === preset);
    if (presetConfig) {
      await updateConfig({ 
        preset: preset as 'low' | 'medium' | 'high' | 'ultra',
        bitrate: presetConfig.bitrate 
      });
    }
  };

  // 🐢 Handle manual bitrate change
  const handleBitrateChange = async (bitrate: number) => {
    await updateConfig({ bitrate });
  };

  // 🐢 Handle display selection
  const handleDisplayChange = (displayId: number) => {
    setSelectedDisplay(displayId);
  };

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-700 overflow-hidden">
      {/* 🐢 Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-dark-700/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-dark-400" />
          <span className="text-sm font-medium text-dark-200">Settings</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-dark-400 transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Content */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-dark-700 pt-4">
          {/* Display Selection */}
          <div>
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Display
            </label>
            <div className="relative">
              <select
                value={selectedDisplayId}
                onChange={(e: SelectChangeEvent) => handleDisplayChange(Number(e.target.value))}
                disabled={isStreaming}
                className="select appearance-none pr-10"
              >
                {displays.map((display) => (
                  <option key={display.id} value={display.id}>
                    {display.name} ({display.width}x{display.height})
                  </option>
                ))}
              </select>
              <Monitor className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
            </div>
          </div>

          {/* Quality Preset */}
          <div>
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Quality Preset
            </label>
            <select
              value={config.preset}
              onChange={(e: SelectChangeEvent) => handlePresetChange(e.target.value)}
              disabled={isStreaming}
              className="select"
            >
              {QUALITY_PRESETS.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          {/* Bitrate */}
          <div>
            <label className="block text-xs font-medium text-dark-400 uppercase tracking-wider mb-2">
              Bitrate
            </label>
            <select
              value={config.bitrate}
              onChange={(e: SelectChangeEvent) => handleBitrateChange(Number(e.target.value))}
              disabled={isStreaming}
              className="select"
            >
              {BITRATE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Warning when streaming */}
          {isStreaming && (
            <p className="text-xs text-warning-500">
              Settings cannot be changed while streaming
            </p>
          )}
          
          {/* 🐢 Divider */}
          <div className="border-t border-dark-700 pt-4" />
          
          {/* 🐢 Audio Streaming Toggle (BETA) */}
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {audioEnabled ? (
                  <Volume2 className="w-4 h-4 text-accent-500" />
                ) : (
                  <VolumeX className="w-4 h-4 text-dark-400" />
                )}
                <div>
                  <span className="text-sm text-dark-200">System Audio</span>
                  <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-accent-500/20 text-accent-400 rounded uppercase">
                    Beta
                  </span>
                </div>
              </div>
              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`
                  relative w-11 h-6 rounded-full transition-colors
                  ${audioEnabled ? 'bg-accent-500' : 'bg-dark-600'}
                `}
              >
                <span
                  className={`
                    absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow
                    ${audioEnabled ? 'left-6' : 'left-1'}
                  `}
                />
              </button>
            </div>
            <p className="text-[10px] text-dark-500 mt-1 ml-6">
              Stream system audio with video (experimental)
            </p>
          </div>
          
          {/* 🐢 Divider */}
          <div className="border-t border-dark-700 pt-4" />
          
          {/* 🐢 GitHub Star Button */}
          <GitHubStarButton />
        </div>
      )}
    </div>
  );
}
