# The Loop

The Loop is a playable 3D recreation of a roller skating rink in Valparaiso, Indiana, in the late 1980s. Explore the building, choose a skater, bring your own music and take a few laps.

**Start here:** On Windows, download the project, extract it, and open **The Loop Walkthrough.html** in Chrome or Edge. If you want the rink to find your music automatically or you want to play with friends, follow the [local server setup](#3-run-the-local-server) instead.

You **do not** need Unreal Engine, Blender, Visual Studio or a GitHub account to play the browser version. Songs and commercial arcade games are not included.

| I want to... | What I need |
| --- | --- |
| Look around on my own | [Offline walkthrough](#2-try-it-without-installing-anything) and a modern browser |
| Play the latest game in my download | [Local server](#3-run-the-local-server), Python and Node.js |
| Add my own soundtrack | [Music setup](#4-add-your-music) |
| Have friends join on my home network | [One server and a browser per player](#6-play-with-friends-on-your-home-network) |
| Play arcade cabinets | [Optional MAME setup](#7-optional-arcade-games) and authorized game files |
| Fix a problem | [Troubleshooting](#9-troubleshooting) |

## 1. Download and install on Windows

These instructions use Windows 10 or 11. Use a current Chrome or Edge browser with graphics acceleration enabled. A mouse and keyboard are recommended. The repository includes 3D editing projects as well as the game, so allow several GB of free space for the download and extracted files, plus space for your music.

### Option A: Download a ZIP (easiest)

1. Go to **[NeilWilgus/The-Loop on GitHub](https://github.com/NeilWilgus/The-Loop)**.
2. On the **Code** tab, check that the branch says **main**. Click the green **Code** button, then **Download ZIP**. You can also [download the main branch ZIP directly](https://github.com/NeilWilgus/The-Loop/archive/refs/heads/main.zip).
3. Once the download finishes, right-click **The-Loop-main.zip** in File Explorer and choose **Extract All**. Do not launch the game from inside the ZIP.
4. Open the extracted folder. Move the folder that actually contains **Start Loop Server.cmd** into your user folder and rename it **The-Loop**. A good location is `C:\Users\YourName\The-Loop`. To open your user folder, type `%USERPROFILE%` in File Explorer's address bar and press Enter.
5. Check that you see the files below together. If the only thing you see is another `The-Loop-main` folder, open it first.

```text
The-Loop\
    Start Loop Server.cmd
    Stop Loop Server.cmd
    The Loop Walkthrough.html
    The Loop Planner.html
    walkthrough-source\
    images\
    JSON\
    Unreal\
    Music\                  <-- you create this folder
```

This is the **project root**. Other files and folders are normal. The installation is portable: another short, writable path such as `D:\Games\The-Loop` works too. Avoid `Program Files`, read-only folders and cloud-only files. Keep the folder structure intact. The web build reads artwork and skater data from several folders, including `Unreal`, even though the engine itself is not required.

### Option B: Clone with Git (easier updates)

If you already used the ZIP, skip this. Otherwise install [Git for Windows](https://git-scm.com/download/win), open a new **PowerShell** window and run:

```powershell
Set-Location $HOME
git clone --depth 1 https://github.com/NeilWilgus/The-Loop.git
Set-Location .\The-Loop
```

The clone creates the project folder for you. A shallow clone downloads the current files without the full history.

## 2. Try it without installing anything

1. Right-click **The Loop Walkthrough.html** in the project root and choose **Open with → Google Chrome** or **Microsoft Edge**. This is a large file; give it time to load.
2. Choose **Free Roam** (or **Start** in earlier versions) and pick a character.
3. Click inside the scene and use **W A S D** to move. Press **Esc** to release the mouse.
4. To hear music, use **Shuffle files** and select audio files from your PC. You can select several at once. The browser may require you to press **Play**.

This is a single-player snapshot. It cannot scan your music folders automatically, host a shared room or load the server's arcade emulator. It may be older than the source code. **The Loop Planner.html** is a layout editor, not the game. Do not open the HTML templates inside `walkthrough-source` to play.

## 3. Run the local server

This is the recommended way to play. The server runs on your own Windows PC, not on GitHub. Only the host PC needs the tools below.

### One-time prerequisites

1. Install **[Python for Windows](https://www.python.org/downloads/windows/)**, version **3.12 or newer**. If the installer offers **Add python.exe to PATH**, select it. The launcher uses the command `python`.
2. Install the **LTS** version of **[Node.js](https://nodejs.org/en/download)** using the Windows installer and its default options. Node.js builds the current browser version. npm is included.
3. Close old terminal windows. In File Explorer, open the project root, type `powershell` in the address bar and press Enter. Check:

```powershell
python --version
node --version
```

Both commands should print version numbers. No `pip install` or `npm install` is needed for normal play. The optional arcade emulator has its own setup step.

### Start the game

1. Connect the PC to your trusted home Wi-Fi or Ethernet network. The launcher needs a private IPv4 network even if you are playing alone. For a completely disconnected PC, use the offline walkthrough.
2. If you want music on the first visit, [add it now](#4-add-your-music). You can also test the rink without music.
3. Double-click **Start Loop Server.cmd**. If Windows asks about firewall access, allow Python on **Private networks** only, and only if you trust the network.
4. Leave the console window open. On newer builds, Node creates the `web-dist` folder automatically. Wait for a line like:

   ```text
   The Loop is available at http://192.168.1.42:8080/ on 192.168.1.0/24
   ```

5. Copy **only the URL** beginning with `http://` and ending with `:8080/` into your browser. **Use the address printed on your PC**, not the example, `localhost`, or the GitHub page. The address can change after a restart.
6. Choose a mode and character. Seeing the lobby and being able to move means the installation worked. If you see **Arcade disabled**, the rink still works; see [arcade setup](#7-optional-arcade-games).

To launch from PowerShell instead, run this from the project root:

```powershell
python .\walkthrough-source\serve.py
```

**To stop:** press **Ctrl+C** in the server window or double-click **Stop Loop Server.cmd**. Closing the browser tab alone does not stop the server. Next time, just start the server and open the printed URL; you do not have to reinstall anything.

## 4. Add your music

Use audio files you own or have permission to play. Streaming links, subscription downloads protected by DRM and playlist files are not audio files. **MP3 is the simplest choice.** The newer server also recognizes M4A, AAC, OGG, WAV and FLAC; playback depends on your browser's codec support.

### Check which version you have

- **Free Roam / Automatic Mode** on the server's main menu: use the category folders below.
- **Start / Choose Character** without those modes: this is an earlier release. Create `Music` beside **Start Loop Server.cmd** and put MP3s **directly** in that folder, for example `Music\Artist - Song.mp3`. That server does not search subfolders. Newer games and shared-room features may not be available in that download.
- **Address begins with `file:`**: you opened the standalone walkthrough. Use **Shuffle files** or start the server to use automatic library discovery.

### Create the library

In the project root, create a folder called **Music**. This is **not** the Windows Music folder, `Sounds`, or a folder inside `walkthrough-source`. The music library is intentionally excluded from GitHub.

For the newer server, create these subfolders with the spelling and spaces shown. You can do this in File Explorer or paste the following into PowerShell from the project root:

```powershell
'ALL SKATE','JAM SKATE','SLOW SKATE','SPEED SKATE','GAME' | ForEach-Object {
    New-Item -ItemType Directory -Force -Path "Music\$_" | Out-Null
}
```

Copy your files into the matching folders. Example layout:

```text
The-Loop\
    Start Loop Server.cmd
    Music\
        JAM SKATE\
            Artist - Opening Song.mp3
        ALL SKATE\
            Artist - First Song.mp3
            Artist - Second Song.mp3
        SLOW SKATE\
            Artist - Slow Song.mp3
        SPEED SKATE\
            Artist - Fast Song.mp3
        GAME\
            Chubby Checker - Limbo Rock.mp3
            Beasty Boys- girls.mp3
```

**For a quick sound check, put at least one playable song in JAM SKATE and another in ALL SKATE.** The opening song is chosen from JAM SKATE while the rink itself starts in All Skate. After the opener, the regular playlist comes from ALL SKATE. Joining an existing room keeps its current song.

| Folder | What it does |
| --- | --- |
| `JAM SKATE` | Opening selection and jam skating music |
| `ALL SKATE` | Regular skating playlist after the opener |
| `SLOW SKATE` | Couples skating |
| `SPEED SKATE` | Fast laps around the cones |
| `GAME` | Rink games. Use a title containing `Limbo` for Limbo. For Shoot the Duck, use `Beastie Boys - Girls.mp3` or the example spelling above. |

Use real files, not shortcuts or symbolic links. Make sure cloud files are downloaded locally. `Artist - Title.mp3` is a convenient naming convention for ordinary songs. Turn on **View → Show → File name extensions** in Explorer if you are unsure whether a file already ends in `.mp3`.

### Listen and change songs

1. After adding songs, reload the server page. If it still shows an old playlist, stop and restart the server, then reopen the printed address. A restart resets the shared room.
2. Select your character. Click **Play** or **Play rink music** if the browser blocked autoplay. Check the music volume and browser tab mute setting.
3. In Free Roam, press **6** to visit the DJ booth, then **R** to open the mixer. Choose a skating category, play a song now, or queue a request. **Game** randomly chooses between Limbo and Shoot the Duck when both are set up.
4. To try files without changing the server library, choose **Shuffle files**. This is a local selection, not a shared playlist. Reload to return to the server library.

## 5. Your first visit

Choose **Automatic Mode** to watch a skater check in and explore. Choose **Free Roam** to take control. Follow the prompts near Kim's ticket window, skate rental and lockers. If asked for a pass, hand it to Kim and wait for the buzzer and the door to open. At a locker, **E** spends a quarter to put your shoes away and change into skates.

| Control | Action in the current browser game |
| --- | --- |
| W A S D | Move or skate |
| Click the rink, then move the mouse | Look around; Esc releases the pointer |
| E | Use, talk, open, join or play as prompted |
| F | Sit or stand near a seat |
| Space | Jump while skating; game-specific action during contests |
| V | Switch first-person and follow cameras |
| T | Switch Automatic Mode and Free Roam |
| C | Choose a character |
| 1 / 3 / 4 / 6 | Entrance / arcade / rink / DJ booth |
| R at the DJ booth | Open the music controls |
| M | Play or pause music |
| Home | Main menu |
| Esc | Leave an activity or release the mouse |

Room shortcuts can skip parts of check-in or changing. For the full experience, walk through the building the first time. For a rink game, skate toward the center to join. In **Limbo**, hold Space to duck on approach. In **Shoot the Duck**, tap Space once and move the mouse left and right to stay balanced.

## 6. Play with friends on your home network

On versions with a shared rink, **only one person starts the server**. Everyone else opens the same printed URL on a device connected to the same private subnet. They do not need a copy of the repository or the music.

1. Have each person choose a different character. A disconnected player's character stays reserved for about 30 seconds.
2. Joined players share the current song and DJ controls. Volume and personal mute are local. If asked to pair before joining, select **Pair code** on the host's browser and enter its six digits under **Pair music** on the other device.
3. Players can see one another move, but NPC behavior and contest scores are simulated separately. The room resets when the server stops.

**Keep it private.** Other players on the network can access the shared music while connected. Do not put personal recordings in the library, forward port 8080 to the internet, or run the server on public Wi-Fi. A friend at another house should install their own copy rather than trying to open your private IP address.

## 7. Optional arcade games

Skip this section if you only want to skate. On builds that include `walkthrough-source\arcade\setup.cjs`, stop the server, open PowerShell in the project root and run:

```powershell
node .\walkthrough-source\arcade\setup.cjs
```

This requires internet access, Node.js with npm, and Windows `tar`. It installs the local MAME 2003-Plus runtime and ZIP support, **not game ROMs**. Put your authorized, compatible files in the folders described in the [arcade guide](arcade-roms/README.md). For example, extracted Galaga chips go in `arcade-roms\galaga\` on the host PC.

Restart the server to rebuild with the emulator. In Free Roam, face a supported cabinet and press **E**. Wait for the credit, then press **Enter**. Use the arrow keys and Space; **Esc** returns to the rink. A successful launch costs 25 cents from your in-game wallet. Bubble hockey does not require the emulator.

## 8. Get updates or uninstall

- **ZIP install:** Stop the server. Extract the new ZIP into a separate folder. Copy your `Music` folder and private arcade game folders into the new project root. Run the optional arcade setup again if needed. Test before deleting the old copy. Do not copy the old `web-dist` over the new version.
- **Git install:** Stop the server. In PowerShell in the project root, run `git status` and then `git pull --ff-only`. If Git reports conflicting local edits, save your work before proceeding. Restart the server and press **Ctrl+F5** in the browser.
- **Uninstall:** Stop the server and back up personal music and ROMs before removing the project folder. Python, Node.js and Git are separate programs and may be used by other projects.

## 9. Troubleshooting

| Symptom | What to check |
| --- | --- |
| Server window disappears or shows an error | Open PowerShell in the project root and run `python .\walkthrough-source\serve.py` so the error stays visible. |
| `python` is not recognized or opens the Microsoft Store | Install Python, reopen PowerShell and check `python --version`. If `py -3 --version` shows 3.12 or newer, try `py -3 .\walkthrough-source\serve.py`. |
| `node` not found, missing `web-dist`, or build failed | Install Node.js LTS and reopen PowerShell. In newer builds, `node .\walkthrough-source\after-hours.cjs --web` runs just the web build and shows any missing file. |
| Missing `Sounds`, `images`, `JSON` or `Unreal` assets | Extract the complete ZIP, not just the launcher or the source folder. Do not mix files from different releases. |
| “Connect this PC to your private Wi-Fi first” or no subnet mask | Check home Wi-Fi or Ethernet and `ipconfig`. A VPN can select a different network adapter. Try the offline walkthrough if a private network isn't available. |
| Address already in use / port 8080 busy | Check for an existing server window. Stop your previous instance before starting another. |
| Browser can't connect | Keep the server console open. Copy the current `http://` address including `:8080/`. Test on the host first. For a second PC check the private firewall rule and avoid guest Wi-Fi that isolates devices. |
| Blank screen or very slow graphics | Wait for the first load, try Ctrl+F5, enable browser graphics acceleration, update graphics drivers and close other 3D tabs. Check that you opened the walkthrough, not a template. |
| No music or disabled categories | Check the folder level and spelling, version-specific layout, actual file extension, local availability and browser volume. Test a known-good MP3 with **Shuffle files**. |
| Game always starts Limbo or a feature is missing | Check you opened the server URL, not an older offline snapshot. Check for an updated download. A random selection can repeat; use **Shoot the Duck** directly when available. |
| Arcade disabled or missing chips | The emulator and game files are separate. Follow the [arcade guide](arcade-roms/README.md), then restart the server. |

If you're still stuck, send the project owner the Windows and browser versions, the menu you see, the output of `python --version` and `node --version`, and the first error from the server window. Do not send pairing codes, private music or ROM files.

For development notes, build commands and optional Unreal preview details, see [PROJECT_STATUS.md](PROJECT_STATUS.md). You do not need the development tools in that guide for ordinary browser play.
