# Working on Velika’s Grimoire

## Public files and links

- Keep the live site URL out of the repository description, README and other public documentation. Use local preview addresses in examples.
- Preserve `noindex, nofollow, noimageindex` on both HTML pages. The site is public. Keep private artwork, review notes, portable exports, machine paths and working files outside this repository.
- Keep the existing cover and direct reader routes stable. Both must work after a reload.

## Editing and publishing

- Follow [the development guide](guide/Development.md). Edit the source and build scripts, then regenerate `docs/` when the site changes. Leave generated files alone for documentation changes.
- Keep the README short, in English and written for someone opening the book for the first time. Put reading tips in [the reader guide](guide/Reading.md) and build instructions in the development guide. Check labels against the English interface.
- Keep the English titles in `src/language.js` in sync with the artwork. Check Spanish and Japanese as well as a mix of book, voice and subtitle languages. Preserve the reader’s choices on the way back to the cover.
- The three recordings are `src/threshold.mp3`, `src/threshold-es.mp3` and `src/threshold-ja.mp3`. Check the cues in `src/cover.js` and `src/scene.js` when a recording changes. The pose where Velika offers the book is `src/offering.webp`.
- Check new Japanese characters against the Noto Serif JP subset. Keep its [licence](src/OFL.txt) and the two font licences embedded in the reader.
- Keep the export and cover checks in the builder. Review the files going into the public commit. For site releases, test locally and check the deployed reader after publication.
