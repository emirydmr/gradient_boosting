# Gradient Boosting, Emir's seminar talk

A browser deck. Status: story draft; opening and chapters 1 to 3 built, chapter 4 in a first version.

| File | Contents |
|---|---|
| [Story_GradientBoosting.md](Story_GradientBoosting.md) | Story draft, open decisions, fact register |
| [TalkScript_GradientBoosting.md](TalkScript_GradientBoosting.md) | Editable speaker notes, one note per click step |
| `paper/` | The main paper and key references, named `Author_Year_Title.pdf` |
| `presentation/web/` | The deck: `index.html` (audience), `presenter.html` (control tab) |
| `upload/` | Generated files for the lab NAS |

**Present:** double-click `Present.command`, or run `python3 tools/serve.py` in `presentation/web` and open
http://127.0.0.1:8793/presenter.html. Press **Open audience tab**, move it to the projector, press **F**.

**Check and export**, from `presentation/web`:

```bash
node tools/check_deck.mjs      # syntax, files, every step in headless Chromium
node tools/shoot.mjs           # screenshots of every step
node tools/build_notes.mjs     # notes copy for opening the deck without the server
node tools/export_upload.mjs   # writes upload/ (needs acorn once: npm install --no-save --no-package-lock --prefix tools acorn@8.14.0)
```

`Upload.command` runs check and export by double-click.
