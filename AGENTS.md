# AGENTS.md

Emir's seminar talk on gradient boosting (fall 2026 international seminar), a browser deck. This folder is its own Git
repository. Slides, notes and documentation are in English.

**Read first**

- [../AGENTS.md](../AGENTS.md): the shared rules for all talks (story, visuals, deck engine, Chinese version, checks).
  Its paths and examples name the YOLO talk; here the script is `TalkScript_GradientBoosting.md`, the talk CSS is
  `css/gb.css` and the port is 8793.
- [Story_GradientBoosting.md](Story_GradientBoosting.md): the story draft, the open decisions and the fact register.

**State**: the opening and chapters 1 to 3 (`line`, `tree`, `forest`) are built on two simple pictures: `L.ice` (temperature
against ice creams, regression) and `L.guests` (ice cream or coffee, classification), both in `js/lib.js`. The talk shows
regression and classification side by side in every chapter (Emir). Chapter 4 (`boost`) is a first version that Emir finds too complicated. Chapters 5 to 7
exist only in the story. Keep new slides simple: one picture, few words, and build in the order of the talk. The engine, control tab, tools and fonts are copied from `../you_only_look_once`; its
finished scenes (`../you_only_look_once/presentation/web/js/scenes-*.js`) are the reference. Read them, do not change them.

**The shop** (`js/shop.js`) is the running example: made-up data, real trees, forests and boosting, computed in the
browser. `Shop.ice...` (days) and `Shop.guest...` (guests) are the simple versions, the rest is the five-column version of chapter 4. Use it for every shop picture; never type a number by hand. After a change run `node tools/shop_simulation.mjs`
and update the fact register and the notes.

**Adding a chapter**: add its key to `chapters` in `presentation/web/js/engine.js` (before `appendix`), call
`Deck.divider(key, sections)`, put the scenes in a new `js/scenes-<n>-<name>.js`, load it in `index.html`, and give every
scene a section in the talk script.

**Git**: do not commit or push unless asked. Never add AI attribution.
