# Gradient Boosting, Emir's seminar talk

A browser deck. Status: being rebuilt after the new outline in the story, blocks 1 and 2 are done.

| File | Contents |
|---|---|
| [Story_GradientBoosting.md](Story_GradientBoosting.md) | The story, open decisions, fact register |
| [TalkScript_GradientBoosting.md](TalkScript_GradientBoosting.md) | Editable speaker notes, one note per click step |
| [ArchivedSlides_GradientBoosting.md](ArchivedSlides_GradientBoosting.md) | Slides that are no longer in the talk, with their notes. To look at them: http://127.0.0.1:8793/archive.html |
| `paper/` | The main paper and key references, named `Author_Year_Title.pdf` |
| `data/spambase/` | The e-mails of the spam example (UCI, CC BY 4.0) |
| `presentation/web/js/lang-cn.js` | The Chinese version of the slide text and the version with both languages |
| `presentation/web/` | The deck: `index.html` (audience), `presenter.html` (control tab), `archive/` and `archive.html` (archived slides) |
| `upload/` | Generated files for the lab NAS |

**Present:** double-click `Present.command`, or run `python3 tools/serve.py` in `presentation/web` and open
http://127.0.0.1:8793/presenter.html. Press **Open audience tab**, move it to the projector, press **F**.

**Check and export**, from `presentation/web`:

```bash
node tools/check_deck.mjs      # syntax, files, every step in headless Chromium
node tools/shoot.mjs           # screenshots of every step
node tools/build_notes.mjs     # slide and click numbers in the talk script, notes copy for opening the deck without the server
node tools/cn_missing.mjs      # slide text without a Chinese translation
python3 tools/chinese_font.py ZCOOLKuaiLe-Regular.ttf  # font of the Chinese version, again after new Chinese characters (see the file)
node tools/store_simulation.mjs  # numbers of the sales slides
node tools/spam_models.mjs     # trains the spam filters, writes archive/spam-data.js
python tools/library_trees.py  # first tree of the three libraries, writes js/library-data.js (packages: see the file)
python tools/shap_values.py    # XGBoost on the daily sales and its SHAP values, writes js/shap-data.js (packages: see the file)
python tools/m5_example.py m5   # LightGBM on one Walmart article, writes js/m5-data.js (data and packages: see the file)
python3 tools/mnist_digit.py … # one MNIST digit, writes js/digit-data.js (see the file)
python3 tools/even_digits.py  # digits of Zilla Slab in one height, for three slides (needs fonttools and brotli)
node tools/export_upload.mjs   # writes upload/ (needs acorn once: npm install --no-save --no-package-lock --prefix tools acorn@8.14.0)
```

**Languages:** English, Chinese (`index.html?lang=cn`) and both together (`?lang=bi`), or the language button in the control tab. The speaker notes stay English.

`Upload.command` runs check and export by double-click and writes the deck with both languages (`-en-cn`). The PPTX has the speaker notes of every slide, `(Click 1)` and its text, `(Click 2)`
and its text; the HTML and the PDF have no notes.
