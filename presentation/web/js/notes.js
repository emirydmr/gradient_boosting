/* Match the Markdown speaker notes to scene IDs and click steps. A marker `<!-- scene: id hidden -->` hides the scene. A line with ▶ starts
   the next click; the comment behind it (slide and click, tools/build_notes.mjs) belongs to the marker, not to the note. */
(function () {
  'use strict';
  window.TalkNotes = {
    attach: function (scenes, markdown) {
      if (typeof markdown !== 'string') return ['Could not load TalkScript_GradientBoosting.md.'];
      var notes = new Map(), hidden = new Map(), issues = [];
      markdown.replace(/\r\n?/g, '\n').split(/^#{1,3}[ \t]+[^\n]+$/m).forEach(function (section) {
        var marker = /^<!-- scene: ([\w-]+)( hidden)? -->[ \t]*$/m.exec(section);
        if (!marker) return;
        var id = marker[1];
        hidden.set(id, !!marker[2]);
        if (notes.has(id)) { notes.set(id, null); issues.push('Duplicate scene marker: ' + id + '.'); return; }
        notes.set(id, section.slice(marker.index + marker[0].length).trim().split(/^[ \t]*▶[ \t]*(?:<!-- (?:slide \d+|hidden), click \d+ -->)?/m).map(function (note) {
          return note.trim();
        }));
      });
      scenes.forEach(function (scene) {
        scene.hidden = !!hidden.get(scene.id);
        var steps = notes.get(scene.id);
        notes.delete(scene.id);
        if (steps === null) return;
        if (!steps) { issues.push('Missing notes for ' + scene.id + '.'); return; }
        if (steps.length !== scene.steps.length || steps.some(function (note) { return !note; })) {
          issues.push(scene.id + ' needs ' + scene.steps.length + ' nonempty step notes.');
          return;
        }
        // A click whose note is only "…" keeps the previous note: one note can run over several clicks.
        scene.steps.forEach(function (step, i) {
          step.cont = i > 0 && /^(…|\.\.\.)$/.test(steps[i]);
          step.note = step.cont ? scene.steps[i - 1].note : steps[i];
        });
      });
      notes.forEach(function (_, id) { issues.push('Unknown scene marker: ' + id + '.'); });
      return issues;
    }
  };
})();
