# Running Velika’s Grimoire locally

The repository includes a complete copy of the artbook in [`docs/`](../docs/). You can read it and run the browser tests without the original artwork project.

## Open the book

Use Node.js 24 or 26. Run this command from the repository root.

```sh
node tools/server.cjs
```

Open [the local cover](http://127.0.0.1:4173/grimoire/) or [go straight to the book](http://127.0.0.1:4173/grimoire/book/). Stop the server with Ctrl+C. If port 4173 is busy, run `node tools/server.cjs 4174` and use the address it prints.

The server only serves files in `docs/`. It supports video seeking and uses the same path prefix as GitHub Pages. Opening the HTML file directly skips that setup and can prevent the introduction from loading.

## Where to make changes

- [`src/`](../src/) contains the cover, dialogue, music, language choices and page controls. The audio sets the pace of the introduction. Each recording has its own timing for the subtitles and Velika’s mouth movements.
- [`tools/build.cjs`](../tools/build.cjs) combines those files with two editions of the book. Small images load as you turn the pages. Opening a drawing loads the full image. The film loads when you reach **In Motion**.
- [`tools/localize.cjs`](../tools/localize.cjs) applies the translations in [`src/language.js`](../src/language.js) to the reader. A missing title stops the build.

The local server shows the copy in `docs/`. To see a change in `src/`, rebuild the site first.

## Rebuild the site

This step requires the separate artbook project. The builder reads both approved HTML exports from `out/Share/`, their matching records in `production/Artbook/`, and `out/Nexus/Book Close - Scoutflies.svg`.

If the media files have changed, move the previous `docs/` folder outside the checkout before rebuilding. The builder stops if it finds files that no longer belong to the book.

```sh
node tools/build.cjs "<path to the artbook project>"
```

If the exports disagree, regenerate both from the same artwork. If the cover has changed, check the animation in a browser before updating its SHA-256 fingerprint in the builder. The fingerprint identifies the exact file you reviewed.

## Test in a browser

The tests use `playwright-core` 1.62.1 and a Chromium browser with H.264 playback. The background music test also uses `puppeteer-core` 25.19.0. If those packages are missing, install them locally from the repository root.

```sh
npm install --no-save --package-lock=false playwright-core@1.62.1 puppeteer-core@25.19.0
```

Each test starts its own server. Replace the browser path with the path to the executable. Screenshots go in the ignored `qa/` folder.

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

The background test switches between two tabs and measures the music while the book is hidden. Use a full browser such as Chrome or Edge.

```sh
node tools/background.cjs "<path to browser>"
```

The continuity test checks the ears, hair and shoulders 24 times a second and measures the audio over one loop. Watch the introduction at normal size as well. Look for gaps where her hair meets the cloak and where the cloak moves above the book.

## Publish and verify

Check the cover, drawings at full size, animation, bookmarks and mobile layout. Review the files in `docs/` before pushing. GitHub Pages publishes that folder from `main`.

Once the deployment finishes, run the browser check against the published address. Include the trailing slash.

```sh
node tools/verify.cjs "<path to Chromium>" "<published site URL with trailing slash>"
```

To restore a previous release, revert its publication commit, test locally and push the revert to `main`.
