/**
 * 🐢 AetherCast - Permission Banner Component
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Displays a warning banner when screen recording permission
 * 🐢 is not granted on macOS. Prompts user to grant access.
 * 🐢
 * 🐢 @module PermissionBanner
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { ShieldAlert } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Permission request banner for macOS screen recording
export function PermissionBanner() {
  const { requestPermission } = useAetherCastStore();

  return (
    <div className="bg-warning-500/10 border border-warning-500/30 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium text-warning-400 mb-1">
            Screen Recording Permission Required
          </h3>
          <p className="text-sm text-dark-400 mb-3">
            AetherCast needs permission to capture your screen. Please grant access in System Preferences.
          </p>
          {/* 🐢 Grant permission button */}
          <button
            onClick={requestPermission}
            className="px-3 py-1.5 bg-warning-500 hover:bg-warning-400 text-dark-900 rounded-lg text-sm font-medium transition-colors"
          >
            Grant Permission
          </button>
        </div>
      </div>
    </div>
  );
}
