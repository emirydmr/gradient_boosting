/* The chapters that only the archived slides use. Load it after js/engine.js. */
[['line', 'Linear models'], ['tree', 'Decision tree'], ['forest', 'Random forest'], ['results', 'Results']].forEach(function (entry) {
  Deck.chapter[entry[0]] = Deck.chapters.length;
  Deck.chapters.push({ name: entry[1] });
});
