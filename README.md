# Labas! · Lithuanian Learning App

A Lithuanian study app made with ChatGPT. Open **index.html** directly in a modern browser. No sign-in, build or server is needed for the packaged course. The repository contains the source and a ready-to-open build.

## Optional Cloudflare saves

See [Cloud setup](CLOUD-SETUP.md) for the staged deployment on learn.sensed.fyi. Browser-only mode remains public, and the cloud profile is independent. The direct pairing instructions below apply to browser mode.

## A first session

Press **Start** on Today. The session reviews what is due, teaches a few new words, adds a little grammar and ends with a short conversation. You can leave and continue later the same day on that device. Everything else is under **Explore**. Notebook holds corrections, backups and the daily session size.

## What is included

- 67 vocabulary lessons with 502 words and phrases, each with an example sentence, 12 grammar lessons and 60 worksheet prompts.
- 257 embedded Lithuanian speech clips for the first 21 lessons. Later lessons use a Lithuanian browser voice when there is one and skip listening when there is not. Clips have normal and slower playback, listening checks, dictation and comprehension.
- A 32-letter alphabet guide, a case explorer, 28 noun tables, 29 verb tables and a searchable dictionary.
- 16 dialogue scenes and six music and sports profiles. Examples are original practice sentences. Voices are synthetic and do not represent the public figures. Optional external profile, music and phonetics links require internet access.
- 216 combinations in the sentence workshop, generated case exercises, a sound check and three beginner checkpoints. The level names are study guides. The app does not certify proficiency. A2 through B2 are future plans.
- The sentence workshop accepts any order of the right words. Other written tasks recognize specific answers and selected variants, so some grammatically valid answers can be marked wrong. Dictation allows one retry when only the Lithuanian marks are wrong.

## Progress and privacy

By default, progress, errors, drafts, personal phrases and scheduling stay in browser storage under labas-v1. There is no account. Device-to-device sync is optional. Personal phrases can use a browser-provided voice, which may use an online speech service. Built-in recordings work offline.

The first save each day retains a snapshot of the previous saved state. Local file storage depends on browser, profile and path. Export a JSON backup **before** changing browsers, moving the file, clearing storage or switching to a hosted copy. Import it from Notebook on the destination. Import replaces your current progress after confirmation and retains an undo copy. Never commit a learner export.

A new word is met, heard, picked, used in a sentence and typed. Reviews start with choosing, move to building a sentence, and ask for typing once a word has been right on three separate days. A miss starts the word over.

New lessons live in course.js, where packList sets the study order. lane.js runs the daily session. NATIVE-CHECK.md lists the Lithuanian that still needs a native speaker. Saved progress uses each lesson’s index in the lessons array, so add new lessons at the end and never move or remove one.

Review intervals are 1, 3, 7, 14, 30 and 60 days. A miss resets the interval to tomorrow. Repeating a prompt correctly on the same day cannot advance it again. The notebook holds the 200 most recent corrections.

## Development

Use a current Node.js version (tested with Node 25). Run these commands from the project root.

```sh
node build.cjs
npm install --prefix .audio-tools --no-save --ignore-scripts jsdom@29.1.1
node .audio-tools/check.cjs
```

Edit shell.html, the JavaScript modules and CSS, then rebuild index.html. The build uses the initial recording bank in .audio-tools/original.html, the numbered grammar MP3s paired with scenes.js and the additional recording map in audio.txt. The test uses a simulated DOM and synthetic learner data. It checks scheduling, exercises, data validation, clip coverage and MP3 frames. It does not judge pronunciation or visual layout.
## Phone installation and sync

Use [the web edition](https://jablonskijacob.github.io/Lithuanian-Learning-App/) once Pages is enabled. Under repository Settings → Pages, select **Deploy from a branch**, then **main** and **/ (root)**. Keep HTTPS enabled.

On iOS, open in Safari and use Share → Add to Home Screen. On Android, use Install app or Add to Home screen in Chrome. Open the installed app online once before going offline. The install panel in Notebook shows when the offline copy is ready. Updates appear after a refresh. Offline mode requires browser cache storage and may be lost if the device clears it.

1. If switching from a downloaded copy, export from Notebook on that copy. Import the file in the web edition on your computer before pairing. You can instead pair directly from the updated downloaded copy to the web app.
2. In the computer app, choose **Pair devices → Create pairing code**. Use only one tab on each device.
3. On the phone, open **Pair devices → Enter a code instead** and enter the private code. If using the regular phone browser, scanning the computer QR with the phone camera opens the link directly. Confirm **Link this device**. Install first if you plan to use the home-screen app, since it may have separate storage.
4. Leave both apps open online until they report a successful exchange. Each browser keeps its own copy and reconnects when both are open together. The apps can study offline and merge later. A pair supports one computer and one phone. There is no always-on cloud sync.
5. Keep the code private. Do not post screenshots of the pairing QR. Unlink and generate a new code if it is exposed. Unlinking forgets the connection on this device only. Restore from the pre-sync copy in Notebook if necessary. Restoring any backup disconnects that browser. Re-pair with a fresh code.

Paired browsers use PeerJS Cloud for signaling and WebRTC with STUN and, where needed, TURN for transport. Connection providers can see network metadata. Progress is encrypted with Web Crypto AES-GCM before transfer. The shared secret goes in a URL fragment on QR links and is stored separately in each browser, outside normal progress exports. Only pair with a trusted device. No live progress or pairing keys are written to this repository. A restrictive network can block WebRTC. Use manual backups in that case.

The merge combines completed items and best scores. XP earned after this update uses separate per-device counters. Older XP is treated as shared history, taking the higher total for each day. Edits such as a changed goal or a removed custom phrase use timestamps, so enable automatic date and time. Active question screens, the Quick Five resume point and backup snapshots stay local.

## Mobile build and checks

The build generates index.html and sw.js together. Commit both, the manifest and the icons. The service worker caches only the app and its installation assets in this project path. The test suite includes a two-instance pairing test using synthetic data and a loopback signaling server.

```sh
npm install --prefix .audio-tools --no-save --ignore-scripts jsdom@29.1.1 peer@1.0.2 @roamhq/wrtc@0.10.0
node build.cjs
node .audio-tools/check.cjs
node .audio-tools/pair-test.cjs
```

Bundled browser libraries are PeerJS 1.5.5 (MIT, see vendor/peerjs-LICENSE.txt) and QR Code Generator 2.0.4 by Kazuhiko Arase (MIT, see vendor/qrcode.js). QR codes are generated locally.


## Listening room

Open Learn → Learn with music or use the [music shortcut](https://jablonskijacob.github.io/Lithuanian-Learning-App/#music). Choose a recording, listen for the target form, tap words in Decode and try both story endings. The external YouTube player is loaded on request and needs a network connection. A direct link is provided for devices that cannot play the embed. The stories, worksheets and spoken examples are available offline after caching. Story scenes are fictional. The app does not bundle music recordings.

Optional microphone practice records up to 12 seconds in memory for self-comparison. It has no automatic pronunciation score. Recordings are never included in backups or paired device sync. Leaving the screen discards the take.

Edit tracks.js, music.js and music.css and rebuild with node build.cjs. music-audio.txt contains the additional Lithuanian speech bank. Run node .audio-tools/music-test.cjs to exercise the full lesson flow and a simulated microphone.
