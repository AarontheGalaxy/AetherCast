/**
 * AetherCast - Performance Overlay Hook
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 *
 * Custom hook to manage the performance overlay visibility.
 * Responds to Cmd+Shift+P keyboard shortcut (macOS).
 *
 * @module usePerformanceOverlay
 * @author Eren (@AarontheGalaxy)
 */

import { useState, useEffect, useCallback } from 'react';

// 🐢 Custom hook for performance overlay toggle
export function usePerformanceOverlay() {
  const [isVisible, setIsVisible] = useState(true);

  // 🐢 Toggle function
  const toggle = useCallback(() => {
    setIsVisible(prev => !prev);
  }, []);

  // 🐢 Show/hide functions
  const show = useCallback(() => setIsVisible(true), []);
  const hide = useCallback(() => setIsVisible(false), []);

  // 🐢 Listen for keyboard shortcut (Cmd+Shift+P on Mac, Ctrl+Shift+P on others)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMac = navigator.platform.toLowerCase().includes('mac');
      const modifierKey = isMac ? event.metaKey : event.ctrlKey;

      // 🐢 Cmd/Ctrl + Shift + P
      if (modifierKey && event.shiftKey && event.key.toLowerCase() === 'p') {
        event.preventDefault();
        toggle();
        
        // 🐢 Log with turtle branding
        console.log(`[AetherCast] 🐢 Performance overlay ${isVisible ? 'hidden' : 'shown'}`);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggle, isVisible]);

  return {
    isVisible,
    toggle,
    show,
    hide,
  };
}
