//! 🐢 Error types for AetherCast
//! 🐢 Comprehensive error handling with descriptive English messages
//! 🐢 All errors include context for debugging and user feedback

use thiserror::Error;

/// 🐢 Result type alias for AetherCast operations
pub type Result<T> = std::result::Result<T, AetherError>;

/// 🐢 AetherCast error types - comprehensive error enumeration
#[derive(Error, Debug)]
pub enum AetherError {
    #[error("🐢 Screen capture failed: {0}")]
    CaptureError(String),

    #[error("🐢 Video encoding failed: {0}")]
    EncodingError(String),

    #[error("🐢 WebRTC error: {0}")]
    WebRTCError(String),

    #[error("🐢 Signaling server error: {0}")]
    SignalingError(String),

    #[error("🐢 mDNS discovery error: {0}")]
    DiscoveryError(String),

    #[error("🐢 Invalid PIN - please check and try again")]
    InvalidPin,

    #[error("🐢 Pairing failed: {0}")]
    PairingError(String),

    #[error("🐢 Already streaming - stop current stream first")]
    AlreadyStreaming,

    #[error("🐢 Not streaming - start a stream first")]
    NotStreaming,

    #[error("🐢 No display available for capture")]
    NoDisplay,

    #[error("🐢 Permission denied: Screen recording permission required. Grant access in System Preferences > Privacy & Security > Screen Recording")]
    PermissionDenied,

    #[error("🐢 VideoToolbox error: {0}")]
    VideoToolboxError(String),

    #[error("🐢 Configuration error: {0}")]
    ConfigError(String),

    #[error("🐢 IO error: {0}")]
    IoError(#[from] std::io::Error),

    #[error("🐢 Serialization error: {0}")]
    SerializationError(#[from] serde_json::Error),

    #[error("🐢 Internal error: {0}")]
    Internal(String),
}

/// 🐢 Convert from anyhow::Error to AetherError
impl From<anyhow::Error> for AetherError {
    fn from(err: anyhow::Error) -> Self {
        AetherError::Internal(err.to_string())
    }
}
