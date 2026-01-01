/**
 * 🐢 AetherCast - Error Banner Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Displays error messages with a dismissible banner.
 * 🐢 Shows detailed error information with English error messages.
 * 🐢
 * 🐢 @module ErrorBanner
 * 🐢 @author @AarontheGalaxy
 */

import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Dismissible error banner component
export function ErrorBanner() {
  const { error, clearError } = useAetherCastStore();

  // 🐢 Don't render if no error
  if (!error) return null;

  return (
    <div className="bg-error-500/10 border border-error-500/30 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-error-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium text-error-400 mb-1">Error</h3>
          <p className="text-sm text-dark-400">{error}</p>
        </div>
        {/* 🐢 Dismiss button */}
        <button
          onClick={clearError}
          className="p-1 rounded hover:bg-dark-700 transition-colors"
        >
          <X className="w-4 h-4 text-dark-400" />
        </button>
      </div>
    </div>
  );
}
