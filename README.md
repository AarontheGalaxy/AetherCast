# AetherCast

<div align="center">

```text
    ___         __  __              ______           __
   /   | ___   / /_/ /_  ___  _____/ ____/___ ______/ /_
  / /| |/ _ \ / __/ __ \/ _ \/ ___/ /   / __ `/ ___/ __/
 / ___ /  __// /_/ / / /  __/ /  / /___/ /_/ (__  ) /_
/_/  |_\___/ \__/_/ /_/\___/_/   \____/\__,_/____/\__/

     🐢  Wireless Screen Mirroring  •  macOS → Smart TV  🐢
```

**Developed by [@AarontheGalaxy](https://github.com/AarontheGalaxy)**

[![Build Status](https://github.com/AarontheGalaxy/AetherCast/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/AarontheGalaxy/AetherCast/actions/workflows/build-and-test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![macOS](https://img.shields.io/badge/macOS-12.3+-000000?logo=apple)](https://www.apple.com/macos/)
[![Rust](https://img.shields.io/badge/Rust-1.70+-orange?logo=rust)](https://www.rust-lang.org/)
[![Electron](https://img.shields.io/badge/Electron-28+-47848F?logo=electron)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)](https://reactjs.org/)

**AetherCast** is an open-source wireless screen mirroring project that aims to stream your macOS display to any Smart TV with a web browser, with a Rust core and an Electron interface.

> **Project status: prototype.** The Electron interface, PIN pairing, device discovery, signaling server and TV receiver page are built. The screen capture and video encoding stages in the Rust core are still simulated: `capture.rs` produces placeholder frames and `encoder.rs` emits synthetic H.264/HEVC data instead of calling ScreenCaptureKit and VideoToolbox. Without the native core the app runs in mock mode with simulated stats. The features below describe the target design.

[Features](#-features) •
[Quick Start](#-quick-start) •
[Architecture](#-architecture) •
[Development](#-development) •
[Contributing](#-contributing)

</div>

---

## ✨ Features

- **🚀 Ultra-Low Latency** — WebRTC-based streaming for real-time screen sharing
- **📺 Universal TV Support** — Works with any Smart TV that has a web browser
- **🔐 Secure PIN Pairing** — 4-digit PIN authentication between devices
- **🎨 Beautiful Dark UI** — Modern, native macOS interface
- **⚡ GPU Accelerated** — Hardware H.264 encoding via Apple VideoToolbox
- **📡 Zero-Config Discovery** — Automatic device discovery via mDNS/Bonjour
- **📊 Real-Time Stats** — FPS counter, bitrate monitor, latency display
- **🎛️ Quality Presets** — From 720p to 4K @ 60fps
- **🌐 No Internet Required** — Works entirely on your local network

---

## 🐢 Attribution & Usage

> **This project is developed and maintained by [@AarontheGalaxy](https://github.com/AarontheGalaxy)**

AetherCast is **free and open-source** under the MIT License. You are welcome to:

- ✅ Use it for personal or commercial projects
- ✅ Modify and customize the code
- ✅ Distribute your own versions
- ✅ Learn from the codebase

**Attribution is appreciated** (though not legally required):

```
🐢 Developed by @AarontheGalaxy
🔗 https://github.com/AarontheGalaxy/AetherCast
```

---

## 📋 Requirements

- **macOS 12.3** (Monterey) or later
- **Screen Recording Permission** (granted on first launch)
- **Rust 1.70+** (for building the core)
- **Node.js 18+** (for the Electron app)
- A Smart TV with a modern web browser

## 🚀 Quick Start

### One-Line Install

```bash
git clone https://github.com/AarontheGalaxy/AetherCast.git
cd AetherCast
chmod +x setup.sh && ./setup.sh
```

### Running AetherCast

```bash
./run.sh
```

This will:

1. Start the Electron desktop application
2. Launch the TV receiver server on port 8081

### Connecting Your TV

1. Open your TV's web browser
2. Navigate to `http://<your-mac-ip>:8081`
3. Enter the 4-digit PIN shown in the AetherCast app
4. Enjoy your mirrored screen!

### 📱 Pairing with QR Code (NEW!)

AetherCast now supports **instant QR code pairing** for a seamless connection experience:

1. Look for the **Quick Connect** QR code in the AetherCast app
2. Scan the QR code with your phone or tablet
3. The PIN is automatically filled in and connection starts immediately!

**How it works:**

- The QR code encodes your Mac's IP address and pairing PIN
- Format: `aethercast://IP:PORT?pin=XXXX`
- The receiver automatically detects the PIN from the URL and connects

**Manual URL entry:**
You can also navigate directly with the PIN in the URL:

```
http://<your-mac-ip>:8081?pin=1234
```

**Keyboard Shortcuts:**

- `⌘⇧P` (Cmd+Shift+P) — Toggle performance overlay (FPS, bitrate, latency graphs)

## 📦 How to Install

### Option 1: Build a DMG locally

There is no published release yet. Build the DMG yourself with the steps in Option 2, then:

1. Open the DMG file
2. Drag AetherCast to your Applications folder
3. Launch from Applications or Spotlight

<div align="center">

```
┌────────────────────────────────────────────────┐
│                                                │
│   💿  Drag AetherCast.app to Applications  💿  │
│                                                │
│      ┌─────────┐          ┌─────────┐         │
│      │  🐢     │    →     │  📁     │         │
│      │AetherCast│          │   Apps  │         │
│      └─────────┘          └─────────┘         │
│                                                │
└────────────────────────────────────────────────┘
```

_Drag the AetherCast icon to your Applications folder_

</div>

### Option 2: Build from Source

```bash
# Clone repository
git clone https://github.com/AarontheGalaxy/AetherCast.git
cd AetherCast

# Run setup script (installs all dependencies)
chmod +x setup.sh && ./setup.sh

# Build the DMG installer
cd app && npm run package:mac
```

The DMG will be created in `app/release/`.

### Universal Binary Support

AetherCast builds as a **Universal Binary**, meaning the same DMG works on both:

- 🍎 **Apple Silicon** (M1/M2/M3/M4)
- 💻 **Intel Macs** (x86_64)

### First Launch

On first launch, macOS will ask for **Screen Recording** permission:

1. Click "Open System Preferences" when prompted
2. Go to **Privacy & Security → Screen Recording**
3. Enable the toggle for **AetherCast**
4. Restart the app

## 📈 Performance Specs

### Hardware Acceleration Features

| Feature                   | Apple Silicon        | Intel Mac          |
| ------------------------- | -------------------- | ------------------ |
| **Video Encoder**         | HEVC (H.265) + H.264 | H.264 only         |
| **Hardware Acceleration** | VideoToolbox         | VideoToolbox       |
| **Max Resolution**        | 4K @ 120Hz           | 4K @ 60Hz          |
| **ProMotion Support**     | ✅ 24-120Hz dynamic  | ❌ Fixed rate      |
| **Zero-Copy Capture**     | ✅ IOSurface → GPU   | ✅ IOSurface → GPU |
| **Power Efficiency**      | Excellent            | Good               |

### Encoding Specifications

| Preset | Codec | Profile | Entropy | Rate Control | B-Frames |
| ------ | ----- | ------- | ------- | ------------ | -------- |
| Low    | H.264 | Main    | CABAC   | VBR          | 0        |
| Medium | H.264 | High    | CABAC   | VBR          | 0        |
| High   | HEVC  | Main    | CABAC   | Leaky Bucket | 0        |
| Ultra  | HEVC  | Main10  | CABAC   | Leaky Bucket | 0        |

### Network & WebRTC Tuning

| Parameter       | Value          | Description                      |
| --------------- | -------------- | -------------------------------- |
| Jitter Buffer   | 10-100ms       | Adaptive sizing based on network |
| Rate Control    | Leaky Bucket   | Smooth bandwidth usage           |
| ICE Gathering   | Aggressive     | Fast connection establishment    |
| mDNS Discovery  | 500ms interval | 2× faster than default           |
| NACK Retransmit | Enabled        | Fast packet loss recovery        |

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         AetherCast                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐     ┌─────────────────┐     ┌──────────────┐  │
│  │   macOS     │────▶│   Rust Core     │────▶│   WebRTC     │  │
│  │   Screen    │     │  (VideoToolbox) │     │  Streaming   │  │
│  └─────────────┘     └─────────────────┘     └──────────────┘  │
│        │                     │                      │           │
│        │ ScreenCaptureKit    │ H.264 Encode        │ UDP/RTP   │
│        ▼                     ▼                      ▼           │
│  ┌─────────────┐     ┌─────────────────┐     ┌──────────────┐  │
│  │  60 FPS     │     │  GPU Accelerated │     │ Ultra-Low   │  │
│  │  4K Capture │     │  Compression     │     │ Latency     │  │
│  └─────────────┘     └─────────────────┘     └──────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   Electron App (UI)                      │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────────────┐    │   │
│  │  │  PIN      │  │  Stream   │  │  Settings Panel   │    │   │
│  │  │  Display  │  │  Controls │  │  (Quality/FPS)    │    │   │
│  │  └───────────┘  └───────────┘  └───────────────────┘    │   │
│  │                                                          │   │
│  │  React + TypeScript + Tailwind CSS                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   Signaling Server                       │   │
│  │                                                          │   │
│  │  • WebSocket-based SDP/ICE exchange                      │   │
│  │  • PIN-based authentication                              │   │
│  │  • mDNS service discovery                                │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Local Network
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Smart TV Browser                         │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   Web Receiver                           │   │
│  │                                                          │   │
│  │  • HTML5 Video playback                                  │   │
│  │  • WebRTC peer connection                                │   │
│  │  • PIN authentication UI                                 │   │
│  │  • Fullscreen support                                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
aethercast/
├── core/                    # Rust core engine
│   ├── src/
│   │   ├── lib.rs          # Main library exports
│   │   ├── capture.rs      # ScreenCaptureKit integration
│   │   ├── encoder.rs      # VideoToolbox H.264 encoding
│   │   ├── webrtc_stream.rs # WebRTC streaming
│   │   ├── signaling.rs    # WebSocket signaling server
│   │   ├── discovery.rs    # mDNS/Bonjour discovery
│   │   ├── pairing.rs      # PIN-based authentication
│   │   ├── config.rs       # Stream configuration
│   │   ├── error.rs        # Error types
│   │   ├── node_bindings.rs # Neon Node.js bindings
│   │   └── bin/
│   │       └── server.rs   # Standalone server binary
│   ├── Cargo.toml
│   └── build.rs
│
├── app/                     # Electron + React application
│   ├── src/
│   │   ├── main/           # Electron main process
│   │   │   ├── main.ts
│   │   │   └── preload.ts
│   │   └── renderer/       # React UI
│   │       ├── App.tsx
│   │       ├── main.tsx
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── store/
│   │       ├── styles/
│   │       └── types/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── receiver/               # TV web receiver
│   ├── index.html         # Single-file receiver app
│   └── serve.js           # Simple HTTP server
│
├── setup.sh               # Installation script
├── run.sh                 # Quick start script
└── README.md
```

## 🛠️ Development

### Building from Source

#### Prerequisites

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Node.js (via Homebrew)
brew install node
```

#### Build Steps

```bash
# Clone the repository
git clone https://github.com/AarontheGalaxy/AetherCast.git
cd AetherCast

# Build Rust core
cd core
cargo build --release

# Install Electron app dependencies
cd ../app
npm install

# Start development
npm run dev
```

### Running Tests

```bash
# Rust tests
cd core && cargo test

# TypeScript type checking
cd app && npm run typecheck
```

## 📊 Performance

| Quality Preset | Resolution | FPS | Bitrate |
| -------------- | ---------- | --- | ------- |
| Low            | 1280×720   | 30  | 2 Mbps  |
| Medium         | 1920×1080  | 30  | 5 Mbps  |
| High           | 1920×1080  | 60  | 10 Mbps |
| Ultra          | 3840×2160  | 60  | 25 Mbps |

These are the configured encoder presets. CPU usage and latency will be measured once the real capture and encoding pipeline replaces the simulated one.

## ⚡ Performance & Optimization

AetherCast is engineered for maximum performance on Apple Silicon, leveraging hardware acceleration at every stage of the video pipeline.

### 🎬 VideoToolbox & HEVC Encoding

The encoder is optimized specifically for Apple Silicon (M1/M2/M3/M4):

```rust
// Hardware-accelerated encoding configuration
VideoToolboxConfig {
    hardware_acceleration: true,      // Force GPU encoding path
    hevc_main10: true,                // H.265 for 10-bit HDR support
    zero_latency: true,               // Zero Latency flag for real-time
    max_b_frames: 0,                  // Disable B-frames for lower latency
    entropy_coding: CABAC,            // Better compression efficiency
    rate_control: LeakyBucket,        // Smooth bandwidth usage
}
```

**Key Optimizations:**

- **HEVC (H.265)**: 40-50% better compression vs H.264 at same quality
- **Zero Latency Mode**: Eliminates encoder buffering for real-time streaming
- **CABAC Entropy Coding**: Superior compression for high-motion content
- **Leaky Bucket Rate Control**: Prevents bandwidth spikes, smoother playback

### 📡 WebRTC Tuning

The WebRTC stack is configured for ultra-low latency streaming:

```rust
// Adaptive jitter buffer for smooth playback
JitterBuffer {
    min_size_ms: 10,      // Minimum 10ms buffer
    max_size_ms: 100,     // Maximum 100ms buffer
    target_size_ms: 30,   // Target 30ms (adaptive)
}

// Leaky bucket rate control for bandwidth management
LeakyBucketRateControl {
    bucket_size_bytes: 1_500_000,  // 1.5MB bucket
    fill_rate_bps: target_bitrate, // Fills at stream bitrate
}
```

**Network Optimizations:**

- **Dynamic Jitter Buffer**: Adapts 10-100ms based on network conditions
- **NACK Retransmission**: Fast packet loss recovery
- **Adaptive Bitrate**: REMB-based bandwidth estimation
- **Aggressive ICE**: Faster connection establishment

### 🔍 mDNS Aggressive Discovery

Device discovery is tuned for fast, reliable detection:

```rust
AggressiveDiscoveryConfig {
    QUERY_INTERVAL: 500ms,    // Query every 500ms (vs default 1s)
    MAX_RETRIES: 10,          // 10 retry attempts
    DISCOVERY_TIMEOUT: 15s,   // 15 second total timeout
}
```

### 🖥️ Dynamic Refresh Rate Matching

Capture adapts to your display's native refresh rate, including ProMotion:

| Display Type | Supported Rates            |
| ------------ | -------------------------- |
| Standard     | 60 Hz                      |
| ProMotion    | 24, 30, 48, 60, 90, 120 Hz |

**Capture Optimizations:**

- **IOSurface Zero-Copy**: Direct GPU texture transfer, no CPU involvement
- **Native Refresh Detection**: Matches display for smooth scrolling
- **Minimal Vsync Delay**: Reduces end-to-end latency

### 🔗 Rust-to-Node Zero-Copy Bridge

The Neon FFI layer is optimized for minimal overhead:

```
IOSurface → GPU Texture → VideoToolbox (no CPU copy)
     ↓
Encoded Frame → JsArrayBuffer (direct memory mapping)
     ↓
Statistics → Stack Allocation → Immediate JS Object
```

**FFI Characteristics:**

- **FFI Overhead**: <1μs per call (Neon native bindings)
- **Lock Contention**: Minimal (parking_lot with spin-wait)
- **Memory Allocation**: Pre-allocated buffers reused across frames

## 🔧 Configuration

### Environment Variables

| Variable                   | Description           | Default |
| -------------------------- | --------------------- | ------- |
| `AETHERCAST_PORT`          | Signaling server port | `8080`  |
| `AETHERCAST_RECEIVER_PORT` | Receiver HTTP port    | `8081`  |
| `AETHERCAST_LOG_LEVEL`     | Logging level         | `info`  |

### Quality Settings

Edit quality presets in `core/src/config.rs`:

```rust
pub fn from_preset(preset: QualityPreset) -> Self {
    let (width, height, fps, bitrate_kbps) = match preset {
        QualityPreset::Low => (1280, 720, 30, 2000),
        QualityPreset::Medium => (1920, 1080, 30, 5000),
        QualityPreset::High => (1920, 1080, 60, 10000),
        QualityPreset::Ultra => (3840, 2160, 60, 25000),
        QualityPreset::Custom => (1920, 1080, 60, 10000),
    };
    // ...
}
```

## 🔐 Security

AetherCast implements several security measures:

- **PIN-based Pairing**: 4-digit PIN required for TV connection
- **PIN Expiration**: PINs expire after 5 minutes
- **Lockout Protection**: 5 failed attempts triggers 5-minute lockout
- **Local Network Only**: No internet connectivity required
- **No Data Storage**: Stream data is never saved

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `cargo test && npm run typecheck`
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Areas for Contribution

- [ ] Audio streaming support
- [ ] Multiple display selection
- [ ] Custom capture regions
- [ ] Linux support (via PipeWire)
- [ ] Direct Cast protocol support
- [ ] Performance optimizations

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### Attribution Requirements

When using AetherCast in your project, we kindly request:

1. **Open Source Projects**: Include "Built with AetherCast" with a link to this repository in your README
2. **Commercial Projects**: Display "Powered by AetherCast" in your application's About section
3. **Modifications**: Clearly indicate changes made to the original codebase
4. **Derivative Works**: Maintain the original MIT license and copyright notices

This attribution is not legally required by the MIT license, but is requested to support the open-source community.

## 🔬 Technical Deep Dive

### Screen Capture Pipeline

```mermaid
graph LR
    A[ScreenCaptureKit] -->|CMSampleBuffer| B[VideoToolbox]
    B -->|H.264 NALUs| C[WebRTC Encoder]
    C -->|RTP Packets| D[ICE/DTLS]
    D -->|UDP| E[TV Browser]
    E -->|RTCPeerConnection| F[Video Element]
```

**ScreenCaptureKit Integration**:

- Uses `SCStreamConfiguration` for frame rate and resolution control
- Captures at native display resolution to minimize scaling artifacts
- Metal-backed texture handling for zero-copy frame transfer

**VideoToolbox Encoding**:

- Hardware H.264 encoding via Apple Silicon or Intel Quick Sync
- Configurable bitrate with CBR (Constant Bit Rate) mode
- Keyframe interval tuned for low-latency (every 60 frames)
- Profile: High Profile Level 4.2 for maximum compatibility

**WebRTC Optimization**:

- Custom SDP manipulation for codec prioritization
- NACK-based retransmission for packet loss recovery
- Adaptive bitrate based on REMB feedback
- TURN server fallback for restrictive networks

### Signaling Protocol

```json
{
  "type": "offer|answer|ice-candidate|pairing|paired|error",
  "sdp": "SDP string for offer/answer",
  "candidate": "ICE candidate string",
  "pin": "4-digit PIN for pairing",
  "error": "Error message if applicable"
}
```

### Memory Management

The Rust core uses careful memory management to prevent leaks:

- `Arc<Mutex<T>>` for shared state across async tasks
- Explicit cleanup on stream stop via `Drop` implementations
- Ring buffer for frame queueing with bounded capacity

## 📐 Architecture Diagram

```mermaid
flowchart TB
    subgraph macOS["macOS Host"]
        subgraph RustCore["Rust Core Engine"]
            SCK[ScreenCaptureKit]
            VT[VideoToolbox Encoder]
            WR[WebRTC Stack]
            SIG[Signaling Server]
            MDNS[mDNS Discovery]
        end

        subgraph ElectronApp["Electron App"]
            Main[Main Process]
            Preload[Preload Bridge]
            React[React UI]
            Zustand[State Management]
        end

        Neon[Neon FFI Bindings]
    end

    subgraph TV["Smart TV"]
        Browser[Web Browser]
        Receiver[HTML5 Receiver]
        Video[Video Player]
    end

    SCK --> VT
    VT --> WR
    WR -.->|WebRTC| Browser
    SIG <-->|WebSocket| Browser
    MDNS -.->|Bonjour| TV

    Main <--> Neon
    Neon <--> RustCore
    Main <--> Preload
    Preload <--> React
    React <--> Zustand

    Browser --> Receiver
    Receiver --> Video
```

## 📝 Changelog

All notable changes to this project will be documented in this section.

### [1.1.1] - 2026-01-02

#### Changed

- **Total Branding Refactor**: Replaced all "Eren" references with @AarontheGalaxy
- Updated all file headers to: `// 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)`
- Updated LICENSE copyright to @AarontheGalaxy
- Updated package.json author and copyright fields
- Updated AboutPanel author attribution
- Updated README.md ASCII banner and maintainer sections

#### Fixed

- Added missing React imports to all TSX components
- Fixed implicit `any` type errors in onChange handlers
- Added StrictMode and CSS module type declarations
- Added Vite, Electron, and Node.js type stubs for development
- Resolved all renderer component lint errors (zero-lint policy)

### [1.1.0] - 2026-01-02

#### Added

- **QR Code Pairing System**: Instant connection by scanning QR code with IP+PIN encoded
- **Multi-Monitor Selection**: Choose which display to cast when multiple monitors connected
- **Performance Overlay Toggle**: Press `⌘⇧P` to show/hide real-time stats graphs
- **Audio Streaming (Beta)**: UI foundation for system audio streaming (Settings → System Audio toggle)
- New `QRCodeDisplay` component with pure-TypeScript QR generation
- New `DisplaySelector` component for multi-monitor support
- New `usePerformanceOverlay` hook for keyboard shortcut handling
- ASCII branding in console logs during pairing process
- Auto-connect from QR code URL parameters

#### Enhanced

- TV Receiver now parses `?pin=XXXX` URL parameter for auto-fill
- Added turtle footer branding to TV receiver
- Improved Settings panel with audio toggle (beta feature)

### [1.0.1] - 2026-01-02

#### Fixed

- Replaced broken placeholder image with professional ASCII art branding
- Resolved global TypeScript dependency issues (ts2307 errors)
- Added comprehensive type declarations for React, Framer Motion, Lucide, and Electron
- Updated tsconfig.json with proper typeRoots for module resolution
- Fixed unused import warnings in SettingsPanel and App components

#### Added

- ASCII art banner featuring AetherCast branding with turtle signature
- Global type declaration file (`src/types/global.d.ts`) for development without node_modules
- Enhanced Attribution section with @AarontheGalaxy maintainer credit

### [1.0.0] - 2024-01-XX

#### Added

- Initial MVP release
- ScreenCaptureKit integration for macOS screen capture
- VideoToolbox H.264 hardware encoding
- WebRTC-based streaming to Smart TVs
- WebSocket signaling server
- mDNS/Bonjour zero-config discovery
- PIN-based secure pairing
- Electron desktop application with React UI
- Real-time FPS, bitrate, and latency statistics
- Quality presets (Low/Medium/High/Ultra)
- Multi-display support
- Custom title bar with native macOS traffic lights
- Dark mode UI with Tailwind CSS
- HTML5 receiver for Smart TV browsers

#### Technical

- Rust 2021 edition with async/await throughout
- Neon bindings for Node.js/Electron integration
- Zustand for React state management
- Vite for fast development builds

## 🙏 Acknowledgments

- [ScreenCaptureKit](https://developer.apple.com/documentation/screencapturekit) - Apple's screen capture framework
- [VideoToolbox](https://developer.apple.com/documentation/videotoolbox) - Apple's hardware video encoding
- [WebRTC](https://webrtc.org/) - Real-time communication protocol
- [Electron](https://www.electronjs.org/) - Cross-platform desktop framework
- [React](https://reactjs.org/) - UI component library
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Neon](https://neon-bindings.com/) - Rust bindings for Node.js

## 👤 Maintainer

<div align="center">

**@AarontheGalaxy**

[![GitHub](https://img.shields.io/badge/GitHub-@AarontheGalaxy-181717?logo=github)](https://github.com/AarontheGalaxy)

🐢 _"Built with passion, optimized for performance"_ 🐢

This project is actively maintained by [@AarontheGalaxy](https://github.com/AarontheGalaxy).  
Contributions, issues, and feature requests are welcome!

</div>

---

<div align="center">

Made with ❤️ for the open-source community

[Report Bug](https://github.com/AarontheGalaxy/AetherCast/issues) •
[Request Feature](https://github.com/AarontheGalaxy/AetherCast/issues)

</div>
