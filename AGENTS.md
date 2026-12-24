# AGENTS.md

Emir's seminar talk on gradient boosting (fall 2026 international seminar), a browser deck. This folder is its own Git
repository. Slides, notes and documentation are in English.

**Read first**

- [../AGENTS.md](../AGENTS.md): the shared rules for all talks (story, visuals, deck engine, Chinese version, checks).
  Its paths and examples name the YOLO talk; here the script is `TalkScript_GradientBoosting.md`, the talk CSS is
  `css/gb.css` and the port is 8793.
- [Story_GradientBoosting.md](Story_GradientBoosting.md): the story draft, the open decisions and the fact register.

**State**: starter only. The engine, control tab, tools and fonts are copied from `../you_only_look_once`; the deck has a
title, a hidden agenda and a sources slide. The finished YOLO deck is the reference for how scenes are written
(`../you_only_look_once/presentation/web/js/scenes-*.js`). Read it, do not change it from here.

**Adding a chapter**: add its key to `chapters` in `presentation/web/js/engine.js` (before `appendix`), call
`Deck.divider(key, sections)`, put the scenes in a new `js/scenes-<n>-<name>.js`, load it in `index.html`, and give every
scene a section in the talk script.

**Git**: do not commit or push unless asked. Never add AI attribution.
