/* Appendix: sources. Add one row per source as soon as a slide uses it. */
(function () {
  'use strict';
  var h = Kit.h, L = Deck.lib;
  var SOURCES = [
    ['GBM', 'Friedman. Greedy Function Approximation: A Gradient Boosting Machine. The Annals of Statistics 29(5), 2001, 1189–1232'],
    ['CART', 'Breiman, Friedman, Stone, Olshen. Classification and Regression Trees. 1984'],
    ['Forest', 'Breiman. Random Forests. Machine Learning 45(1), 2001, 5–32'],
    ['XGBoost', 'Chen, Guestrin. XGBoost: A Scalable Tree Boosting System. KDD 2016. arXiv:1603.02754'],
    ['M5', 'Makridakis, Spiliotis, Assimakopoulos. M5 accuracy competition: Results, findings, and conclusions. International Journal of Forecasting 38(4), 2022, 1346–1364']
  ];
  L.scene({
    id: 'appendix-sources', ch: Deck.chapter.appendix, title: 'Sources',
    stepCount: 1,
    build: function (body) {
      body.appendChild(h('div.y-sources', SOURCES.map(function (r) { return h('p', h('b', { text: r[0] }), ' ' + r[1]); })));
    }
  });
})();
