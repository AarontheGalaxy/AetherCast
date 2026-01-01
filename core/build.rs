//! 🐢 AetherCast Build Script
//! 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Links against macOS native frameworks for screen capture and video encoding
//! 🐢 Requires macOS 12.3+ for ScreenCaptureKit support

/// 🐢 Main build function - configures framework linking
fn main() {
    // 🐢 Link against macOS frameworks for VideoToolbox and ScreenCaptureKit
    println!("cargo:rustc-link-lib=framework=VideoToolbox");
    println!("cargo:rustc-link-lib=framework=CoreMedia");
    println!("cargo:rustc-link-lib=framework=CoreVideo");
    println!("cargo:rustc-link-lib=framework=CoreFoundation");
    println!("cargo:rustc-link-lib=framework=ScreenCaptureKit");
    println!("cargo:rustc-link-lib=framework=AVFoundation");
    println!("cargo:rustc-link-lib=framework=Metal");
    println!("cargo:rustc-link-lib=framework=IOSurface");
    
    // Rerun if build script changes
    println!("cargo:rerun-if-changed=build.rs");
}
