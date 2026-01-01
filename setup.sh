#!/bin/bash

# AetherCast Setup Script
# 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
#
# This script installs all dependencies and sets up the development environment
# for the AetherCast screen mirroring application.
#
# Usage: ./setup.sh
# Requirements: macOS with Xcode Command Line Tools
#
# 🐢 @author AetherCast Team

set -e

# 🐢 Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                                                           ║${NC}"
echo -e "${BLUE}║     █████╗ ███████╗████████╗██╗  ██╗███████╗██████╗      ║${NC}"
echo -e "${BLUE}║    ██╔══██╗██╔════╝╚══██╔══╝██║  ██║██╔════╝██╔══██╗     ║${NC}"
echo -e "${BLUE}║    ███████║█████╗     ██║   ███████║█████╗  ██████╔╝     ║${NC}"
echo -e "${BLUE}║    ██╔══██║██╔══╝     ██║   ██╔══██║██╔══╝  ██╔══██╗     ║${NC}"
echo -e "${BLUE}║    ██║  ██║███████╗   ██║   ██║  ██║███████╗██║  ██║     ║${NC}"
echo -e "${BLUE}║    ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝     ║${NC}"
echo -e "${BLUE}║                     CAST 🐢                               ║${NC}"
echo -e "${BLUE}║                                                           ║${NC}"
echo -e "${BLUE}║              Setup Script v1.0.0                          ║${NC}"
echo -e "${BLUE}║                                                           ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""

# 🐢 Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 🐢 Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# 🐢 Function to print status
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_info() {
    echo -e "${BLUE}[i]${NC} $1"
}

# Check for macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    print_error "AetherCast is designed for macOS only."
    print_info "Screen capture using ScreenCaptureKit requires macOS 12.3 or later."
    exit 1
fi

# Check macOS version
MACOS_VERSION=$(sw_vers -productVersion)
MACOS_MAJOR=$(echo "$MACOS_VERSION" | cut -d. -f1)
if [ "$MACOS_MAJOR" -lt 12 ]; then
    print_error "macOS 12.3 or later is required for ScreenCaptureKit."
    print_info "Current version: $MACOS_VERSION"
    exit 1
fi
print_status "macOS version check passed ($MACOS_VERSION)"

# Check for Xcode Command Line Tools
if ! xcode-select -p &>/dev/null; then
    print_warning "Xcode Command Line Tools not found. Installing..."
    xcode-select --install
    echo "Please run this script again after Xcode Command Line Tools installation completes."
    exit 0
fi
print_status "Xcode Command Line Tools installed"

# Check for Homebrew
if ! command_exists brew; then
    print_warning "Homebrew not found. Installing..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    # Add Homebrew to PATH for Apple Silicon Macs
    if [[ $(uname -m) == "arm64" ]]; then
        eval "$(/opt/homebrew/bin/brew shellenv)"
    fi
fi
print_status "Homebrew installed"

# Check for Rust
if ! command_exists rustc; then
    print_warning "Rust not found. Installing via rustup..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
    source "$HOME/.cargo/env"
fi
print_status "Rust installed ($(rustc --version))"

# Check for Node.js
if ! command_exists node; then
    print_warning "Node.js not found. Installing via Homebrew..."
    brew install node
fi
NODE_VERSION=$(node --version)
print_status "Node.js installed ($NODE_VERSION)"

# Check for npm
if ! command_exists npm; then
    print_error "npm not found. Please install Node.js properly."
    exit 1
fi
print_status "npm installed ($(npm --version))"

# Install Rust dependencies
echo ""
print_info "Installing Rust dependencies..."
cd "$SCRIPT_DIR/core"

# Add necessary Rust targets if needed
rustup target add aarch64-apple-darwin x86_64-apple-darwin 2>/dev/null || true

# Build Rust core
echo ""
print_info "Building Rust core (this may take a few minutes)..."
if cargo build --release; then
    print_status "Rust core built successfully"
else
    print_error "Failed to build Rust core"
    print_info "This might be due to missing system dependencies."
    print_info "Make sure you have Xcode with iOS development tools installed."
    exit 1
fi

# Install Node.js dependencies for the Electron app
echo ""
print_info "Installing Electron app dependencies..."
cd "$SCRIPT_DIR/app"

if npm install; then
    print_status "Electron app dependencies installed"
else
    print_error "Failed to install Electron app dependencies"
    exit 1
fi

# Build Electron main process
echo ""
print_info "Building Electron main process..."
if npm run build:main; then
    print_status "Electron main process built"
else
    print_warning "Failed to build Electron main process (may need TypeScript compilation)"
fi

# Create a simple HTTP server script for the receiver
echo ""
print_info "Setting up receiver server..."
cd "$SCRIPT_DIR/receiver"

cat > serve.js << 'EOF'
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8081;

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, filePath);

  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('File not found');
      } else {
        res.writeHead(500);
        res.end('Server error');
      }
    } else {
      res.writeHead(200, { 
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n📺 AetherCast Receiver available at: http://localhost:${PORT}`);
  console.log(`   Open this URL in your Smart TV browser\n`);
});
EOF

print_status "Receiver server created"

# Print completion message
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                           ║${NC}"
echo -e "${GREEN}║              Setup Complete! 🎉                           ║${NC}"
echo -e "${GREEN}║                                                           ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}To run AetherCast:${NC}"
echo ""
echo -e "  ${YELLOW}1. Start the Electron app:${NC}"
echo -e "     cd app && npm run dev"
echo ""
echo -e "  ${YELLOW}2. (Alternative) Run the Rust server directly:${NC}"
echo -e "     cd core && cargo run --release --bin aethercast-server"
echo ""
echo -e "  ${YELLOW}3. Start the TV receiver server:${NC}"
echo -e "     cd receiver && node serve.js"
echo ""
echo -e "${BLUE}Quick Start:${NC}"
echo -e "  ./run.sh"
echo ""

# Create run script
cd "$SCRIPT_DIR"
cat > run.sh << 'EOF'
#!/bin/bash

# Quick start script for AetherCast

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Starting AetherCast..."
echo ""

# Start receiver server in background
echo "📺 Starting receiver server..."
cd "$SCRIPT_DIR/receiver"
node serve.js &
RECEIVER_PID=$!

# Give it a moment to start
sleep 1

# Start Electron app
echo "🖥️  Starting Electron app..."
cd "$SCRIPT_DIR/app"
npm run dev

# Cleanup on exit
trap "kill $RECEIVER_PID 2>/dev/null" EXIT
EOF

chmod +x run.sh
print_status "Run script created"

echo ""
print_info "Run './run.sh' to start AetherCast"
echo ""
