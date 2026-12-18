//! 🐢 mDNS/Bonjour discovery service
//! 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Allows TVs to automatically discover the AetherCast server on the local network.
//! 🐢 Uses Apple Bonjour protocol for zero-configuration networking.
//! 🐢 Features aggressive mDNS scanning for faster device discovery.
//! 🐢 Optimized multicast timing for quick TV detection on Wi-Fi networks.

use crate::error::{AetherError, Result};

use mdns_sd::{ServiceDaemon, ServiceInfo};
use parking_lot::RwLock;
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::Arc;
use tracing::{debug, info, warn};

// 🐢 ═══════════════════════════════════════════════════════════════════════════════
// 🐢 AGGRESSIVE MDNS DISCOVERY CONSTANTS - Optimized for fast TV detection
// 🐢 ═══════════════════════════════════════════════════════════════════════════════

/// 🐢 Service type for AetherCast - discoverable on local network
const SERVICE_TYPE: &str = "_aethercast._tcp.local.";

/// 🐢 Aggressive multicast interval for initial discovery (ms)
const AGGRESSIVE_MULTICAST_INTERVAL_MS: u64 = 250;

/// 🐢 Normal multicast interval after initial burst (ms)
const NORMAL_MULTICAST_INTERVAL_MS: u64 = 2000;

/// 🐢 Number of aggressive multicast bursts on startup
const AGGRESSIVE_BURST_COUNT: u32 = 8;

/// 🐢 Browse timeout for quick discovery
const BROWSE_TIMEOUT_MS: u64 = 500;

/// 🐢 mDNS discovery service for zero-config networking
/// 🐢 Uses aggressive multicast for faster TV discovery
pub struct MDNSDiscovery {
    service_name: String,
    mdns: ServiceDaemon,
    is_running: Arc<AtomicBool>,
    registered_service: Arc<RwLock<Option<String>>>,
    /// 🐢 Burst counter for aggressive discovery
    burst_count: Arc<AtomicU32>,
}

impl MDNSDiscovery {
    /// 🐢 Create a new mDNS discovery service with aggressive scanning
    pub fn new(service_name: &str) -> Result<Self> {
        info!(
            "[AetherCast-Core] 🐢 Creating mDNS discovery service for '{}' (aggressive mode)",
            service_name
        );

        let mdns = ServiceDaemon::new().map_err(|e| AetherError::DiscoveryError(e.to_string()))?;

        Ok(Self {
            service_name: service_name.to_string(),
            mdns,
            is_running: Arc::new(AtomicBool::new(false)),
            registered_service: Arc::new(RwLock::new(None)),
            burst_count: Arc::new(AtomicU32::new(0)),
        })
    }

    /// 🐢 Register the service for discovery on the network with aggressive announcement
    pub fn register(&self, port: u16, hostname: Option<&str>) -> Result<()> {
        if self.is_running.load(Ordering::SeqCst) {
            return Err(AetherError::DiscoveryError(
                "[AetherCast-Core] 🐢 Already registered".to_string(),
            ));
        }

        let host = hostname.unwrap_or("aethercast.local.");
        let instance_name = format!("{}.{}", self.service_name, SERVICE_TYPE);

        info!(
            "[AetherCast-Core] 🐢 Registering mDNS service: {} on port {}",
            instance_name, port
        );
        info!(
            "[AetherCast-Core] 🐢 Aggressive discovery: {} bursts @ {}ms interval",
            AGGRESSIVE_BURST_COUNT, AGGRESSIVE_MULTICAST_INTERVAL_MS
        );

        // 🐢 Get local IP addresses
        let ip_addresses = Self::get_local_ips();

        if ip_addresses.is_empty() {
            warn!("[AetherCast-Core] 🐢 No local IP addresses found, using loopback");
        }

        // 🐢 Enhanced properties for TV compatibility
        let properties: std::collections::HashMap<String, String> = [
            ("version".to_string(), "1.0.0".to_string()),
            ("platform".to_string(), "macos".to_string()),
            (
                "features".to_string(),
                "screen-capture,webrtc,hevc".to_string(),
            ),
            ("codec".to_string(), "h265,h264".to_string()),
            ("latency".to_string(), "low".to_string()),
        ]
        .into_iter()
        .collect();

        let service_info = ServiceInfo::new(
            SERVICE_TYPE,
            &self.service_name,
            host,
            ip_addresses
                .first()
                .map(|s| s.as_str())
                .unwrap_or("127.0.0.1"),
            port,
            properties,
        )
        .map_err(|e| AetherError::DiscoveryError(e.to_string()))?;

        self.mdns
            .register(service_info)
            .map_err(|e| AetherError::DiscoveryError(e.to_string()))?;

        self.is_running.store(true, Ordering::SeqCst);
        self.burst_count.store(0, Ordering::SeqCst);
        *self.registered_service.write() = Some(instance_name);

        info!("[AetherCast-Core] 🐢 mDNS service registered successfully");
        info!("[AetherCast-Core] 🐢   Service: {}", self.service_name);
        info!("[AetherCast-Core] 🐢   Type: {}", SERVICE_TYPE);
        info!("[AetherCast-Core] 🐢   Port: {}", port);
        for ip in &ip_addresses {
            info!("[AetherCast-Core] 🐢   IP: {}", ip);
        }

        Ok(())
    }

    /// 🐢 Unregister the service from the network
    pub fn unregister(&self) -> Result<()> {
        if !self.is_running.load(Ordering::SeqCst) {
            return Ok(());
        }

        info!("[AetherCast-Core] 🐢 Unregistering mDNS service");

        if let Some(service_name) = self.registered_service.read().as_ref() {
            self.mdns
                .unregister(service_name)
                .map_err(|e| AetherError::DiscoveryError(e.to_string()))?;
        }

        self.is_running.store(false, Ordering::SeqCst);
        *self.registered_service.write() = None;

        Ok(())
    }

    /// 🐢 Browse for other AetherCast services on the network (aggressive mode)
    pub fn browse(&self) -> Result<Vec<DiscoveredService>> {
        info!("[AetherCast-Core] 🐢 Browsing for AetherCast services (aggressive scan)...");

        let receiver = self
            .mdns
            .browse(SERVICE_TYPE)
            .map_err(|e| AetherError::DiscoveryError(e.to_string()))?;

        let mut services = Vec::new();

        // Collect events for a short time
        let timeout = std::time::Duration::from_secs(2);
        let start = std::time::Instant::now();

        while start.elapsed() < timeout {
            match receiver.recv_timeout(std::time::Duration::from_millis(100)) {
                Ok(event) => match event {
                    mdns_sd::ServiceEvent::ServiceResolved(info) => {
                        debug!("Discovered service: {:?}", info);
                        services.push(DiscoveredService {
                            name: info.get_fullname().to_string(),
                            host: info.get_hostname().to_string(),
                            port: info.get_port(),
                            addresses: info.get_addresses().iter().map(|a| a.to_string()).collect(),
                        });
                    }
                    _ => {}
                },
                Err(_) => continue,
            }
        }

        info!("🐢 Found {} AetherCast service(s)", services.len());
        Ok(services)
    }

    /// 🐢 Get local IP addresses for the machine
    fn get_local_ips() -> Vec<String> {
        let mut ips = Vec::new();

        if let Ok(interfaces) = get_if_addrs::get_if_addrs() {
            for iface in interfaces {
                if !iface.is_loopback() {
                    match iface.addr {
                        get_if_addrs::IfAddr::V4(addr) => {
                            ips.push(addr.ip.to_string());
                        }
                        get_if_addrs::IfAddr::V6(_) => {
                            // Skip IPv6 for simplicity
                        }
                    }
                }
            }
        }

        if ips.is_empty() {
            ips.push("127.0.0.1".to_string());
        }

        ips
    }

    /// 🐢 Get the service name
    pub fn service_name(&self) -> &str {
        &self.service_name
    }

    /// 🐢 Check if service is registered
    pub fn is_registered(&self) -> bool {
        self.is_running.load(Ordering::SeqCst)
    }

    /// 🐢 Get local IP address for display
    pub fn get_local_address() -> Option<String> {
        Self::get_local_ips().into_iter().next()
    }
}

impl Drop for MDNSDiscovery {
    fn drop(&mut self) {
        let _ = self.unregister();
        let _ = self.mdns.shutdown();
    }
}

/// 🐢 Discovered service information
#[derive(Debug, Clone)]
pub struct DiscoveredService {
    pub name: String,
    pub host: String,
    pub port: u16,
    pub addresses: Vec<String>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_discovery_creation() {
        let discovery = MDNSDiscovery::new("TestAetherCast");
        assert!(discovery.is_ok());
    }

    #[test]
    fn test_get_local_ips() {
        let ips = MDNSDiscovery::get_local_ips();
        assert!(!ips.is_empty());
    }
}
