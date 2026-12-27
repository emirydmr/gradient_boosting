# AGENTS.md

Emir's seminar talk on gradient boosting (fall 2026 international seminar), a browser deck. This folder is its own Git
repository. Slides, notes and documentation are in English.

**Read first**

- [../AGENTS.md](../AGENTS.md): the shared rules for all talks (story, visuals, deck engine, Chinese version, checks).
  Its paths and examples name the YOLO talk; here the script is `TalkScript_GradientBoosting.md`, the talk CSS is
  `css/gb.css` and the port is 8793.
- [Story_GradientBoosting.md](Story_GradientBoosting.md): the story draft, the open decisions and the fact register.

**State**: the talk is being rebuilt after the new outline at the top of the story: use and spread first, theory later. Blocks 1 to 5
and 7 are built (`use`, `image`, `table`, `boost`, `cost`, `library`, `explain`), the talk ends with `explain-required`. The first version is complete (`line`, `tree`, `forest`, `boost`, `library`, `explain`, `results`); its slides are
reused or archived, never deleted. In the first version two examples carry the talk: sales of a
made-up store (regression, chart `L.sales`, drawn trees `L.tree` in `js/lib.js`) and a spam filter on real mails (classification). Emir
does not want the earlier ice cream and coffee example back.

**No own benchmarks (Emir)**: our small models explain how a method works, they are never scored or compared. They are not tuned and the
problems are too simple. Every comparison comes from a research paper, with its source on the slide.

**Style (Emir)**: the YOLO talk is the model for story and tone, `../you_only_look_once/Story_YOLO.md` and
`TalkScript_YOLO.md`. This overrides "a hook" and "every chapter ends with a problem" in the shared rules:

- Say at the start what the talk is about. No riddles, no withheld answers.
- No pairs of a short question and a short answer, no slogans, neither on slides nor in the notes. Emir reads that as AI
  gibberish. Full, casual sentences and the real terms (OLS, split, leaf, overfitting, learning rate).
- Speaker notes: Emir dictated all of them on 27 December 2026, they are the reference for the tone. Casual full sentences with the real
  terms (feature, target value, regression, split, residual, gain). Every note continues the argument of the slide before. Emir's own dry
  remarks stay (annoying support bots, the ice cream shop, Christmas matters less in China); do not invent new ones. "Our" and "we";
  `title` and `use-idea` are written by Emir, leave them as they are. Do not take over a wrong number from a dictation: check it, then tell Emir.
- No chapter slides. The name of the method stands on its slides (`L.name`).
- Every regression that concludes something shows its values: b₀, b₁, ... with standard errors, and the residual standard error.
- Keep slides simple: one picture, few words. Build in the order of the talk.
- Font: Zilla Slab instead of the shared Frank Ruhl Libre (Emir, 26 December 2026). Its digits have different heights on purpose. Only
  `image-convolution`, `image-table`, `image-shuffle`, `explain-regression` and the trees and the gain of block 3 (class `even`) use
  even digits, set at the end of `css/gb.css`.

The engine, control tab, tools and fonts are copied from `../you_only_look_once`; its finished scenes
(`../you_only_look_once/presentation/web/js/scenes-*.js`) are the reference. Read them, do not change them.

**Chinese version (Emir, 27 December 2026)**: `?lang=cn`, all in `js/lang-cn.js`; how it works is explained at its top. Key terms and names
stay English and get the Chinese next to them or below them (`Gradient Boosting Decision Trees 梯度提升决策树`), ordinary words are translated, the
SUPERMARKET sign stays English. Digits and English words keep Zilla Slab, Chinese is ZCOOL KuaiLe (Emir's choice was 2 or 3 of seven, 3 is
hard to read when small), drawn slightly thinner than the original and never made bold by the browser (`THIN` in `tools/chinese_font.py`),
so that 集 or 重 stay readable. After a new English text on a slide add the Chinese, run `tools/cn_missing.mjs` and `tools/chinese_font.py`.
Units of Walmart are 销量, sales in dollars are 销售额. In the version with both languages (`?lang=bi`, `Kit.bi` in the same file; the one that
is uploaded) the Chinese stands smaller next to the English, in tight places below it, scaled and moved so that nothing overlaps. A new text
has to be looked at in all three versions.

**Talk script**: every note has a comment with slide and click (`slide 6, click 2`, or `hidden, click 1`). `tools/build_notes.mjs`,
`tools/check_deck.mjs` and hide/show in the control tab write them, never by hand. A click starts at `▶`, a new paragraph is only a paragraph.

**Data**: never type a number by hand.

- Sales: `js/store.js` (`Store`), made-up data, real models, computed in the browser. Numbers for the notes:
  `node tools/store_simulation.mjs`.
- Spam: `data/spambase/` (UCI, CC BY 4.0). `node tools/spam_models.mjs` trains the models and writes `archive/spam-data.js` (`Spam`, archived slides only);
  do not edit that file. `tools/library_trees.py` writes the first tree of XGBoost, LightGBM and CatBoost on the daily
  sales (`js/library-data.js`). Run it again when `Store.days` changes.
- SHAP: `tools/shap_values.py` trains XGBoost on the daily sales and writes its trees and SHAP values (`js/shap-data.js`). Run it again
  when `Store.days` changes.
- Walmart (M5): `tools/m5_example.py` trains LightGBM for the worked example and writes `js/m5-data.js`. The raw files stay out of the
  repository, it is public.
- MNIST digit on the image slides: `tools/mnist_digit.py` writes `js/digit-data.js`.
- After a change run the tool, then update the fact register and the notes.

**Archived slides (Emir, 27 December 2026)**: a slide that leaves the talk does not stay hidden in the deck. Move its scene to
`presentation/web/archive/` and its notes to `ArchivedSlides_GradientBoosting.md`; `archive.html` shows these slides. This overrides "hide
instead of deleting" in the shared rules. **hide** in the control tab is only for trying something out.

**Adding a chapter**: add its key to `chapters` in `presentation/web/js/engine.js` (before `appendix`), call
`Deck.sections(key, sections)`, put the scenes in a new `js/scenes-<n>-<name>.js`, load it in `index.html`, and give every
scene a section in the talk script.

**Git**: do not commit or push unless asked. Never add AI attribution.
