/**
 * 🐢 AetherCast - PIN Display Component
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Displays the 4-digit pairing PIN with copy and regenerate functionality.
 * 🐢 Users enter this PIN on their TV to establish a secure connection.
 * 🐢
 * 🐢 @module PinDisplay
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { RefreshCw, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 PIN display component with copy and regenerate actions
export function PinDisplay() {
  const { pin, regeneratePin, isStreaming } = useAetherCastStore();
  const [copied, setCopied] = useState(false);

  // 🐢 Copy PIN to clipboard
  const handleCopy = async () => {
    await navigator.clipboard.writeText(pin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 🐢 Generate a new random PIN
  const handleRegenerate = async () => {
    await regeneratePin();
  };

  return (
    <div className="bg-dark-800 rounded-xl p-4 border border-dark-700">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-medium text-dark-300 uppercase tracking-wider">
          Pairing PIN
        </h2>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
            title="Copy PIN"
          >
            {copied ? (
              <Check className="w-4 h-4 text-success-500" />
            ) : (
              <Copy className="w-4 h-4 text-dark-400" />
            )}
          </button>
          <button
            onClick={handleRegenerate}
            disabled={isStreaming}
            className="p-2 rounded-lg hover:bg-dark-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Generate new PIN"
          >
            <RefreshCw className="w-4 h-4 text-dark-400" />
          </button>
        </div>
      </div>

      {/* 🐢 PIN Digits */}
      <div className="flex justify-center gap-3">
        {pin.split('').map((digit, index) => (
          <div key={index} className="pin-digit">
            {digit}
          </div>
        ))}
      </div>

      <p className="text-center text-dark-500 text-xs mt-3">
        Enter this PIN on your TV to connect
      </p>
    </div>
  );
}
