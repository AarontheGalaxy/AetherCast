/**
 * 🐢 AetherCast - Live Statistics Graph Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Real-time visualization of bitrate and latency metrics.
 * 🐢 Uses Canvas API for smooth 60fps rendering of performance data.
 * 🐢 Apple-like design with subtle gradients and animations.
 */

import React, { useRef, useEffect, useState, useCallback, ComponentType, CSSProperties } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Gauge, Clock } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 Configuration constants
const GRAPH_POINTS = 60; // 🐢 60 data points for smooth curves
const UPDATE_INTERVAL = 500; // 🐢 Update every 500ms

// 🐢 Data point interface
interface DataPoint {
  timestamp: number;
  bitrate: number;
  latency: number;
  fps: number;
}

/**
 * 🐢 MiniGraph - Renders a single metric as a sparkline
 */
function MiniGraph({
  data,
  color,
  label,
  value,
  unit,
  icon: Icon,
  maxValue,
}: {
  data: number[];
  color: string;
  label: string;
  value: number;
  unit: string;
  icon: ComponentType<{ className?: string; style?: CSSProperties }>;
  maxValue: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 🐢 Draw the sparkline graph
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // 🐢 Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (data.length < 2) return;

    // 🐢 Create gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, `${color}40`);
    gradient.addColorStop(1, `${color}00`);

    // 🐢 Calculate points
    const points: { x: number; y: number }[] = [];
    const step = width / (GRAPH_POINTS - 1);

    data.forEach((value, i) => {
      const x = i * step;
      const normalizedValue = Math.min(value / maxValue, 1);
      const y = height - normalizedValue * height * 0.9;
      points.push({ x, y });
    });

    // 🐢 Draw filled area
    ctx.beginPath();
    ctx.moveTo(0, height);
    points.forEach((point) => {
      ctx.lineTo(point.x, point.y);
    });
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // 🐢 Draw line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpX = (prev.x + curr.x) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, cpX, (prev.y + curr.y) / 2);
    }
    ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 🐢 Draw current value dot
    const lastPoint = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 6, 0, Math.PI * 2);
    ctx.strokeStyle = `${color}60`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [data, color, maxValue]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-dark-800/50 rounded-xl p-4 border border-dark-700"
    >
      {/* 🐢 Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          <span className="text-dark-300 text-sm font-medium">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-white font-bold text-lg">{value.toFixed(1)}</span>
          <span className="text-dark-400 text-sm ml-1">{unit}</span>
        </div>
      </div>

      {/* 🐢 Graph */}
      <canvas
        ref={canvasRef}
        width={240}
        height={60}
        className="w-full h-[60px]"
      />
    </motion.div>
  );
}

/**
 * 🐢 LiveStatsGraph - Main component showing all live metrics
 */
export function LiveStatsGraph() {
  const { isStreaming, stats } = useAetherCastStore();
  const [history, setHistory] = useState<DataPoint[]>([]);

  // 🐢 Update history with new data points
  const updateHistory = useCallback(() => {
    setHistory((prev) => {
      const newPoint: DataPoint = {
        timestamp: Date.now(),
        bitrate: stats.bitrate / 1000, // 🐢 Convert to Mbps
        latency: stats.latencyMs,
        fps: stats.fps,
      };

      const updated = [...prev, newPoint];
      // 🐢 Keep only the last GRAPH_POINTS entries
      return updated.slice(-GRAPH_POINTS);
    });
  }, [stats]);

  // 🐢 Poll for updates while streaming
  useEffect(() => {
    if (!isStreaming) {
      setHistory([]);
      return;
    }

    updateHistory();
    const interval = setInterval(updateHistory, UPDATE_INTERVAL);
    return () => clearInterval(interval);
  }, [isStreaming, updateHistory]);

  // 🐢 Extract data arrays for graphs
  const bitrateData = history.map((p) => p.bitrate);
  const latencyData = history.map((p) => p.latency);
  const fpsData = history.map((p) => p.fps);

  return (
    <AnimatePresence>
      {isStreaming && history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="space-y-3"
        >
          <h3 className="text-dark-300 text-sm font-semibold flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Live Performance
          </h3>

          <div className="grid grid-cols-3 gap-3">
            {/* 🐢 Bitrate Graph */}
            <MiniGraph
              data={bitrateData}
              color="#3b82f6"
              label="Bitrate"
              value={stats.bitrate / 1000}
              unit="Mbps"
              icon={Gauge}
              maxValue={30}
            />

            {/* 🐢 Latency Graph */}
            <MiniGraph
              data={latencyData}
              color="#22c55e"
              label="Latency"
              value={stats.latencyMs}
              unit="ms"
              icon={Clock}
              maxValue={100}
            />

            {/* 🐢 FPS Graph */}
            <MiniGraph
              data={fpsData}
              color="#a855f7"
              label="Frame Rate"
              value={stats.fps}
              unit="fps"
              icon={Activity}
              maxValue={120}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
