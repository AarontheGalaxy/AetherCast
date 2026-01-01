//! 🐢 Stream configuration for AetherCast
//! 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Defines quality presets, codec options, and streaming parameters
//! 🐢 Supports everything from 720p to 4K @ 60fps

use serde::{Deserialize, Serialize};

/// 🐢 Stream quality presets - from bandwidth-friendly to ultra-high quality
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum QualityPreset {
    /// 🐢 720p @ 30fps, low bitrate - for slow networks
    Low,
    /// 🐢 1080p @ 30fps, medium bitrate - balanced
    Medium,
    /// 🐢 1080p @ 60fps, high bitrate - recommended
    High,
    /// 🐢 4K @ 60fps, maximum bitrate - best quality
    Ultra,
    /// 🐢 Custom settings
    Custom,
}

impl Default for QualityPreset {
    fn default() -> Self {
        QualityPreset::High
    }
}

/// 🐢 Video codec selection - H.264 for compatibility, H.265 for efficiency
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum VideoCodec {
    H264,
    H265, // HEVC - 🐢 Better compression, less compatibility
}

impl Default for VideoCodec {
    fn default() -> Self {
        VideoCodec::H264
    }
}

/// 🐢 Stream configuration - all parameters for capture and encoding
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StreamConfig {
    /// 🐢 Quality preset
    pub preset: QualityPreset,
    
    /// 🐢 Target width in pixels (0 = auto)
    pub width: u32,
    
    /// 🐢 Target height in pixels (0 = auto)
    pub height: u32,
    
    /// 🐢 Target frame rate
    pub fps: u32,
    
    /// 🐢 Target bitrate in kbps
    pub bitrate_kbps: u32,
    
    /// 🐢 Video codec
    pub codec: VideoCodec,
    
    /// 🐢 Enable hardware acceleration (VideoToolbox)
    pub hardware_acceleration: bool,
    
    /// 🐢 Capture cursor
    pub capture_cursor: bool,
    
    /// 🐢 Capture audio (screen audio)
    pub capture_audio: bool,
    
    /// 🐢 Low latency mode (reduces quality for lower latency)
    pub low_latency: bool,
    
    /// 🐢 Display ID to capture (0 = primary display)
    pub display_id: u32,
    
    /// 🐢 Signaling server port
    pub signaling_port: u16,
    
    /// 🐢 mDNS service name
    pub service_name: String,
}

impl Default for StreamConfig {
    fn default() -> Self {
        Self::from_preset(QualityPreset::High)
    }
}

impl StreamConfig {
    /// 🐢 Create configuration from a quality preset
    pub fn from_preset(preset: QualityPreset) -> Self {
        let (width, height, fps, bitrate_kbps) = match preset {
            QualityPreset::Low => (1280, 720, 30, 2000),
            QualityPreset::Medium => (1920, 1080, 30, 5000),
            QualityPreset::High => (1920, 1080, 60, 10000),
            QualityPreset::Ultra => (3840, 2160, 60, 25000),
            QualityPreset::Custom => (1920, 1080, 60, 10000),
        };

        Self {
            preset,
            width,
            height,
            fps,
            bitrate_kbps,
            codec: VideoCodec::H264,
            hardware_acceleration: true,
            capture_cursor: true,
            capture_audio: false,
            low_latency: true,
            display_id: 0,
            signaling_port: 8080,
            service_name: "AetherCast".to_string(),
        }
    }

    /// 🐢 Create a custom configuration
    pub fn custom(width: u32, height: u32, fps: u32, bitrate_kbps: u32) -> Self {
        Self {
            preset: QualityPreset::Custom,
            width,
            height,
            fps,
            bitrate_kbps,
            ..Default::default()
        }
    }

    /// 🐢 Get the aspect ratio
    pub fn aspect_ratio(&self) -> f64 {
        self.width as f64 / self.height as f64
    }

    /// 🐢 Calculate bytes per second from bitrate
    pub fn bytes_per_second(&self) -> u64 {
        (self.bitrate_kbps as u64 * 1000) / 8
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_config() {
        let config = StreamConfig::default();
        assert_eq!(config.preset, QualityPreset::High);
        assert_eq!(config.fps, 60);
        assert!(config.hardware_acceleration);
    }

    #[test]
    fn test_preset_config() {
        let config = StreamConfig::from_preset(QualityPreset::Ultra);
        assert_eq!(config.width, 3840);
        assert_eq!(config.height, 2160);
        assert_eq!(config.bitrate_kbps, 25000);
    }
}
