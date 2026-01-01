/**
 * 🐢 AetherCast - Radar Discovery Animation Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Beautiful radar-style animation for device discovery.
 * 🐢 Shows scanning effect while searching for Smart TVs.
 * 🐢 Apple-inspired design with smooth Framer Motion animations.
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tv, Wifi, Check } from 'lucide-react';

// 🐢 Device interface
interface DiscoveredDevice {
  id: string;
  name: string;
  ip: string;
  angle: number; // 🐢 Position on radar (0-360 degrees)
  distance: number; // 🐢 Distance from center (0-1)
}

/**
 * 🐢 RadarRing - Animated radar sweep ring
 */
function RadarRing({ delay = 0, duration = 2 }: { delay?: number; duration?: number }) {
  return (
    <motion.div
      className="absolute inset-0 rounded-full border border-accent-500/30"
      initial={{ scale: 0.2, opacity: 0.8 }}
      animate={{ scale: 1, opacity: 0 }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeOut',
      }}
    />
  );
}

/**
 * 🐢 RadarSweep - The rotating sweep line
 */
function RadarSweep() {
  return (
    <motion.div
      className="absolute inset-0 origin-center"
      animate={{ rotate: 360 }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      {/* 🐢 Sweep gradient */}
      <div
        className="absolute top-1/2 left-1/2 w-1/2 h-[2px] origin-left"
        style={{
          background: 'linear-gradient(90deg, #3b82f680 0%, #3b82f600 100%)',
        }}
      />
      {/* 🐢 Sweep cone */}
      <div
        className="absolute top-1/2 left-1/2 w-1/2 h-1/2 origin-top-left -translate-y-1/2"
        style={{
          background: 'conic-gradient(from 0deg, #3b82f630 0deg, #3b82f600 45deg)',
          clipPath: 'polygon(0 50%, 100% 0, 100% 100%)',
        }}
      />
    </motion.div>
  );
}

/**
 * 🐢 DeviceBlip - Individual device on the radar
 */
interface DeviceBlipProps {
  key?: string | number | null;
  device: DiscoveredDevice;
  isConnected: boolean;
  onClick: () => void;
}

function DeviceBlip({
  device,
  isConnected,
  onClick,
}: DeviceBlipProps) {
  // 🐢 Calculate position from angle and distance
  const radius = 45; // 🐢 percentage from center
  const x = 50 + Math.cos((device.angle * Math.PI) / 180) * radius * device.distance;
  const y = 50 + Math.sin((device.angle * Math.PI) / 180) * radius * device.distance;

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="absolute flex flex-col items-center gap-1 cursor-pointer group"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* 🐢 Blip dot */}
      <motion.div
        className={`w-4 h-4 rounded-full flex items-center justify-center ${
          isConnected ? 'bg-green-500' : 'bg-accent-500'
        }`}
        animate={{
          boxShadow: isConnected
            ? ['0 0 0 0 rgba(34, 197, 94, 0.4)', '0 0 0 8px rgba(34, 197, 94, 0)']
            : ['0 0 0 0 rgba(59, 130, 246, 0.4)', '0 0 0 8px rgba(59, 130, 246, 0)'],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {isConnected ? (
          <Check className="w-2.5 h-2.5 text-white" />
        ) : (
          <Tv className="w-2.5 h-2.5 text-white" />
        )}
      </motion.div>

      {/* 🐢 Device name tooltip */}
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-full mt-1 px-2 py-1 bg-dark-800 rounded text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {device.name}
      </motion.div>
    </motion.button>
  );
}

/**
 * 🐢 RadarDiscovery - Main radar component
 */
export function RadarDiscovery({
  isScanning = false,
  devices = [],
  connectedDeviceId,
  onDeviceSelect,
}: {
  isScanning?: boolean;
  devices?: DiscoveredDevice[];
  connectedDeviceId?: string;
  onDeviceSelect?: (device: DiscoveredDevice) => void;
}) {
  const [showPulse, setShowPulse] = useState(true);

  // 🐢 Toggle pulse animation
  useEffect(() => {
    if (!isScanning) {
      setShowPulse(false);
      return;
    }
    setShowPulse(true);
  }, [isScanning]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative w-full aspect-square max-w-[280px] mx-auto"
    >
      {/* 🐢 Radar background */}
      <div className="absolute inset-0 rounded-full bg-dark-800/50 border border-dark-700 overflow-hidden">
        {/* 🐢 Grid lines */}
        <div className="absolute inset-[25%] rounded-full border border-dark-700/50" />
        <div className="absolute inset-[50%] rounded-full border border-dark-700/50" />
        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-dark-700/50" />
        <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-dark-700/50" />

        {/* 🐢 Radar sweep */}
        {isScanning && <RadarSweep />}

        {/* 🐢 Pulse rings */}
        <AnimatePresence>
          {showPulse && (
            <>
              <RadarRing delay={0} duration={3} />
              <RadarRing delay={1} duration={3} />
              <RadarRing delay={2} duration={3} />
            </>
          )}
        </AnimatePresence>

        {/* 🐢 Center icon */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={{ scale: isScanning ? [1, 1.1, 1] : 1 }}
            transition={{ duration: 2, repeat: isScanning ? Infinity : 0 }}
            className="w-10 h-10 rounded-full bg-accent-500/20 flex items-center justify-center"
          >
            <Wifi className="w-5 h-5 text-accent-500" />
          </motion.div>
        </div>

        {/* 🐢 Device blips */}
        <AnimatePresence>
          {devices.map((device) => (
            <DeviceBlip
              key={device.id}
              device={device}
              isConnected={device.id === connectedDeviceId}
              onClick={() => onDeviceSelect?.(device)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 🐢 Status text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute -bottom-8 left-0 right-0 text-center"
      >
        <span className="text-dark-400 text-sm">
          {isScanning ? (
            <span className="flex items-center justify-center gap-2">
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Scanning for devices
              </motion.span>
              <motion.span
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ...
              </motion.span>
            </span>
          ) : devices.length > 0 ? (
            `${devices.length} device${devices.length === 1 ? '' : 's'} found`
          ) : (
            'No devices found'
          )}
        </span>
      </motion.div>
    </motion.div>
  );
}

/**
 * 🐢 Demo usage with mock devices
 */
export function RadarDiscoveryDemo() {
  const [isScanning, setIsScanning] = useState(true);
  const [devices, setDevices] = useState<DiscoveredDevice[]>([]);

  // 🐢 Simulate device discovery
  useEffect(() => {
    if (!isScanning) return;

    const timeout1 = setTimeout(() => {
      setDevices((prev) => [
        ...prev,
        { id: '1', name: 'Living Room TV', ip: '192.168.1.101', angle: 45, distance: 0.7 },
      ]);
    }, 1500);

    const timeout2 = setTimeout(() => {
      setDevices((prev) => [
        ...prev,
        { id: '2', name: 'Bedroom TV', ip: '192.168.1.102', angle: 180, distance: 0.5 },
      ]);
    }, 3000);

    const timeout3 = setTimeout(() => {
      setDevices((prev) => [
        ...prev,
        { id: '3', name: 'Office Monitor', ip: '192.168.1.103', angle: 290, distance: 0.8 },
      ]);
      setIsScanning(false);
    }, 4500);

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
      clearTimeout(timeout3);
    };
  }, [isScanning]);

  return (
    <div className="p-8">
      <RadarDiscovery
        isScanning={isScanning}
        devices={devices}
        onDeviceSelect={(device) => console.log('Selected:', device)}
      />
    </div>
  );
}
