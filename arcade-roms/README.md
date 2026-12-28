# The Loop — MAME arcade

Four cabinets run on the browser build of MAME 2003-Plus.
Use only ROMs you are authorized to use. No games come with the project.

1. Start Free Roam. Face the cabinet or choose its name under **Close-ups**.
2. Press **E**. On the server PC the cabinet automatically reads the
   extracted chips installed in the corresponding folder below, even after a
   browser refresh. No file selection is needed.
3. Wait for the real machine's self-test and **Credit 1** before pressing
   **Enter**. Use arrows and Space. Escape returns
   to the rink. Each session buys one 25¢ credit.
   Leaving early forfeits the credit. Settings → Arcade Volume controls sound.
   DJ music plays at 60% of your selected music level during play and
   returns to its previous level on exit.

| Cabinet | Folder under `arcade-roms` | Driver | Controls |
| --- | --- | --- | --- |
| Galaga | `galaga` | `galaga` | Left/right, Space fires |
| Excitebike | `excitebk` | `excitbkj` (Japan) | Arrows steer and tilt, Space/X throttles |
| Sinistar | `sinistar` | `sinistar` | Arrows fly, Space fires, X launches a Sinibomb |
| Star Wars | `starwars` | `starwars` | Arrows aim, Space fires; Enter also pulls the trigger |

The installed Star Wars math PROMs match newer MAME dumps. The older
core reports checksum warnings for those four chips. The adapter verifies
their specific CRCs and checks the credit on the vector display.
The six-chip `gaunt2g` clone alone is incomplete; Gauntlet II is not enabled.

The server only returns an in-memory ZIP of the allowlisted cabinet chips
to same-origin requests from the server PC. It accepts underscore or hyphen
chip names. Extract `.7z` archives first. Other computers must use their own
authorized files: in Settings select all required chips or one complete ZIP.
This optional override lasts until reload and is never uploaded. This directory
is ignored by Git except for this README; direct file URLs are disabled. Never
put ROMs in `web-dist` or the source asset directories.

## Local installation

From the project root on Windows, with Node, npm and Windows tar:

```powershell
node .\walkthrough-source\arcade\setup.cjs
node .\walkthrough-source\after-hours.cjs --web
node .\walkthrough-source\check-arcade.cjs --homebrew
node .\walkthrough-source\check-arcade.cjs
node .\walkthrough-source\check-arcade.cjs --cabinets
```

Setup downloads only pinned emulator and ZIP dependencies, checks their
package digests and unpacks them into the ignored local runtime directory.
Rerun setup on a fresh checkout. These checks use Chrome/Playwright and
an isolated rink. `--homebrew` needs no private files. It builds an original
[CC0-1.0 arrow challenge](../walkthrough-source/arcade/check-rom.cjs)
in memory for MAME's horizontal `maze` board. Only the test browser
substitutes this configuration; the game is never in the release. The
default check uses the private split set in `arcade-roms\galaga` for
vertical gameplay and sound. `--cabinets` checks the other three installed sets.
Web builds without the runtime omit playable cabinets.
Use the server version, not the single-file offline walkthrough. Desktop
arcade play does not change the VR tour.

## How it works

The [cabinet definitions](../walkthrough-source/arcade/cabinets.js) link a
unique `id` and physical `model` to a display `name`, `enabled` flag,
`core`, driver ZIP filename `rom`, `cost` in cents, keyboard `keys`,
`orientation`, width/height `aspect`, optional authorized `artwork` URL
and `crt` toggle. The driver handles rotation. Additional buttons can use
`action2` and `action3`. For automatic loading, add the exact local chip
filenames to `arcade_chips` in [serve.py](../walkthrough-source/serve.py)
under the same `id`, then restart the server. Use `approach` in metres
for deeper cabinets, and `extraFiles` for optional palette or decoder chips.

To enable another compatible single-set game, use the exact driver name
and chip CRCs for this version, not a current desktop MAME set by default.
Set `bootFrames` past the machine's self-test. Calibrate `creditTile` for
the game's credit digit using the native **unrotated** video frame: `x,y`
locate its 8×8 tile and `empty,paid` count white pixels for 0 and 1
(`green:true` counts green alone, `color:true` counts bright pixels in any
channel on colored displays). Games
with different credit displays need their own verification logic. No BIOS,
parent set, disk image or sample archives are loaded by this adapter.

The [adapter](../walkthrough-source/arcade/mame.js) verifies each chip
by CRC, assembles a temporary ZIP in memory, launches the local non-threaded
WebAssembly runtime in a disposable iframe and checks the actual screen
before and after one coin pulse. The wallet is debited only on confirmation.
The rink continues music and network polling without rendering the 3D scene.

## Licenses

- [EmulatorJS MAME 2003-Plus 4.2.3](https://www.npmjs.com/package/@emulatorjs/core-mame2003_plus/v/4.2.3)
  uses the classic MAME **non-commercial** license, not modern MAME's
  licensing. See the installed `runtime\license.txt`, [core source](https://github.com/EmulatorJS/mame2003-plus-libretro),
  [RetroArch frontend](https://github.com/EmulatorJS/RetroArch) and
  [build system](https://github.com/EmulatorJS/build). For private local
  use; review source and distribution obligations before redistributing.
- [fflate 0.8.2](https://github.com/101arrowz/fflate) is MIT licensed;
  see `runtime\LICENSE`. The web builder retains both license notices.
- Emulator licensing grants no rights to game data. Do not upload or
  distribute proprietary assets with the walkthrough.
