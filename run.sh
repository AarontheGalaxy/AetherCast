#!/bin/bash

# AetherCast Quick Start Script
# 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
#
# Launches the AetherCast application for development or testing.
# Starts both the Electron app and the TV receiver server.
#
# Usage: ./run.sh
#

set -e

# 🐢 Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 🐢 Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo ""
echo -e "${BLUE}🐢 Starting AetherCast...${NC}"
echo ""

# 🐢 Check if dependencies are installed
if [ ! -d "app/node_modules" ]; then
    echo -e "${GREEN}[!]${NC} Dependencies not installed. Running setup first..."
    ./setup.sh
fi

# 🐢 Start the Electron development server
echo -e "${GREEN}[✓]${NC} Starting Electron app..."
cd app

# 🐢 Run in development mode
npm run dev

echo ""
echo -e "${GREEN}🐢 AetherCast is now running!${NC}"
echo ""
