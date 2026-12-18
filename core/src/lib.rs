//! 🐢 AetherCast Core - High-performance screen capture and WebRTC streaming engine
//! 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 This crate provides the core functionality for AetherCast:
//! 🐢 - Screen capture using Apple's ScreenCaptureKit (60 FPS, 4K support)
//! 🐢 - Hardware-accelerated H.264/H.265 (HEVC) encoding via VideoToolbox
//! 🐢 - WebRTC streaming with ultra-low latency and adaptive jitter buffering
//! 🐢 - mDNS/Bonjour device discovery with aggressive network scanning
//! 🐢 - Secure PIN-based pairing
//! 🐢 - Zero-latency mode optimized for Apple Silicon (M1/M2/M3/M4)

pub mod capture;
pub mod config;
pub mod discovery;
pub mod encoder;
pub mod error;
pub mod node_bindings;
pub mod pairing;
pub mod signaling;
pub mod webrtc_stream;

pub use capture::ScreenCapture;
pub use config::StreamConfig;
pub use discovery::MDNSDiscovery;
pub use encoder::VideoEncoder;
pub use error::{AetherError, Result};
pub use pairing::PinPairing;
pub use signaling::SignalingServer;
pub use webrtc_stream::WebRTCStreamer;

use parking_lot::RwLock;
use std::sync::Arc;
use tracing::info;

/// 🐢 AetherCast main engine that coordinates all components
/// 🐢 This is the central orchestrator for screen capture, encoding, and streaming
pub struct AetherCast {
    config: Arc<RwLock<StreamConfig>>,
    capture: Option<ScreenCapture>,
    encoder: Option<VideoEncoder>,
    streamer: Option<WebRTCStreamer>,
    signaling: Option<SignalingServer>,
    discovery: Option<MDNSDiscovery>,
    pairing: PinPairing,
    is_streaming: Arc<RwLock<bool>>,
}

impl AetherCast {
    /// 🐢 Create a new AetherCast instance with default configuration
    pub fn new() -> Self {
        Self::with_config(StreamConfig::default())
    }

    /// 🐢 Create a new AetherCast instance with custom configuration
    pub fn with_config(config: StreamConfig) -> Self {
        info!("🐢 Initializing AetherCast v{}", env!("CARGO_PKG_VERSION"));

        Self {
            config: Arc::new(RwLock::new(config)),
            capture: None,
            encoder: None,
            streamer: None,
            signaling: None,
            discovery: None,
            pairing: PinPairing::new(),
            is_streaming: Arc::new(RwLock::new(false)),
        }
    }

    /// 🐢 Initialize the screen capture system
    pub async fn init_capture(&mut self) -> Result<()> {
        info!("🐢 Initializing ScreenCaptureKit...");
        let config = self.config.read().clone();
        self.capture = Some(ScreenCapture::new(config)?);
        Ok(())
    }

    /// 🐢 Initialize the video encoder
    pub async fn init_encoder(&mut self) -> Result<()> {
        info!("🐢 Initializing VideoToolbox encoder...");
        let config = self.config.read().clone();
        self.encoder = Some(VideoEncoder::new(config)?);
        Ok(())
    }

    /// 🐢 Start the signaling server
    pub async fn start_signaling(&mut self, port: u16) -> Result<()> {
        info!("🐢 Starting signaling server on port {}...", port);
        let pairing = self.pairing.clone();
        self.signaling = Some(SignalingServer::new(port, pairing).await?);
        Ok(())
    }

    /// 🐢 Start mDNS discovery service
    pub async fn start_discovery(&mut self, service_name: &str) -> Result<()> {
        info!("🐢 Starting mDNS discovery as '{}'...", service_name);
        self.discovery = Some(MDNSDiscovery::new(service_name)?);
        Ok(())
    }

    /// 🐢 Get current PIN for pairing
    pub fn get_pin(&self) -> String {
        self.pairing.get_pin()
    }

    /// 🐢 Regenerate PIN
    pub fn regenerate_pin(&mut self) -> String {
        self.pairing.regenerate_pin()
    }

    /// 🐢 Start streaming to connected clients
    pub async fn start_streaming(&mut self) -> Result<()> {
        if *self.is_streaming.read() {
            return Err(AetherError::AlreadyStreaming);
        }

        info!("🐢 Starting screen capture stream...");

        // 🐢 Start the capture pipeline
        if let Some(ref mut capture) = self.capture {
            capture.start()?;
        }

        *self.is_streaming.write() = true;
        Ok(())
    }

    /// 🐢 Stop streaming
    pub async fn stop_streaming(&mut self) -> Result<()> {
        info!("🐢 Stopping screen capture stream...");

        if let Some(ref mut capture) = self.capture {
            capture.stop()?;
        }

        *self.is_streaming.write() = false;
        Ok(())
    }

    /// 🐢 Check if currently streaming
    pub fn is_streaming(&self) -> bool {
        *self.is_streaming.read()
    }

    /// 🐢 Update stream configuration
    pub fn update_config(&mut self, config: StreamConfig) {
        *self.config.write() = config;
    }

    /// 🐢 Get current configuration
    pub fn get_config(&self) -> StreamConfig {
        self.config.read().clone()
    }

    /// 🐢 Get streaming statistics
    pub fn get_stats(&self) -> StreamStats {
        StreamStats {
            fps: self
                .capture
                .as_ref()
                .map(|c| c.current_fps())
                .unwrap_or(0.0),
            bitrate: self
                .encoder
                .as_ref()
                .map(|e| e.current_bitrate())
                .unwrap_or(0),
            latency_ms: self
                .streamer
                .as_ref()
                .map(|s| s.current_latency())
                .unwrap_or(0.0),
            connected_clients: self
                .signaling
                .as_ref()
                .map(|s| s.connected_clients())
                .unwrap_or(0),
            is_streaming: *self.is_streaming.read(),
        }
    }
}

impl Default for AetherCast {
    fn default() -> Self {
        Self::new()
    }
}

/// 🐢 Streaming statistics - real-time metrics for the streaming session
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct StreamStats {
    pub fps: f64,
    pub bitrate: u64,
    pub latency_ms: f64,
    pub connected_clients: usize,
    pub is_streaming: bool,
}
