/**
 * 🐢 AetherCast - Stats Polling Hook
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 React hook that polls streaming statistics at regular intervals.
 * 🐢 Automatically starts/stops polling based on streaming state.
 * 🐢
 * 🐢 @module useStatsPolling
 * 🐢 @author Eren (@AarontheGalaxy)
 */

import { useEffect, useRef } from 'react';
import { useAetherCastStore } from '../store/useAetherCastStore';

/**
 * 🐢 Hook to poll streaming statistics at regular intervals
 * 🐢 @param intervalMs - Polling interval in milliseconds
 */
export function useStatsPolling(intervalMs: number = 1000) {
  const { isStreaming, refreshStats } = useAetherCastStore();
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isStreaming) {
      // 🐢 Start polling when streaming
      intervalRef.current = window.setInterval(() => {
        refreshStats();
      }, intervalMs);
    } else {
      // 🐢 Stop polling when not streaming
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // 🐢 Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [isStreaming, refreshStats, intervalMs]);
}
