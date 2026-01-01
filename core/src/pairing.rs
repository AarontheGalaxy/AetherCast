//! 🐢 PIN-based pairing system
//! 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Provides secure 4-digit PIN pairing between the Mac and TV.
//! 🐢 Includes expiration, lockout protection, and failed attempt tracking.

use std::sync::Arc;
use parking_lot::RwLock;
use rand::Rng;
use tracing::{info, warn};

/// 🐢 4-digit PIN pairing system with security features
#[derive(Clone)]
pub struct PinPairing {
    current_pin: Arc<RwLock<String>>,
    pin_expiry: Arc<RwLock<Option<std::time::Instant>>>,
    pin_lifetime_secs: u64,
    failed_attempts: Arc<RwLock<u32>>,
    max_failed_attempts: u32,
    lockout_until: Arc<RwLock<Option<std::time::Instant>>>,
}

impl PinPairing {
    /// 🐢 Create a new PIN pairing instance with default settings
    pub fn new() -> Self {
        let pairing = Self {
            current_pin: Arc::new(RwLock::new(String::new())),
            pin_expiry: Arc::new(RwLock::new(None)),
            pin_lifetime_secs: 300, // 🐢 5 minutes
            failed_attempts: Arc::new(RwLock::new(0)),
            max_failed_attempts: 5,
            lockout_until: Arc::new(RwLock::new(None)),
        };
        
        // 🐢 Generate initial PIN
        pairing.regenerate_pin();
        pairing
    }

    /// 🐢 Create with custom settings for PIN lifetime and max attempts
    pub fn with_settings(pin_lifetime_secs: u64, max_failed_attempts: u32) -> Self {
        let mut pairing = Self::new();
        pairing.pin_lifetime_secs = pin_lifetime_secs;
        pairing.max_failed_attempts = max_failed_attempts;
        pairing
    }

    /// 🐢 Generate a new 4-digit PIN
    pub fn regenerate_pin(&self) -> String {
        let mut rng = rand::thread_rng();
        let pin: String = (0..4)
            .map(|_| rng.gen_range(0..10).to_string())
            .collect();
        
        *self.current_pin.write() = pin.clone();
        *self.pin_expiry.write() = Some(
            std::time::Instant::now() + std::time::Duration::from_secs(self.pin_lifetime_secs)
        );
        *self.failed_attempts.write() = 0;
        *self.lockout_until.write() = None;
        
        info!("🐢 Generated new PIN (expires in {} seconds)", self.pin_lifetime_secs);
        pin
    }

    /// 🐢 Get the current PIN (regenerates if expired)
    pub fn get_pin(&self) -> String {
        // 🐢 Check if PIN has expired
        if let Some(expiry) = *self.pin_expiry.read() {
            if std::time::Instant::now() > expiry {
                info!("🐢 PIN expired, generating new one");
                return self.regenerate_pin();
            }
        }
        
        self.current_pin.read().clone()
    }

    /// 🐢 Verify a PIN attempt with lockout protection
    pub fn verify_pin(&self, pin: &str) -> bool {
        // 🐢 Check if locked out
        if let Some(lockout) = *self.lockout_until.read() {
            if std::time::Instant::now() < lockout {
                warn!("🐢 PIN verification blocked - lockout in effect");
                return false;
            }
        }

        // 🐢 Check if PIN has expired
        if let Some(expiry) = *self.pin_expiry.read() {
            if std::time::Instant::now() > expiry {
                warn!("🐢 PIN has expired");
                return false;
            }
        }

        let current = self.current_pin.read().clone();
        
        if pin == current {
            // 🐢 Reset failed attempts on success
            *self.failed_attempts.write() = 0;
            info!("🐢 PIN verified successfully");
            true
        } else {
            // 🐢 Increment failed attempts
            let mut attempts = self.failed_attempts.write();
            *attempts += 1;
            
            if *attempts >= self.max_failed_attempts {
                // 🐢 Lock out for 5 minutes
                let lockout_duration = std::time::Duration::from_secs(300);
                *self.lockout_until.write() = Some(
                    std::time::Instant::now() + lockout_duration
                );
                warn!("🐢 Too many failed PIN attempts, locking out for 5 minutes");
            } else {
                warn!("🐢 Invalid PIN attempt ({}/{})", *attempts, self.max_failed_attempts);
            }
            
            false
        }
    }

    /// 🐢 Get remaining time until PIN expires (in seconds)
    pub fn time_until_expiry(&self) -> Option<u64> {
        if let Some(expiry) = *self.pin_expiry.read() {
            let now = std::time::Instant::now();
            if now < expiry {
                return Some((expiry - now).as_secs());
            }
        }
        None
    }

    /// 🐢 Check if currently locked out
    pub fn is_locked_out(&self) -> bool {
        if let Some(lockout) = *self.lockout_until.read() {
            return std::time::Instant::now() < lockout;
        }
        false
    }

    /// 🐢 Get lockout remaining time in seconds
    pub fn lockout_remaining(&self) -> Option<u64> {
        if let Some(lockout) = *self.lockout_until.read() {
            let now = std::time::Instant::now();
            if now < lockout {
                return Some((lockout - now).as_secs());
            }
        }
        None
    }

    /// Get number of failed attempts
    pub fn failed_attempts(&self) -> u32 {
        *self.failed_attempts.read()
    }
}

impl Default for PinPairing {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pin_generation() {
        let pairing = PinPairing::new();
        let pin = pairing.get_pin();
        assert_eq!(pin.len(), 4);
        assert!(pin.chars().all(|c| c.is_ascii_digit()));
    }

    #[test]
    fn test_pin_verification() {
        let pairing = PinPairing::new();
        let pin = pairing.get_pin();
        assert!(pairing.verify_pin(&pin));
        assert!(!pairing.verify_pin("0000")); // Likely to fail
    }

    #[test]
    fn test_pin_regeneration() {
        let pairing = PinPairing::new();
        let pin1 = pairing.get_pin();
        let pin2 = pairing.regenerate_pin();
        // PINs could be the same by chance, but verify regeneration works
        assert_eq!(pin2.len(), 4);
        assert_eq!(pairing.get_pin(), pin2);
    }

    #[test]
    fn test_failed_attempts_tracking() {
        let pairing = PinPairing::new();
        let _ = pairing.get_pin();
        
        // Try wrong PINs
        pairing.verify_pin("9999");
        assert_eq!(pairing.failed_attempts(), 1);
        
        pairing.verify_pin("9999");
        assert_eq!(pairing.failed_attempts(), 2);
    }
}
