#!/usr/bin/env node
/* Number the slides and clicks in the talk script, then refresh the generated copy of the notes used when opening index.html directly from disk. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const notesPath = new URL('../../../TalkScript_GradientBoosting.md', import.meta.url);
const output = new URL('../js/notes-source.js', import.meta.url);

/** The talk script with a comment at every note, `slide 6, click 2` or `hidden, click 1`. Only these comments change, never a note.
    tools/serve.py does the same when a slide is hidden in the control tab. */
export function numbered(markdown) {
  let page = 0;
  return markdown.split(/^(?=#{1,3}[ \t])/m).map((section) => {
    const marker = /^(?:<!-- (?:slide \d+|hidden), click 1 -->[ \t]*\r?\n)?(<!-- scene: [\w-]+( hidden)? -->)/m.exec(section);
    if (!marker) return section;
    const name = marker[2] ? 'hidden' : `slide ${++page}`;
    let click = 1;
    return section.replace(marker[0], () => `<!-- ${name}, click 1 -->\n${marker[1]}`)
      .replace(/^[ \t]*▶[ \t]*(?:<!-- (?:slide \d+|hidden), click \d+ -->)?\s*/gm, () => `▶ <!-- ${name}, click ${++click} -->\n`);
  }).join('');
}

/** Writes the numbers into the talk script if they are not up to date. */
export function numberScript() {
  const old = fs.readFileSync(notesPath, 'utf8'), next = numbered(old);
  if (next !== old) fs.writeFileSync(notesPath, next);
}

export function notesSource() {
  const lines = fs.readFileSync(notesPath, 'utf8').split(/\r?\n/);
  return '// Generated from TalkScript_GradientBoosting.md by tools/build_notes.mjs.\n' +
    'window.TalkNotesMarkdown = [\n' + lines.map(line => '  ' + JSON.stringify(line)).join(',\n') + '\n].join("\\n");\n';
}

export function buildNotes() {
  numberScript();
  fs.writeFileSync(output, notesSource());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildNotes();
  console.log('Updated the slide numbers in the talk script and the offline copy of the notes.');
}
