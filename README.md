# Gradient Boosting, Emir's seminar talk

A browser deck. Status: opening and chapters 1 to 5 built, chapters 6 and 7 planned in the story.

| File | Contents |
|---|---|
| [Story_GradientBoosting.md](Story_GradientBoosting.md) | The story, open decisions, fact register |
| [TalkScript_GradientBoosting.md](TalkScript_GradientBoosting.md) | Editable speaker notes, one note per click step |
| `paper/` | The main paper and key references, named `Author_Year_Title.pdf` |
| `data/spambase/` | The e-mails of the spam example (UCI, CC BY 4.0) |
| `presentation/web/` | The deck: `index.html` (audience), `presenter.html` (control tab) |
| `upload/` | Generated files for the lab NAS |

**Present:** double-click `Present.command`, or run `python3 tools/serve.py` in `presentation/web` and open
http://127.0.0.1:8793/presenter.html. Press **Open audience tab**, move it to the projector, press **F**.

**Check and export**, from `presentation/web`:

```bash
node tools/check_deck.mjs      # syntax, files, every step in headless Chromium
node tools/shoot.mjs           # screenshots of every step
node tools/build_notes.mjs     # notes copy for opening the deck without the server
node tools/store_simulation.mjs  # numbers of the sales slides
node tools/spam_models.mjs     # trains the spam filters, writes js/spam-data.js
python tools/library_models.py # the three libraries on the spam mails, writes js/library-data.js (packages: see the file)
node tools/export_upload.mjs   # writes upload/ (needs acorn once: npm install --no-save --no-package-lock --prefix tools acorn@8.14.0)
```

`Upload.command` runs check and export by double-click.
