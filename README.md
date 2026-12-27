# Armies of Time

A 3-faction isometric turn-based strategy game inspired by *Armies of Gielinor*'s deterministic mechanics — built for **TV + Phone multiplayer** using PeerJS and free GitHub Pages hosting.

## Features
- **Sandbox Multiplayer:** Play with **0–3 humans** (on phones) and **0–3 bots** (up to 6 total players). Supports Human vs Human, Humans + Bots, or a **3 Bots FFA**.
- **3 Factions (45 Procedural Isometric 3D Units):**
  - **America** *(Zamorak mechanics)* — Minuteman/Volunteer rally loop, Mayan Sun Priest, Navy SEAL Frogman hijack, Liberty Supersoldier, P-51 Mustang, M67 Flame Tank.
  - **Russia** *(Bandos mechanics)* — Frost Shaman def-negation, AA Flak Crew, Katyusha paralyze aura, Blizzard Mystic fog, T-34, PT-76, Tsar-Mech.
  - **China** *(Guthix mechanics)* — Forest mastery, Imperial Alchemist (+5 HP boost), Fire-Lance Bombard artillery, J-20 Stealth Jet, Spirit Bamboo, Jade Dragon-Titan.
- **Duplicate Factions Supported:** Multiple players can pick the same faction with distinct glowing base-ring colors (`Blue`, `Red`, `Gold`, `Emerald`, `Purple`, `Orange`).

## Files
| File | Role |
|---|---|
| `net.js` | PeerJS connection layer between phones and TV |
| `game.js` | Shared 45-unit roster, deterministic AoG combat/LOS/pathing rules, map generator, and isometric 3D renderer |
| `tv.html` | Authoritative host, lobby + QR code, Bot AI, and big-screen TV view |
| `index.html` | Phone controller with auto-discovery Join, pan/tap map, damage preview, and summon drawer |

## Hosting on GitHub Pages
1. Create a **public** GitHub repository and upload the 4 files (`net.js`, `game.js`, `tv.html`, `index.html`).
2. Go to **Settings → Pages**, choose the `main` branch, and save.
3. Open `https://YOURNAME.github.io/REPONAME/tv.html` on the TV (or laptop connected to TV).
4. On phones (same Wi-Fi), scan the QR code or open `https://YOURNAME.github.io/REPONAME/` and tap **Join**.

## Local Testing
Run a static server inside this folder and open `http://localhost:8765/tv.html`:
```bash
python3 -m http.server 8765
```
Click **Preset: 3 Bots FFA** → **Start Match** to watch America, Russia, and China battle live!
