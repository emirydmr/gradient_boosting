#!/usr/bin/env node
/* Refresh the generated speaker notes used when opening index.html directly from disk. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const notesPath = new URL('../../../TalkScript_GradientBoosting.md', import.meta.url);
const output = new URL('../js/notes-source.js', import.meta.url);

export function notesSource() {
  const lines = fs.readFileSync(notesPath, 'utf8').split(/\r?\n/);
  return '// Generated from TalkScript_GradientBoosting.md by tools/build_notes.mjs.\n' +
    'window.TalkNotesMarkdown = [\n' + lines.map(line => '  ' + JSON.stringify(line)).join(',\n') + '\n].join("\\n");\n';
}

export function buildNotes() {
  fs.writeFileSync(output, notesSource());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildNotes();
  console.log('Updated the offline speaker-note copy.');
}
