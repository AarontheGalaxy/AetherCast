#!/bin/bash
# 🐢 AetherCast Icon Generator
# 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
#
# Generates a professional macOS .icns icon file from a source PNG
# Run from the app directory: ./scripts/generate-icon.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(dirname "$SCRIPT_DIR")"
ASSETS_DIR="$APP_DIR/assets"

echo "🐢 AetherCast Icon Generator"
echo "================================"

# Create assets directory if it doesn't exist
mkdir -p "$ASSETS_DIR"

# Check if source icon exists, if not create a placeholder
SOURCE_ICON="$ASSETS_DIR/icon-512.png"

if [ ! -f "$SOURCE_ICON" ]; then
    echo "📦 Creating placeholder icon using ImageMagick or sips..."
    
    # Try to create a simple icon using convert (ImageMagick) if available
    if command -v convert &> /dev/null; then
        echo "Using ImageMagick..."
        convert -size 512x512 \
            -define gradient:angle=135 \
            gradient:'#3b82f6'-'#1d4ed8' \
            -fill white -font Helvetica -pointsize 200 \
            -gravity center -annotate 0 "🐢" \
            "$SOURCE_ICON"
    else
        echo "⚠️  ImageMagick not found. Creating minimal placeholder..."
        # Create a simple solid color PNG using Python (usually available on macOS)
        python3 << 'PYTHON_SCRIPT'
import struct
import zlib

def create_png(width, height, rgb_color, output_path):
    def make_chunk(chunk_type, data):
        chunk_len = struct.pack('>I', len(data))
        chunk_crc = struct.pack('>I', zlib.crc32(chunk_type + data) & 0xffffffff)
        return chunk_len + chunk_type + data + chunk_crc

    # PNG signature
    signature = b'\x89PNG\r\n\x1a\n'
    
    # IHDR chunk
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    ihdr = make_chunk(b'IHDR', ihdr_data)
    
    # IDAT chunk (image data) - simple gradient
    raw_data = b''
    r1, g1, b1 = 0x3b, 0x82, 0xf6  # #3b82f6
    r2, g2, b2 = 0x1d, 0x4e, 0xd8  # #1d4ed8
    
    for y in range(height):
        raw_data += b'\x00'  # filter byte
        t = y / height
        for x in range(width):
            r = int(r1 + (r2 - r1) * t)
            g = int(g1 + (g2 - g1) * t)
            b = int(b1 + (b2 - b1) * t)
            raw_data += bytes([r, g, b])
    
    compressed = zlib.compress(raw_data, 9)
    idat = make_chunk(b'IDAT', compressed)
    
    # IEND chunk
    iend = make_chunk(b'IEND', b'')
    
    with open(output_path, 'wb') as f:
        f.write(signature + ihdr + idat + iend)

create_png(512, 512, (0x3b, 0x82, 0xf6), 'assets/icon-512.png')
print("✅ Created placeholder icon")
PYTHON_SCRIPT
    fi
fi

# Create iconset directory
ICONSET_DIR="$ASSETS_DIR/icon.iconset"
rm -rf "$ICONSET_DIR"
mkdir -p "$ICONSET_DIR"

echo "🔧 Generating iconset sizes..."

# Generate all required sizes using sips (built into macOS)
sips -z 16 16     "$SOURCE_ICON" --out "$ICONSET_DIR/icon_16x16.png" 2>/dev/null
sips -z 32 32     "$SOURCE_ICON" --out "$ICONSET_DIR/icon_16x16@2x.png" 2>/dev/null
sips -z 32 32     "$SOURCE_ICON" --out "$ICONSET_DIR/icon_32x32.png" 2>/dev/null
sips -z 64 64     "$SOURCE_ICON" --out "$ICONSET_DIR/icon_32x32@2x.png" 2>/dev/null
sips -z 128 128   "$SOURCE_ICON" --out "$ICONSET_DIR/icon_128x128.png" 2>/dev/null
sips -z 256 256   "$SOURCE_ICON" --out "$ICONSET_DIR/icon_128x128@2x.png" 2>/dev/null
sips -z 256 256   "$SOURCE_ICON" --out "$ICONSET_DIR/icon_256x256.png" 2>/dev/null
sips -z 512 512   "$SOURCE_ICON" --out "$ICONSET_DIR/icon_256x256@2x.png" 2>/dev/null
sips -z 512 512   "$SOURCE_ICON" --out "$ICONSET_DIR/icon_512x512.png" 2>/dev/null
cp "$SOURCE_ICON" "$ICONSET_DIR/icon_512x512@2x.png"

echo "🎨 Converting to .icns..."

# Convert iconset to icns using iconutil (built into macOS)
iconutil -c icns "$ICONSET_DIR" -o "$ASSETS_DIR/icon.icns"

# Cleanup iconset directory
rm -rf "$ICONSET_DIR"

echo ""
echo "✅ Icon generated successfully!"
echo "   Output: $ASSETS_DIR/icon.icns"
echo ""
echo "🐢 Ready to build AetherCast!"
