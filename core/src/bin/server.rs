//! 🐢 AetherCast Server Binary
//! 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Standalone server for running AetherCast without Electron.
//! 🐢 Useful for headless operation or CLI-based streaming.

use aethercast_core::{config::QualityPreset, AetherCast, StreamConfig};
use tracing::{error, info, Level};
use tracing_subscriber::FmtSubscriber;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // 🐢 Initialize logging
    let subscriber = FmtSubscriber::builder()
        .with_max_level(Level::INFO)
        .with_target(false)
        .with_thread_ids(false)
        .pretty()
        .init();

    println!(
        r#"
    ╔═══════════════════════════════════════════════════════════╗
    ║                                                           ║
    ║     █████╗ ███████╗████████╗██╗  ██╗███████╗██████╗      ║
    ║    ██╔══██╗██╔════╝╚══██╔══╝██║  ██║██╔════╝██╔══██╗     ║
    ║    ███████║█████╗     ██║   ███████║█████╗  ██████╔╝     ║
    ║    ██╔══██║██╔══╝     ██║   ██╔══██║██╔══╝  ██╔══██╗     ║
    ║    ██║  ██║███████╗   ██║   ██║  ██║███████╗██║  ██║     ║
    ║    ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝     ║
    ║                     CAST 🐢                               ║
    ║                                                           ║
    ║         Wireless Screen Mirroring for macOS              ║
    ║                     v1.0.0                                ║
    ║                                                           ║
    ║  Core Engine by AarontheGalaxy                           ║
    ║  Visit: https://github.com/AarontheGalaxy                ║
    ║                                                           ║
    ╚═══════════════════════════════════════════════════════════╝
    "#
    );

    info!("[AetherCast-Core] Starting AetherCast server...");

    // 🐢 Parse command line arguments
    let args: Vec<String> = std::env::args().collect();

    let preset = if args.contains(&"--low".to_string()) {
        QualityPreset::Low
    } else if args.contains(&"--medium".to_string()) {
        QualityPreset::Medium
    } else if args.contains(&"--ultra".to_string()) {
        QualityPreset::Ultra
    } else {
        QualityPreset::High
    };

    let port: u16 = args
        .iter()
        .position(|a| a == "--port")
        .and_then(|i| args.get(i + 1))
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);

    let config = StreamConfig::from_preset(preset);
    info!("🐢 Configuration: {:?}", preset);
    info!("🐢 Resolution: {}x{}", config.width, config.height);
    info!("🐢 FPS: {}", config.fps);
    info!("🐢 Bitrate: {} kbps", config.bitrate_kbps);

    // 🐢 Create AetherCast instance
    let mut aethercast = AetherCast::with_config(config);

    // 🐢 Initialize components
    info!("🐢 Initializing screen capture...");
    aethercast.init_capture().await?;

    info!("🐢 Initializing video encoder...");
    aethercast.init_encoder().await?;

    info!("🐢 Starting signaling server on port {}...", port);
    aethercast.start_signaling(port).await?;

    info!("🐢 Starting mDNS discovery...");
    aethercast.start_discovery("AetherCast").await?;

    // 🐢 Display PIN
    let pin = aethercast.get_pin();
    println!("\n");
    println!("  ┌─────────────────────────────────────────┐");
    println!("  │                                         │");
    println!("  │   Pairing PIN:  [ {} ]   🐢          │", pin);
    println!("  │                                         │");
    println!("  │   Enter this PIN on your TV to connect  │");
    println!("  │                                         │");
    println!("  └─────────────────────────────────────────┘");
    println!("\n");

    // 🐢 Display connection info
    if let Some(ip) = aethercast_core::discovery::MDNSDiscovery::get_local_address() {
        info!("🐢 Signaling URL: ws://{}:{}/ws", ip, port);
        info!("🐢 Receiver URL: http://{}:{}", ip, port + 1);
    }

    info!("🐢 Starting screen capture stream...");
    aethercast.start_streaming().await?;

    info!("🐢 AetherCast is running. Press Ctrl+C to stop.");

    // 🐢 Wait for Ctrl+C
    tokio::signal::ctrl_c().await?;

    info!("Shutting down...");
    aethercast.stop_streaming().await?;

    info!("Goodbye!");
    Ok(())
}
