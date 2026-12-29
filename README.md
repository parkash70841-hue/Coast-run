# Coast Run Android project

This is an Android Studio project wrapping the supplied Coast Run HTML game in a landscape, immersive Android WebView.

## Build an APK using GitHub Actions
1. Create a GitHub repository and upload the **contents** of this folder to its root.
2. Open the repository's **Actions** tab.
3. Select **Build Coast Run APK** and press **Run workflow** (or push to `main`).
4. When the workflow completes, open its run and download the `Coast-Run-debug-APK` artifact.
5. Extract the ZIP and install `app-debug.apk` on Android. Allow installation from that source if Android asks.

## What is new in 1.1
- Live rooms for up to 4 players (Multiplayer button): one player creates a room, the others enter its 5-character code.
- Synthesised game audio (`audio.js`), lobby motion and sound/graphics settings (`ui.js`), multiplayer (`net.js`).

## New in 1.2
- `features.js`: F1-style cars, GAS pedal, one skill per car, damage and respawn, garage and skin previews, finish transition.

## New in 1.3
- `gfx.js`: GPU instancing, clearcoat tuning, emissive lights, showroom planar reflection, light beams, GPU particles, and cannon.js rigid bodies (cones and debris).

## New in 1.4
- `lobby.js` and `maps.js`: new lobby layout, track pictures, profile card, lobby music, rival crashes.

## New in 1.5
- `arena.js`: six distinct car bodies, three long tracks, stadium battle arena (offline or in a room).

## New in 1.6
- `pro2.js`: F1 bodies, live rooms replace ghost codes, 3D loading screen, gamepad/keyboard/mouse, combat arena upgrade, cyan theme.

## Controls
- Keyboard: A/D steer, W gas, S brake, Shift nitro, Space skill, F fire, R missile, Esc pause.
- Mouse: left gas (arena: fire), right nitro (arena: missile).
- Xbox: left stick steer, RT gas, LT brake, A nitro, X or Y skill, RB fire, B missile, Menu pause.

## Important notes
- Package ID: `com.om.coastrun`.
- Three.js and PeerJS are bundled, so offline racing no longer needs a CDN. Google Fonts still load online, with a system font fallback.
- Multiplayer uses the free public PeerJS service to connect players, then WebRTC between them. It needs internet, has no uptime guarantee, and may fail on some mobile networks (no TURN relay of your own).
- Traffic and coins are separate on each phone; rival positions and finish times are shared. Times are reported by each phone, so it is not cheat-proof.
- This is a debug APK workflow. Each GitHub runner may sign with a different debug key. If Android refuses to update the old app, uninstalling it erases saved progress.
