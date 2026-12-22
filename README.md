# Velika’s Grimoire

The cover and every reader page must keep the robots directive that excludes them from search results. Keep public links out of the repository description and this file. Anyone with the address can access the public site.

The illustrated reader runs from static files. Bookmarks and the paper colour stay in the visitor’s browser. Drawings load by spread. Opening a plate requests the full resolution image. The film loads in the motion chapter.

## Preview a checkout

Use Node.js 24. The local server supports video seeking and serves only the public directory.

```sh
node tools/server.cjs
```

Open [the local cover](http://127.0.0.1:4173/grimoire/). The server uses the same path prefix as GitHub Pages.

## Play the introduction

Choose English, Spanish or Japanese for the book. This sets the language of the menus and the pages in the introduction. Voice and subtitles both start on **Auto**, which follows the book language.

Use the two menus below the languages to choose a different voice or subtitle language, or to turn subtitles off. You can also change subtitles during the introduction. Choose **Same as book** on the cover to restore automatic selection for either setting. The browser remembers each choice independently.

A scoutfly leads the way from her book to her face. All three 15.9 second soundtracks have their own lip movements and subtitle timing. Only the chosen soundtrack loads. The initial volume is 30%. Escape skips the film. Reduced motion opens the reader directly.

The Japanese lettering uses a local subset of Noto Serif JP. Its SIL Open Font License is included in `OFL.txt`. Extend the subset if new dialogue needs additional characters.

The crest returns to the cover for a replay. Returning visitors can skip the introduction from the cover. Switching editions in the reader keeps the current page. Only settings on **Auto** follow the new edition when you replay the introduction. The index also accepts original English titles. Keep the titles in `src/language.js` in sync with the illustrated plates.

The score starts on the cover when the browser allows it. If the note shows a play symbol, select it, choose a language or tap the empty background to listen while Velika reads. The note also mutes music without muting narration. The score softens as Velika speaks and continues into the book.

Drag from the corners, the bookmark, the index button or the page links. A click still opens the selected item.

The download arrow next to the bookmark saves the full WebP displayed in the viewer. Select one frame on a pose sheet to save it as a transparent PNG. The zoom level and paper colour do not affect either file.

In the reader the music note opens the ambience controls. Direct visits to the reader require an interaction to start music. Background playback is optional. When enabled, the music continues as you switch tabs while the introduction waits for you to resume. The music level, scoutflies and dust can be adjusted independently. Reduced motion keeps the system cursor and disables the lighting effects around the pointer.

Move the pointer near a free edge to lift the paper. Drag horizontally across a drawing or its margins to turn a page. A short pull springs back, a committed drag advances, and a flick can finish a short turn. The same gesture in reverse goes back. A tap opens the drawing. Vertical scrolling, pinch zoom and the video player retain their normal gestures.

The audio clock drives the gestures, camera and dialogue. Keep `src/threshold.mp3`, `src/threshold-es.mp3` and `src/threshold-ja.mp3` aligned with the cues in `src/cover.js` and `src/scene.js`. The offer pose is `src/offering.webp`. The reader loads behind the last leaf and remains usable on its own.

## Rebuild the public edition

Edit the cover in `src/`. The publisher builds the reader from the two matching, approved portable exports and the approved animated cover. The source project stays outside this repository. A checkout already includes the compiled site.

```sh
node tools/build.cjs "<path to the artbook project>"
```

The builder checks the export fingerprints, compares the catalogues and verifies the cover. If the set of media changes, move the old `docs/` outside the checkout before rebuilding. Review the resulting file list and keep only public assets. Keep the two font licences embedded in the reader.

## Check and publish

The test script uses Playwright Core (tested with 1.62.1) and a Chromium executable with H.264 playback. Run it from the repository root with `playwright-core` available to Node. Screenshots stay in the ignored `qa/` folder.

```sh
node tools/verify.cjs "<path to Chromium>"
node tools/opening.cjs "<path to Chromium>"
node tools/cover-music.cjs "<path to Chromium>"
node tools/pages.cjs "<path to Chromium>"
node tools/gestures.cjs "<path to Chromium>"
node tools/downloads.cjs "<path to Chromium>"
node tools/editions.cjs "<path to Chromium>"
node tools/continuity.cjs "<path to Chromium>"
```

The background playback test needs two tabs in a full Chromium browser. It uses `puppeteer-core` (tested with 25.19.0) to sample the audio output with the reader hidden. Pass a browser executable that supports tabs, such as Edge or Chrome.

```sh
node tools/background.cjs "<path to browser>"
```

The continuity check samples the speaking poses at 24 frames per second, including both ear tips and the path over the shoulders. Keep the hair and cloth continuous until the movement reaches the fixed book. Inspect the render at normal size as well. The same test measures the peak and sample changes across one cycle of the score.

Check the cover, artwork at full size, animation, bookmarks and mobile layouts before pushing. GitHub Pages publishes `/docs` from `main`. Check the deployment by running the same test with the public URL as a second argument.

```sh
node tools/verify.cjs "<path to Chromium>" "<published site URL with trailing slash>"
```

To restore a previous release, revert its publication commit, test locally and push the revert to `main`. Keep links to the cover stable, including when revising the introduction. Readers can always use `/grimoire/book/` to bypass it.
