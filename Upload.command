#!/bin/bash
# Double-click in Finder: rewrites upload/ for the lab NAS: the English and the Chinese deck (-cn), each as one
# self-contained HTML, PPTX and PDF, plus README.md. Only one of them: run with --lang=en or --lang=cn.
cd "$(dirname "$0")/presentation/web" || exit 1
# Node: from the PATH, Homebrew, or the Codex runtime (which also brings Playwright, pptxgenjs and pdf-lib)
CODEX_NODE="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
if [ -x "$CODEX_NODE" ]; then NODE="$CODEX_NODE"
elif command -v node >/dev/null 2>&1; then NODE=$(command -v node)
elif [ -x /opt/homebrew/bin/node ]; then NODE=/opt/homebrew/bin/node
else echo "Node not found."; read -n 1 -p "Press a key to close."; exit 1; fi
echo "Checking the deck ..."
"$NODE" tools/check_deck.mjs || { echo; echo "Deck check failed, upload not written."; read -n 1 -p "Press a key to close."; exit 1; }
echo
echo "Writing upload/ (English and Chinese) ..."
if "$NODE" tools/export_upload.mjs "$@"; then
  echo; echo "Done."; open ../../upload
else
  echo; echo "Export failed, see above."
fi
read -n 1 -p "Press a key to close."
