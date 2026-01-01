# 🐢 AetherCast App Icons

# 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)

## Required Assets

### App Icon (icon.icns)

Create a 512x512 PNG icon with the following design:

- Background: Linear gradient from #3b82f6 (blue) to #1d4ed8 (dark blue)
- Center: TV/monitor icon in white
- Border: 2px rounded corners (rounded-2xl equivalent)
- Style: Flat design, macOS Big Sur style

To generate icon.icns from a 512x512 PNG:

```bash
mkdir icon.iconset
sips -z 16 16     icon-512.png --out icon.iconset/icon_16x16.png
sips -z 32 32     icon-512.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32     icon-512.png --out icon.iconset/icon_32x32.png
sips -z 64 64     icon-512.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128   icon-512.png --out icon.iconset/icon_128x128.png
sips -z 256 256   icon-512.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256   icon-512.png --out icon.iconset/icon_256x256.png
sips -z 512 512   icon-512.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512   icon-512.png --out icon.iconset/icon_512x512.png
cp icon-512.png icon.iconset/icon_512x512@2x.png
iconutil -c icns icon.iconset
```

### Tray Icon (tray-icon.png)

- Size: 22x22 (44x44 for @2x)
- Style: Template image (single color, will adapt to light/dark mode)
- Design: Simple TV/cast icon outline

### DMG Background (dmg-background.png)

- Size: 600x400
- Background: Dark gradient (#0f0f14 to #1a1a24)
- Text: "Drag AetherCast to Applications" with arrow
- Style: Matches app dark theme

## Placeholder Note

Until proper assets are created, the app will use:

- Empty native image for tray (displays as a dot)
- Default Electron icon for the app bundle
