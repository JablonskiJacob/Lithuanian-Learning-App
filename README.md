# Labas! · Lithuanian Learning App

A Lithuanian study app made with ChatGPT. Open **index.html** directly in a modern browser. No sign-in, build or server is needed for the packaged course. The repository contains the source and a ready-to-open build.

## A first session

1. Start with **Learn → Get to know the sounds**. Tap letters to hear example words.
2. Preview **First greetings**, then try the quiz. Open **Grammar → Who is here?** and try the worksheet.
3. Under **Practice**, try listening, a conversation, or a profile in **Lithuania up close**. Use the sentence workshop to choose a tense and a pattern.
4. Visit **Notebook** to review corrections, choose a daily goal and export a progress backup.

## What is included

- 20 vocabulary lessons with 124 words and phrases, 12 grammar lessons and 60 worksheet prompts.
- 225 embedded Lithuanian speech clips, normal and slower playback, listening checks, dictation and comprehension.
- A 32-letter alphabet guide, a case explorer, 28 noun tables, three verb tables and a searchable dictionary.
- Six dialogue scenes and six music and sports profiles. Examples are original practice sentences. Voices are synthetic and do not represent the public figures. Optional external profile, music and phonetics links require internet access.
- 216 combinations in the sentence workshop, generated case exercises, a sound check and three beginner checkpoints. The level names are study guides. The app does not certify proficiency. A2 through B2 are future plans.
- Written tasks recognize specific answers and selected word-order variants. Other grammatically valid answers can be marked wrong.

## Progress and privacy

Progress, errors, drafts, personal phrases and scheduling stay in browser storage under labas-v1. There is no account or cross-device sync. Personal phrases can use a browser-provided voice, which may use an online speech service. Built-in recordings work offline.

The first save each day retains a snapshot of the previous saved state. Local file storage depends on browser, profile and path. Export a JSON backup **before** changing browsers, moving the file, clearing storage or switching to a hosted copy. Import it from Notebook on the destination. Import replaces your current progress after confirmation and retains an undo copy. Never commit a learner export.

Review intervals are 1, 3, 7, 14, 30 and 60 days. A miss resets the interval to tomorrow. Repeating a prompt correctly on the same day cannot advance it again. The notebook holds the 200 most recent corrections.

## Development

Use a current Node.js version (tested with Node 25). Run these commands from the project root.

```sh
node build.cjs
npm install --prefix .audio-tools --no-save --ignore-scripts jsdom@29.1.1
node .audio-tools/check.cjs
```

Edit shell.html, the JavaScript modules and CSS, then rebuild index.html. The build uses the initial recording bank in .audio-tools/original.html, the numbered grammar MP3s paired with scenes.js and the additional recording map in audio.txt. The test uses a simulated DOM and synthetic learner data. It checks scheduling, exercises, data validation, clip coverage and MP3 frames. It does not judge pronunciation or visual layout.
