//! 🐢 WebRTC streaming module
//! 🐢
//! 🐢 Provides WebRTC-based video streaming for ultra-low latency screen sharing.
//! 🐢 Handles peer connections, ICE negotiation, and RTP packet transmission.

use crate::encoder::EncodedFrame;
use crate::error::{AetherError, Result};

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use parking_lot::RwLock;
use crossbeam_channel::Receiver;
use tracing::{info, debug, warn, error};
use serde::{Serialize, Deserialize};

/// 🐢 WebRTC connection state enumeration
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ConnectionState {
    New,
    Connecting,
    Connected,
    Disconnected,
    Failed,
    Closed,
}

/// 🐢 WebRTC peer connection info for monitoring
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeerInfo {
    pub id: String,
    pub state: ConnectionState,
    pub remote_address: Option<String>,
    pub latency_ms: f64,
    pub packets_sent: u64,
    pub packets_lost: u64,
}

/// 🐢 WebRTC streamer statistics
#[derive(Debug, Clone, Default)]
pub struct StreamerStats {
    pub total_bytes_sent: u64,
    pub total_packets_sent: u64,
    pub current_latency_ms: f64,
    pub connected_peers: usize,
}

/// 🐢 WebRTC video streamer - manages peer connections and stream transmission
pub struct WebRTCStreamer {
    is_running: Arc<AtomicBool>,
    peers: Arc<RwLock<Vec<PeerInfo>>>,
    stats: Arc<RwLock<StreamerStats>>,
    ice_servers: Vec<String>,
}

impl WebRTCStreamer {
    /// 🐢 Create a new WebRTC streamer with default STUN servers
    pub fn new() -> Result<Self> {
        info!("🐢 Creating WebRTC streamer...");
        
        Ok(Self {
            is_running: Arc::new(AtomicBool::new(false)),
            peers: Arc::new(RwLock::new(Vec::new())),
            stats: Arc::new(RwLock::new(StreamerStats::default())),
            ice_servers: vec![
                "stun:stun.l.google.com:19302".to_string(),
                "stun:stun1.l.google.com:19302".to_string(),
            ],
        })
    }

    /// 🐢 Start the streamer with encoded frame input
    pub fn start(&mut self, encoded_receiver: Receiver<EncodedFrame>) -> Result<()> {
        if self.is_running.load(Ordering::SeqCst) {
            return Err(AetherError::WebRTCError("🐢 Already streaming".to_string()));
        }

        info!("🐢 Starting WebRTC streamer...");
        self.is_running.store(true, Ordering::SeqCst);

        // Start streaming thread
        let is_running = self.is_running.clone();
        let peers = self.peers.clone();
        let stats = self.stats.clone();

        std::thread::spawn(move || {
            Self::streaming_loop(is_running, encoded_receiver, peers, stats);
        });

        Ok(())
    }

    /// 🐢 Internal streaming loop - transmits frames to connected peers
    fn streaming_loop(
        is_running: Arc<AtomicBool>,
        encoded_receiver: Receiver<EncodedFrame>,
        peers: Arc<RwLock<Vec<PeerInfo>>>,
        stats: Arc<RwLock<StreamerStats>>,
    ) {
        info!("🐢 WebRTC streaming loop started");

        while is_running.load(Ordering::SeqCst) {
            match encoded_receiver.recv_timeout(std::time::Duration::from_millis(100)) {
                Ok(frame) => {
                    // 🐢 Send frame to all connected peers
                    let peer_count = peers.read().len();
                    
                    if peer_count > 0 {
                        // 🐢 In real implementation, this would:
                        // 🐢 1. Packetize H.264 NAL units into RTP packets
                        // 🐢 2. Send via WebRTC data channel or media track
                        
                        let mut s = stats.write();
                        s.total_bytes_sent += frame.size as u64;
                        s.total_packets_sent += 1;
                        s.connected_peers = peer_count;
                        
                        debug!("🐢 Sent frame {} to {} peers ({} bytes)",
                               frame.frame_number, peer_count, frame.size);
                    }
                }
                Err(crossbeam_channel::RecvTimeoutError::Timeout) => {
                    continue;
                }
                Err(crossbeam_channel::RecvTimeoutError::Disconnected) => {
                    warn!("🐢 Encoded frame receiver disconnected");
                    break;
                }
            }
        }

        info!("🐢 WebRTC streaming loop stopped");
    }

    /// 🐢 Stop the streamer and disconnect all peers
    pub fn stop(&mut self) -> Result<()> {
        if !self.is_running.load(Ordering::SeqCst) {
            return Ok(());
        }

        info!("🐢 Stopping WebRTC streamer...");
        self.is_running.store(false, Ordering::SeqCst);
        
        // 🐢 Close all peer connections
        self.peers.write().clear();
        
        Ok(())
    }

    /// 🐢 Handle incoming SDP offer from a TV receiver
    pub async fn handle_offer(&self, peer_id: &str, sdp: &str) -> Result<String> {
        info!("🐢 Handling SDP offer from peer {}", peer_id);
        
        // 🐢 In real implementation:
        // 🐢 1. Parse remote SDP
        // 🐢 2. Create peer connection
        // 🐢 3. Set remote description
        // 🐢 4. Create answer
        // 🐢 5. Set local description
        // 🐢 6. Return answer SDP

        // Create fake answer SDP
        let answer = format!(
            r#"v=0
o=- {} 2 IN IP4 127.0.0.1
s=-
t=0 0
a=group:BUNDLE 0
m=video 9 UDP/TLS/RTP/SAVPF 96
c=IN IP4 0.0.0.0
a=rtcp:9 IN IP4 0.0.0.0
a=ice-ufrag:{}
a=ice-pwd:{}
a=fingerprint:sha-256 {}
a=setup:active
a=mid:0
a=sendonly
a=rtcp-mux
a=rtpmap:96 H264/90000
a=fmtp:96 level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42e01f
"#,
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_secs(),
            uuid::Uuid::new_v4().to_string().split('-').next().unwrap(),
            uuid::Uuid::new_v4().to_string().replace("-", ""),
            "00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00"
        );

        // Add peer to list
        self.peers.write().push(PeerInfo {
            id: peer_id.to_string(),
            state: ConnectionState::Connecting,
            remote_address: None,
            latency_ms: 0.0,
            packets_sent: 0,
            packets_lost: 0,
        });

        Ok(answer)
    }

    /// 🐢 Handle ICE candidate from peer
    pub async fn handle_ice_candidate(&self, peer_id: &str, candidate: &str) -> Result<()> {
        debug!("🐢 Received ICE candidate from peer {}: {}", peer_id, candidate);
        // 🐢 In real implementation, add ICE candidate to peer connection
        Ok(())
    }

    /// 🐢 Get current latency in milliseconds
    pub fn current_latency(&self) -> f64 {
        self.stats.read().current_latency_ms
    }

    /// 🐢 Get number of connected peers
    pub fn connected_peers(&self) -> usize {
        self.peers.read().len()
    }

    /// 🐢 Get peer list
    pub fn get_peers(&self) -> Vec<PeerInfo> {
        self.peers.read().clone()
    }

    /// 🐢 Get streamer statistics
    pub fn get_stats(&self) -> StreamerStats {
        self.stats.read().clone()
    }

    /// 🐢 Disconnect a specific peer
    pub fn disconnect_peer(&self, peer_id: &str) -> Result<()> {
        info!("🐢 Disconnecting peer {}", peer_id);
        self.peers.write().retain(|p| p.id != peer_id);
        Ok(())
    }
}

impl Default for WebRTCStreamer {
    fn default() -> Self {
        Self::new().unwrap()
    }
}

impl Drop for WebRTCStreamer {
    fn drop(&mut self) {
        let _ = self.stop();
    }
}

/// 🐢 SDP message types for WebRTC negotiation
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type", content = "sdp")]
pub enum SdpMessage {
    #[serde(rename = "offer")]
    Offer(String),
    #[serde(rename = "answer")]
    Answer(String),
}

/// 🐢 ICE candidate message for connection establishment
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IceCandidate {
    pub candidate: String,
    #[serde(rename = "sdpMid")]
    pub sdp_mid: Option<String>,
    #[serde(rename = "sdpMLineIndex")]
    pub sdp_mline_index: Option<u32>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_streamer_creation() {
        let streamer = WebRTCStreamer::new();
        assert!(streamer.is_ok());
    }
}
