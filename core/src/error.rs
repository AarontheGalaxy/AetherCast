//! 🐢 Error types for AetherCast
//! 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Comprehensive error handling with descriptive English messages
//! 🐢 All errors include context for debugging and user feedback

use thiserror::Error;

/// 🐢 Result type alias for AetherCast operations
pub type Result<T> = std::result::Result<T, AetherError>;

/// 🐢 AetherCast error types - comprehensive error enumeration
#[derive(Error, Debug)]
pub enum AetherError {
    #[error("[AetherCast-Core] 🐢 Screen capture failed: {0}")]
    CaptureError(String),

    #[error("[AetherCast-Core] 🐢 Video encoding failed: {0}")]
    EncodingError(String),

    #[error("[AetherCast-Core] 🐢 WebRTC error: {0}")]
    WebRTCError(String),

    #[error("[AetherCast-Core] 🐢 Signaling server error: {0}")]
    SignalingError(String),

    #[error("[AetherCast-Core] 🐢 mDNS discovery error: {0}")]
    DiscoveryError(String),

    #[error("[AetherCast-Core] 🐢 Invalid PIN - please check and try again")]
    InvalidPin,

    #[error("[AetherCast-Core] 🐢 Pairing failed: {0}")]
    PairingError(String),

    #[error("[AetherCast-Core] 🐢 Already streaming - stop current stream first")]
    AlreadyStreaming,

    #[error("[AetherCast-Core] 🐢 Not streaming - start a stream first")]
    NotStreaming,

    #[error("[AetherCast-Core] 🐢 No display available for capture")]
    NoDisplay,

    #[error("[AetherCast-Core] 🐢 Permission denied: Screen recording permission required. Grant access in System Preferences > Privacy & Security > Screen Recording")]
    PermissionDenied,

    #[error("[AetherCast-Core] 🐢 VideoToolbox error: {0}")]
    VideoToolboxError(String),

    #[error("[AetherCast-Core] 🐢 Configuration error: {0}")]
    ConfigError(String),

    #[error("[AetherCast-Core] 🐢 IO error: {0}")]
    IoError(#[from] std::io::Error),

    #[error("[AetherCast-Core] 🐢 Serialization error: {0}")]
    SerializationError(#[from] serde_json::Error),

    #[error("[AetherCast-Core] 🐢 Internal error: {0}")]
    Internal(String),
}

/// 🐢 Convert from anyhow::Error to AetherError
impl From<anyhow::Error> for AetherError {
    fn from(err: anyhow::Error) -> Self {
        AetherError::Internal(err.to_string())
    }
}
