#!/usr/bin/env python3
"""Local server for the deck without browser caching, so a reload always loads the current files.
Usage (from gradient_boosting/presentation/web): python3 tools/serve.py   then open http://127.0.0.1:8793/presenter.html"""
import functools, http.server, io, json, os, re, tempfile
from pathlib import Path
from stat import S_IMODE
from threading import Lock
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTES = Path(ROOT).parent.parent / 'TalkScript_GradientBoosting.md'
NOTES_LOCK = Lock()
HEADING = re.compile(r'^#{1,3}[ \t]+[^\r\n]+\r?$', re.M)
SCENE = re.compile(r'^<!-- scene: ([\w-]+)( hidden)? -->[ \t]*\r?$', re.M)
NUMBER = r'<!-- (?:slide \d+|hidden), click \d+ -->'
STEP = re.compile(r'^[ \t]*▶[ \t]*(?:' + NUMBER + ')?', re.M)
NUMBERED = re.compile(r'^(?:' + NUMBER + r'[ \t]*\r?\n)?<!-- scene: [\w-]+( hidden)? -->|^[ \t]*▶[ \t]*(?:' + NUMBER + r')?\s*', re.M)


def replace_note(markdown, scene, step, previous, text):
    headings = list(HEADING.finditer(markdown))
    sections = [(h.end(), n.start()) for h, n in zip(headings, headings[1:])]
    if headings:
        sections.append((headings[-1].end(), len(markdown)))
    notes = []
    for start, end in sections:
        marker = SCENE.search(markdown, start, end)
        if marker and marker[1] == scene:
            notes.append((marker.end(), end))
    if len(notes) != 1:
        raise ValueError('The scene does not have a unique note section.')
    start, end = notes[0]
    markers = list(STEP.finditer(markdown, start, end))
    starts = [start] + [m.end() for m in markers]
    ends = [m.start() for m in markers] + [end]
    if not 0 <= step < len(starts):
        raise ValueError('The click step does not exist in the talk script.')
    start, end = starts[step], ends[step]
    raw = markdown[start:end]
    current = raw.strip()
    if not current:
        raise ValueError('Fix the empty note in TalkScript_GradientBoosting.md first.')
    if current.replace('\r\n', '\n') != previous:
        raise RuntimeError('This note changed elsewhere. Cancel and reopen the editor to load the latest version.')
    start += len(raw) - len(raw.lstrip())
    end -= len(raw) - len(raw.rstrip())
    if '\r\n' in raw:
        text = text.replace('\n', '\r\n')
    return markdown[:start] + text + markdown[end:]


def set_hidden(markdown, scene, hidden):
    markers = [m for m in SCENE.finditer(markdown) if m[1] == scene]
    if len(markers) != 1:
        raise ValueError('The scene does not have a unique marker in the talk script.')
    m = markers[0]
    line = '<!-- scene: ' + scene + (' hidden' if hidden else '') + ' -->'
    return markdown[:m.start()] + line + markdown[m.end():]


def number(markdown):
    """Slide number and click as a comment at every note, like numbered() in tools/build_notes.mjs."""
    page, click, name = 0, 0, ''

    def comment(m):
        nonlocal page, click, name
        if '<!-- scene: ' not in m[0]:
            click += 1
            return f'▶ <!-- {name}, click {click} -->\n'
        page, click = page + (not m[1]), 1
        name = 'hidden' if m[1] else f'slide {page}'
        return f'<!-- {name}, click 1 -->\n' + m[0][m[0].index('<!-- scene: '):]
    return NUMBERED.sub(comment, markdown)


def write_notes(markdown):
    mode = S_IMODE(NOTES.stat().st_mode)
    with tempfile.NamedTemporaryFile(dir=NOTES.parent, delete=False) as draft:
        temp = Path(draft.name)
        try:
            os.fchmod(draft.fileno(), mode)
            draft.write(markdown.encode('utf-8'))
            draft.close()
            temp.replace(NOTES)
        finally:
            temp.unlink(missing_ok=True)

class NoCache(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = urlsplit(self.path).path
        if path not in ('/js/notes-source.js', '/api/notes'):
            return super().send_head()
        try:
            markdown = NOTES.read_text(encoding='utf-8')
        except OSError:
            self.send_error(404, 'TalkScript_GradientBoosting.md unavailable')
            return None
        if path == '/api/notes':
            body, content_type = markdown.encode('utf-8'), 'text/plain'
        else:
            body = ('window.TalkNotesMarkdown = ' + json.dumps(markdown) + ';\n').encode('utf-8')
            content_type = 'text/javascript'
        self.send_response(200)
        self.send_header('Content-Type', content_type + '; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        return io.BytesIO(body)

    def do_POST(self):
        route = urlsplit(self.path).path
        if route not in ('/api/notes', '/api/hidden'):
            self.send_error(404)
            return
        port = self.server.server_port
        host = self.headers.get('Host')
        if host not in (f'127.0.0.1:{port}', f'localhost:{port}') or self.headers.get('Origin') != f'http://{host}':
            self.send_error(403)
            return
        if self.headers.get_content_type() != 'application/json':
            self.send_error(415)
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 128_000:
                raise ValueError('The note request is empty or too large.')
            payload = json.loads(self.rfile.read(size))
            if route == '/api/hidden':
                scene, hidden = payload['scene'], payload['hidden']
                if not isinstance(scene, str) or not isinstance(hidden, bool):
                    raise ValueError('Invalid request.')
                with NOTES_LOCK:
                    markdown = NOTES.read_bytes().decode('utf-8')
                    updated = number(set_hidden(markdown, scene, hidden))
                    if updated != markdown:
                        write_notes(updated)
                self.note_response(200, ('Hidden: ' if hidden else 'Shown: ') + scene)
                return
            scene, step, previous, text = (payload[key] for key in ('scene', 'step', 'previous', 'text'))
            if not all(isinstance(value, str) for value in (scene, previous, text)) or type(step) is not int:
                raise ValueError('Invalid note request.')
            text = text.replace('\r\n', '\n').replace('\r', '\n').strip()
            if not text or HEADING.search(text) or SCENE.search(text) or STEP.search(text):
                raise ValueError('Enter a nonempty note without slide headings, scene markers or click markers.')
            text.encode('utf-8')
            with NOTES_LOCK:
                markdown = NOTES.read_bytes().decode('utf-8')
                updated = replace_note(markdown, scene, step, previous, text)
                if updated != markdown:
                    write_notes(updated)
        except RuntimeError as error:
            self.note_response(409, str(error))
        except (KeyError, TypeError, ValueError) as error:
            self.note_response(400, str(error))
        except OSError:
            self.note_response(500, 'Could not write TalkScript_GradientBoosting.md.')
        else:
            self.note_response(200, 'Saved to TalkScript_GradientBoosting.md.')

    def note_response(self, status, message):
        body = json.dumps({'message': message}).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *args): pass
if __name__ == '__main__':
    http.server.ThreadingHTTPServer(('127.0.0.1', 8793), functools.partial(NoCache, directory=ROOT)).serve_forever()
