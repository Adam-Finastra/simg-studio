# SIMG Studio — Full-Stack MVP

SIMG Studio creates one `.simg` file containing a still image, a finished audio mix, and a JSON manifest. It also opens `.simg` files in the built-in player.

## Requirements
- Node.js 20+
- npm

## Run locally
```bash
# Terminal 1 — API
cd server
cp .env.example .env
npm install
npm run dev

# Terminal 2 — web app
cd client
npm install
npm run dev
```
Open http://localhost:5173. The API runs at http://localhost:4000.

## What is implemented
- Image upload and preview.
- Multi-track audio workspace: add multiple audio files, set each track's start offset and volume, trim start/end, mute tracks, and preview the mix.
- Browser-side audio rendering using Web Audio API.
- SIMG packaging and parsing. Format: 8-byte magic `SIMGFILE`, 4-byte big-endian manifest length, UTF-8 JSON manifest, then image bytes and mixed audio bytes.
- Open and play an existing `.simg` file.
- Express API for health checks and persistent project metadata (`server/data/projects.json`) when the API is running.

## Important MVP limitations
- The current mixer exports a stereo WAV mix in the browser. The server stores project metadata only; binary media processing and SIMG packaging happen in the browser. It does not perform DAW-grade mastering.
- Audio preview/export requires a user gesture in browsers.
- WhatsApp can transport `.simg` as a document, but does not natively render this custom format. The recipient needs SIMG Studio or a compatible viewer.
- This is a development MVP, not a signed installer or app-store release.

## SIMG v1 container layout
| Offset | Size | Meaning |
|---|---:|---|
| 0 | 8 bytes | ASCII `SIMGFILE` |
| 8 | 4 bytes | Manifest byte length (uint32 BE) |
| 12 | variable | UTF-8 JSON manifest |
| next | image length | Image payload |
| next | audio length | Audio payload |

Manifest stores version, MIME types, filenames, byte lengths, and creation timestamp. Payload bytes are stored directly; no base64 expansion.
