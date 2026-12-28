# 🌌 DeskOrb

[![Release](https://img.shields.io/github/v/release/mandrivani/DeskOrb?color=38bdf8&style=flat-square)](https://github.com/mandrivani/DeskOrb/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/mandrivani/DeskOrb/total?color=10b981&style=flat-square)](https://github.com/mandrivani/DeskOrb/releases)
[![Stars](https://img.shields.io/github/stars/mandrivani/DeskOrb?color=f59e0b&style=flat-square)](https://github.com/mandrivani/DeskOrb/stargazers)
[![License](https://img.shields.io/github/license/mandrivani/DeskOrb?color=8b5cf6&style=flat-square)](LICENSE)
![Windows](https://img.shields.io/badge/platform-Windows%2011%20(x64)-0078D6?style=flat-square)

A modern, lightweight **Windows 11 Custom Desktop & Mini OS** built with **Electron** — designed for speed, cleanliness, and zero clutter.

<p align="center">
  <img src="assets/screenshot.jpg" alt="DeskOrb v1.3.0 Preview" width="100%" />
</p>

## ✨ Features

- **Clean Work Area Desktop**: Borderless full work-area mode keeping the native Windows 11 taskbar visible (with DPI-scaling fixes for 14" monitors & multi-monitor support). Default clean view hides Desktop icons & category badges until toggled.
- **Spotlight App Launcher (`/`)**: Instant keyboard-navigable search across Start Menu & Desktop apps with real extracted icons.
- **Compact Radial Hub Dock**: Streamlined 8-icon borderless dock opening comet-flash radial hubs for **Media Player**, **Graphics**, **Office Hub**, **Mini Game**, **Tools**, **Utility**, and **Pinned Apps** — freely drag-and-drop reorderable.
- **AI Background Remover Studio (Offline)**: Local ONNX neural segmentation (`@imgly/background-removal-node`) with interactive Before/After split slider, solid color presets (including red/blue ID photo), custom **background image** compositing, and edge feathering.
- **Graphics Studio**: Batch **Image Compressor** (MozJPEG/WEBP/PNG), **Resize & Crop** (IG Story/Feed/Portrait, YT Thumb, 3×4/4×6 presets), and offline **QR Code Generator**.
- **Video Split / Cut Studio**: Local `ffmpeg` trimmer with live video preview, dual-handle timeline scrubbing, **Preview Clip**, **Audio Fade In/Out**, and Car Android compatible H.264/AAC export.
- **Utility Studio**: **Power Timer** (Shutdown / Restart / Sleep / Lock by duration OR exact clock `HH:MM`) and **System Info** (real physical cores, RAM, uptime, IP, Flush DNS, Task Manager, Recycle Bin).
- **Auto Update Checker**: Live version badge and one-click **Check Update** against GitHub Releases.
- **Microsoft Office Hub Radial**: Circular radial launcher with bundled crisp Fluent Microsoft 365 icons, comet-flash orbit ring, and multi-version detection (`Office 2007`–`365`, Start Menu `.lnk`, and Store URI fallback).
- **Radial Image & Document Converter Orb**: Internal & standalone (`Ctrl+Shift+C`) Always-on-Top circular drop orb supporting `PNG`, `JPG`, `WEBP`, `ICO`, `AVIF`, `GIF`, `PDF Merge/Split`, `Images → PDF`, `PDF → DOCX/XLSX/TXT`, and `DOCX/MD/TXT/HTML` conversions.
- **Offline Local Music Player**: Zero-RAM local player (`.mp3`, `.wav`, `.m4a`, `.flac`, `.ogg`, `.aac`) with playlists, folder import, spinning vinyl disc, live Web Audio FFT spectrum visualizer, shuffle/repeat, and seek bar.
- **Offline Local Movie Player**: Hardware-accelerated video player (`.mp4`, `.mkv`, `.webm`, `.mov`, `.avi`) with `1× Once`, `Repeat 1`, `Auto Next`, and `Repeat All` modes, playback speed, Picture-in-Picture, mute, and fullscreen.
- **Integrated YouTube + Downloader Studio**: Built-in `WebContentsView` YouTube popup with direct `⬇ Download` handoff to `yt-dlp` + `ffmpeg`. Downloads **Car Android / TV compatible MP4** (`H.264/avc1` + `AAC/mp4a` + `+faststart`), supports playlist inspector, **Pause / Resume / Redownload**.
- **Weather & Prayer Times (Realtime)**: Free, no-API-key **Open-Meteo** weather + **AlAdhan** (`KEMENAG RI` method) prayer schedule with live countdown, automatic highlight rollover, **3 bundled Adhan recitations** (*Madinah*, *Makkah*, *Al-Aqsa*), and a centered **Audio Wave** widget with Test/Stop controls.
- **Live Wallpaper & Effects**: 5 particle styles (*Cyber Terminal*, *Matrix Rain*, *Stars*, *Snow*, *Fireflies*), custom wallpaper blur/dim, 5 cursor trail animations + click ripples, and circular music-reactive visualizer.
- **Extras**: Browser Bookmarks, Quick Notes & To-Do, Ambient Sound Studio, Pomodoro Focus Timer, System Monitor (`CPU`/`RAM`/`BAT`/optional `TEMP`), **Neon Snake** mini-game (mouse pixel steering + D-pad + Arrow/WASD).
- **Bilingual UI**: Instant switching between **🇮🇩 Bahasa Indonesia** and **🇬🇧 English**.
- **Lazy-Loaded Instant Startup**: Heavy converters (`sharp`, `pdf-lib`, `docx`, `xlsx`, `mammoth`) load only on first use.

## 🚀 Development

```bash
npm install
npm start
```

## 📦 Build Windows Installer

```bash
npm run dist
```

Output: `dist/DeskOrb Setup 1.4.0.exe` (NSIS x64).

## 🔐 Requirements for YouTube Downloader (Optional)

```powershell
winget install yt-dlp.yt-dlp
winget install yt-dlp.FFmpeg
```

## ☕ Support / Traktir Kopi (PayPal)

If you enjoy DeskOrb, feel free to support development via PayPal!

<p align="left">
  <img src="assets/paypal-qr.jpg" alt="PayPal QR Code" width="220" />
</p>

## 📄 License

Released under the [MIT License](LICENSE).
