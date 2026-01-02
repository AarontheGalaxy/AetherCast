/**
 * 🐢 AetherCast - Connection Info Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Displays network connection information including local IP
 * 🐢 and the receiver URL for TV connection.
 * 🐢
 * 🐢 @module ConnectionInfo
 * 🐢 @author @AarontheGalaxy
 */

import React, { useState } from 'react';
import { Wifi, Copy, Check } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Connection info display component
export function ConnectionInfo() {
  const { localAddress, signalingUrl, config } = useAetherCastStore();
  const [copied, setCopied] = useState(false);

  // 🐢 Construct the receiver URL (same port as signaling server)
  const receiverUrl = `http://${localAddress}:${config.signalingPort || 8080}`;

  // 🐢 Copy URL to clipboard
  const handleCopy = async () => {
    await navigator.clipboard.writeText(receiverUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-dark-800 rounded-xl p-4 border border-dark-700">
      <div className="flex items-center gap-2 mb-3">
        <Wifi className="w-4 h-4 text-accent-500" />
        <h2 className="text-sm font-medium text-dark-300 uppercase tracking-wider">
          Connection Info
        </h2>
      </div>

      <div className="space-y-3">
        {/* 🐢 Local IP */}
        <div>
          <span className="text-xs text-dark-500 block mb-1">Local IP</span>
          <span className="text-dark-200 font-mono text-sm">
            {localAddress || 'Detecting...'}
          </span>
        </div>

        {/* 🐢 Receiver URL */}
        <div>
          <span className="text-xs text-dark-500 block mb-1">TV Receiver URL</span>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-accent-400 font-mono text-sm bg-dark-700 px-2 py-1 rounded truncate">
              {receiverUrl}
            </code>
            <button
              onClick={handleCopy}
              className="p-2 rounded-lg hover:bg-dark-700 transition-colors flex-shrink-0"
              title="Copy URL"
            >
              {copied ? (
                <Check className="w-4 h-4 text-success-500" />
              ) : (
                <Copy className="w-4 h-4 text-dark-400" />
              )}
            </button>
          </div>
        </div>

        {/* Instructions */}
        <p className="text-xs text-dark-500">
          Open this URL in your Smart TV browser to receive the stream
        </p>
      </div>
    </div>
  );
}
