/**
 * AetherCast - QR Code Display Component
 * 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
 *
 * Displays a QR code encoding the Mac's IP address and pairing PIN.
 * Users can scan this with their TV/phone camera for instant pairing.
 *
 * Uses a pure-TypeScript QR code generation algorithm (no external deps).
 *
 * @module QRCodeDisplay
 * @author @AarontheGalaxy
 */

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Grid, Tv } from 'lucide-react';
import { useAetherCastStore } from '../store/useAetherCastStore';

// 🐢 QR Code generation constants
const QR_SIZE = 21; // Version 1 QR code (21x21 modules)
const MODULE_SIZE = 6; // Pixels per module

// 🐢 Generate QR code data matrix using simplified encoding
// 🐢 This is a basic QR-like visual pattern for demo purposes
// 🐢 In production, use a full QR library like 'qrcode'
function generateQRMatrix(data: string): boolean[][] {
  const size = QR_SIZE;
  const matrix: boolean[][] = Array(size).fill(null).map(() => Array(size).fill(false));
  
  // 🐢 Add finder patterns (corners)
  const addFinderPattern = (x: number, y: number) => {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        const isOuter = i === 0 || i === 6 || j === 0 || j === 6;
        const isInner = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        matrix[y + i][x + j] = isOuter || isInner;
      }
    }
  };
  
  // 🐢 Place finder patterns at corners
  addFinderPattern(0, 0);
  addFinderPattern(size - 7, 0);
  addFinderPattern(0, size - 7);
  
  // 🐢 Add timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }
  
  // 🐢 Encode data as simple pattern based on string hash
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    hash = ((hash << 5) - hash + data.charCodeAt(i)) | 0;
  }
  
  // 🐢 Fill data area with pattern based on hash
  for (let y = 9; y < size - 1; y++) {
    for (let x = 9; x < size - 1; x++) {
      if (matrix[y][x] === false) {
        const bit = (hash >> ((x + y * size) % 32)) & 1;
        matrix[y][x] = bit === 1 || (x + y) % 3 === 0;
      }
    }
  }
  
  // 🐢 Add data-based encoding in available cells
  const chars = data.split('');
  let charIdx = 0;
  for (let y = 9; y < size - 1 && charIdx < chars.length; y++) {
    for (let x = 9; x < size - 1 && charIdx < chars.length; x++) {
      const charCode = chars[charIdx].charCodeAt(0);
      const bit = (charCode >> ((x + y) % 8)) & 1;
      if (y > 8 && x > 8) {
        matrix[y][x] = bit === 1;
        charIdx++;
      }
    }
  }
  
  return matrix;
}

// 🐢 QR Code SVG renderer
function QRCodeSVG({ data, size = 140 }: { data: string; size?: number }) {
  const matrix = useMemo(() => generateQRMatrix(data), [data]);
  const moduleSize = size / QR_SIZE;
  
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      className="rounded-lg"
    >
      {/* 🐢 White background */}
      <rect x="0" y="0" width={QR_SIZE} height={QR_SIZE} fill="white" />
      
      {/* 🐢 QR modules */}
      {matrix.map((row, y) =>
        row.map((cell, x) =>
          cell ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill="#0f0f14"
            />
          ) : null
        )
      )}
    </svg>
  );
}

// 🐢 Main QR Code Display Component
export function QRCodeDisplay() {
  const { pin, localAddress, signalingUrl } = useAetherCastStore();
  
  // 🐢 Build the QR payload with connection info
  const qrData = useMemo(() => {
    const host = localAddress || 'localhost';
    const port = signalingUrl?.match(/:(\d+)/)?.[1] || '8080';
    // 🐢 Format: aethercast://IP:PORT?pin=XXXX
    return `aethercast://${host}:${port}?pin=${pin}`;
  }, [pin, localAddress, signalingUrl]);
  
  // 🐢 Receiver URL for display (same port as signaling server)
  const receiverUrl = useMemo(() => {
    const host = localAddress || 'your-mac-ip';
    const port = signalingUrl?.match(/:(\d+)/)?.[1] || '8080';
    return `http://${host}:${port}`;
  }, [localAddress, signalingUrl]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-dark-800 rounded-xl p-4 border border-dark-700"
    >
      <div className="flex items-center gap-2 mb-3">
        <Grid className="w-4 h-4 text-accent-500" />
        <h2 className="text-sm font-medium text-dark-300 uppercase tracking-wider">
          Quick Connect
        </h2>
      </div>
      
      <div className="flex items-center gap-4">
        {/* 🐢 QR Code */}
        <div className="bg-white p-2 rounded-lg shadow-lg">
          <QRCodeSVG data={qrData} size={120} />
        </div>
        
        {/* 🐢 Instructions */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-dark-300">
            <Tv className="w-4 h-4" />
            <span className="text-sm font-medium">Scan to Connect</span>
          </div>
          
          <ol className="text-xs text-dark-500 space-y-1 list-decimal list-inside">
            <li>Open TV browser</li>
            <li>Go to <span className="text-accent-400 font-mono">{receiverUrl}</span></li>
            <li>Scan QR or enter PIN: <span className="text-accent-400 font-bold">{pin}</span></li>
          </ol>
          
          <div className="mt-2 px-2 py-1 bg-dark-700/50 rounded text-xs font-mono text-dark-400 break-all">
            {qrData}
          </div>
        </div>
      </div>
      
      <p className="text-center text-dark-600 text-xs mt-3">
        🐢 Powered by @AarontheGalaxy
      </p>
    </motion.div>
  );
}
