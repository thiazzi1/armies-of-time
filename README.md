# Armies of Time

A 3-faction isometric turn-based strategy game inspired by *Armies of Gielinor*'s deterministic mechanics — playable **standalone on a single phone/laptop** (no TV required!), pass-and-play, bot-only FFA, or with an **optional TV big screen** and phones over PeerJS.

## Features
- **TV Optional:** Open the main URL directly on any phone or laptop and tap **Play / Host Here (No TV Needed)**. Other phones on the same Wi-Fi can still join via the **Invite Phones** QR code!
- **Any Player Combination (0–3 Humans + 0–3 Bots, max 6):**
  - One-tap lobby presets: **1P + 1 Bot**, **1P + 2 Bots**, **2 Bots**, **3 Bots FFA**
  - Mix freely with **+ Local Player**, **+ Bot**, and remote phones (e.g., 2 Bots, 1 Human + 1 Bot, 3 Humans, or 3 Humans + 1 Bot).
- **3 Factions (45 Procedural Isometric 3D Units):**
  - **America** *(Zamorak mechanics)* — Volunteer rally loop, Mayan Sun Priest, SEAL Frogman hijack, Liberty Supersoldier, P-51 Mustang, M67 Flame Tank.
  - **Russia** *(Bandos mechanics)* — Frost Shaman def-negation, AA Flak Crew, Katyusha paralyze aura, Blizzard Mystic fog, T-34, PT-76, Tsar-Mech.
  - **China** *(Guthix mechanics)* — Forest mastery, Imperial Alchemist (+5 HP boost), Fire-Lance Bombard artillery, J-20 Stealth Jet, Spirit Bamboo, Jade Dragon-Titan.
- **Duplicate Factions Supported:** Multiple players can pick the same faction with distinct glowing base-ring colors (`Blue`, `Red`, `Gold`, `Emerald`, `Purple`, `Orange`).

## Live URLs (GitHub Pages)
- **Play / Host (No TV Needed):** `https://thiazzi1.github.io/armies-of-time/`
- **Optional TV Big Screen:** `https://thiazzi1.github.io/armies-of-time/tv.html`

## Files
| File | Role |
|---|---|
| `net.js` | PeerJS connection layer (`VERSION = 2`) |
| `game.js` | Shared 45-unit roster, deterministic AoG engine (`Game.createEngine`), Bot AI, map generator, and isometric 3D renderer |
| `index.html` | Standalone phone/laptop host + player client (QR invite optional) |
| `tv.html` | Optional big-screen War Room host with always-visible QR code and Web Audio SFX |

## Local Testing
Run a static server inside this folder:
```bash
python3 -m http.server 8765
```
Open `http://localhost:8765/` to play directly with no TV, or `http://localhost:8765/tv.html` for the big-screen view.
