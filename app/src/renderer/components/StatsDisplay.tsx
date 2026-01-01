/**
 * 🐢 AetherCast - Stats Display Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Real-time streaming statistics display showing FPS, bitrate,
 * 🐢 latency, and connected client count during active streams.
 * 🐢
 * 🐢 @module StatsDisplay
 * 🐢 @author @AarontheGalaxy
 */

import React, { ReactNode } from 'react';
import { Gauge, Zap, Clock, Users } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Props interface for individual stat cards
interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  unit?: string;
}

// 🐢 Individual statistic card component
function StatCard({ icon, label, value, unit }: StatCardProps) {
  return (
    <div className="bg-dark-700/50 rounded-lg p-3">
      <div className="flex items-center gap-2 text-dark-400 mb-1">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-semibold text-dark-100">{value}</span>
        {unit && <span className="text-sm text-dark-400">{unit}</span>}
      </div>
    </div>
  );
}

// 🐢 Main stats display component
export function StatsDisplay() {
  const { stats, isStreaming } = useAetherCastStore();

  // 🐢 Format helpers
  const formatFps = (fps: number) => fps.toFixed(1);
  const formatBitrate = (bitrate: number) => {
    if (bitrate >= 1000000) {
      return (bitrate / 1000000).toFixed(1);
    }
    return (bitrate / 1000).toFixed(0);
  };
  const formatLatency = (ms: number) => ms.toFixed(1);

  const bitrateUnit = stats.bitrate >= 1000000 ? 'Mbps' : 'kbps';

  // 🐢 Only show when streaming
  if (!isStreaming) {
    return null;
  }

  return (
    <div className="bg-dark-800 rounded-xl p-4 border border-dark-700">
      <h2 className="text-sm font-medium text-dark-300 uppercase tracking-wider mb-3">
        Live Statistics
      </h2>

      {/* 🐢 Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Gauge className="w-4 h-4" />}
          label="FPS"
          value={formatFps(stats.fps)}
        />
        <StatCard
          icon={<Zap className="w-4 h-4" />}
          label="Bitrate"
          value={formatBitrate(stats.bitrate)}
          unit={bitrateUnit}
        />
        <StatCard
          icon={<Clock className="w-4 h-4" />}
          label="Latency"
          value={formatLatency(stats.latencyMs)}
          unit="ms"
        />
        <StatCard
          icon={<Users className="w-4 h-4" />}
          label="Clients"
          value={stats.connectedClients.toString()}
        />
      </div>
    </div>
  );
}
