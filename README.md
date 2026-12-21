# Velika’s Grimoire

[Open the cover](https://ispectre23.github.io/grimoire/) · [Go straight to the artbook](https://ispectre23.github.io/grimoire/book/)

The illustrated reader runs from static files. Bookmarks and the paper colour stay in the visitor’s browser. Drawings load by spread. Opening a plate requests the full resolution image. The film loads in the motion chapter.

## Preview a checkout

Use Node.js 24. The local server supports video seeking and serves only the public directory.

```sh
node tools/server.cjs
```

Open [the local cover](http://127.0.0.1:4173/grimoire/). The server uses the same path prefix as GitHub Pages.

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
```

Check the cover, artwork at full size, animation, bookmarks and mobile layouts before pushing. GitHub Pages publishes `/docs` from `main`. Check the deployment by running the same test with the public URL as a second argument.

```sh
node tools/verify.cjs "<path to Chromium>" https://ispectre23.github.io/grimoire/
```

To restore a previous release, revert its publication commit, test locally and push the revert to `main`. Keep links to the cover stable, including when adding an introduction. Readers can always use `/grimoire/book/` to bypass it.
