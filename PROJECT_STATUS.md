# The Loop web walkthrough

## Unreal Engine 5.9 preview

Double-click **Preview The Loop in Unreal.cmd**. With Node.js installed, it rebuilds the shared game before launching Unreal. Without Node, a previous web build or a running local rink server is needed. See [arcade setup](arcade-roms/README.md) for the local MAME runtime and authorized ROM requirements.

Choose **Free Roam** or **Automatic Mode**, then pick a character. These modes run the current web game in Unreal's embedded Chromium viewport, not a native Unreal port. They join the rink server on this PC if available; otherwise Unreal starts a private loopback room. Start the LAN server first to play with others. **T** switches modes. **Back to Unreal menu** closes the session and restores native rendering and music.

In Unreal Free Roam, move the mouse to look around without holding a button. Press **Esc** to release the cursor and click the rink once to resume mouse look.

**Unreal tour** retains the native 3D map. The Unreal title's character and audio controls apply to that tour; shared gameplay has its own character selection and settings. Use a WebXR browser for VR.

After a web build, run `node Unreal\Tools\check_shared.cjs` on the development PC to exercise the offscreen Unreal preview with Playwright. It uses an isolated room, checks both modes and audio playback, and tests a 25-cent purchase when the local Galaga set is present.

## Run it

Double-click **Start Loop Server.cmd** on a private network and open the address it prints. Keep that console open. The server rebuilds the split version when Node.js is available. It uses Python 3.12 or newer for the paired local music library. Press **F3** in the game to toggle frame timing and rendering statistics. Stop sharing with Ctrl+C.

For offline play, open **The Loop Walkthrough.html** directly. This self-contained version keeps the single-file download and shares the gameplay code with the server.

The server picks one random opening song from `Music\JAM SKATE`, then continues with shuffled `Music\ALL SKATE`. The rink starts in All Skate with the house lights at 40%. Joining an active room keeps the current song. Each player or their selected character in Automatic Mode can use the booth. Choosing Jam Skate shuffles `Music\JAM SKATE` and dims the lights to 10%.

In Free Roam, press **Space** to jump on skates. For the stage, press **8**, then **E** to climb up. Press **Space** alone to launch onto the rink or **E** to step down. Press **9** to try the ramp jump. Run `node walkthrough-source/check-jumps.cjs` after publishing to test both versions.

## Joining the shared rink

Open the same server address on each device on the private network. Pick different Regulars in Free Roam or Automatic Mode. A taken character stays reserved for 30 seconds after disconnecting; refreshing the same tab can reclaim it.

Every joined player can hear the live song and press **R** at the DJ booth to browse the server library, change music, queue requests, or start skating modes and games for everyone. No pairing code is needed after joining. Pairing is optional for library access before choosing a character. If autoplay is blocked, tap **Play rink music**. Volume, **Mute music**, and files chosen from an individual device stay local.

During Slow Skate, put on skates, walk within three metres of your partner, look at them and press **E** to ask or accept. The same action appears on the toolbar when you're facing them. Online partners answer from their own screen. Neil and Michelle skate face to face around the oval. Press **E** to leave. Unpaired skaters visit the arcade, cafeteria, restrooms and benches or watch from the low wall.

Players can see one another move. NPC activity and game results are still simulated separately. The room is held in memory and resets on server restart. Static hosting and the standalone HTML remain single-player.

The DJ booth's **Game** button picks Limbo or Shoot the Duck with equal odds when Limbo Rock is available. For **Shoot the Duck**, put your own copy of `Beasty Boys- girls.mp3` in `Music\GAME` and reload. Without Girls, Game uses a random All Skate track for Shoot the Duck, falling back to another available song. The separate Shoot the Duck button offers 90-second practice when Girls is missing. Skate toward center rink, tap **Space** once and move the mouse left or right to center the needle. Retry after falling; the longest glide wins when the song ends.

The DJ calls everyone to the floor at the start of Shoot the Duck. The announcement uses the rink volume and mute controls; music dips briefly under the voice.

After building the web version, `node walkthrough-source/check-rink.cjs` exercises two Chrome browsers against a temporary local server. It requires playable All Skate, Jam Skate, Slow Skate and Limbo tracks, including an opening track longer than 30 seconds.

## Editing with VS Code, Copilot or Codex

Work in `walkthrough-source`. Check `git status` before switching tools. Keep one editor making changes at a time. The HTML at the project root is generated and will be overwritten by the next publish build.

- `after-hours.html` contains the shared scene, movement and frame loop. `after-hours.cjs` assembles the feature files and reads the plan, roster and artwork.
- `web-build.cjs` writes the split site. `loader.js` fetches the manifest and binary packs, then runs the scripts in order. `serve.py` serves the site and paired music routes.
- `performance.js` prepares skaters during startup. `details.js` groups equipment behind the closed lobby doors. Recheck sightlines if the lobby layout changes.

Run from the project root with Node.js installed.

```powershell
node walkthrough-source/after-hours.cjs --web
node walkthrough-source/benchmark.cjs local 2
node walkthrough-source/after-hours.cjs --publish
```

The benchmark uses Chrome and Playwright. It tests the first visit and reload in the same browser, selects Neil, measures 36 frames, toggles F3 and visits concessions. The publish command only updates local files. Commit the source and refreshed offline HTML together. Check the offline file size before adding large assets as it already exceeds 97 MiB.

## Hosting notes

The ignored `web-dist` folder includes the page and content-hashed assets. Existing builds keep old hashed files available for open tabs. For a clean deployment build from a fresh checkout. Serve index.html with revalidation, cache hashed files as immutable and enable gzip negotiation for the supplied .gz variants. A static host needs a separate solution for paired music playback. The local Music folder stays outside the web build.

The initial load still downloads the scene and prepares the GPU. Faster entry can mean a longer wait at the loading screen. Compare timings on the same machine and viewport.
