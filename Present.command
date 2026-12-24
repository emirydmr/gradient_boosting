#!/bin/bash
# Double-click in Finder: starts the local deck server and opens the control tab in the browser.
# With the server, "Edit note" and hide/show save to TalkScript_GradientBoosting.md. Close this window to stop the server.
cd "$(dirname "$0")/presentation/web" || exit 1
PORT=8793
# Stop a deck server that is still running (it may be an older version), then start the current one.
OLD=$(lsof -t -nP -iTCP:$PORT -sTCP:LISTEN 2>/dev/null)
if [ -n "$OLD" ]; then kill $OLD 2>/dev/null; sleep 1; fi
python3 tools/serve.py &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
open "http://127.0.0.1:$PORT/presenter.html"
echo "Deck server: http://127.0.0.1:$PORT/presenter.html"
echo "Close this window to stop the server."
wait
