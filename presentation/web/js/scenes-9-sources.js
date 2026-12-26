/* Appendix: sources. Add one row per source as soon as a slide uses it. */
(function () {
  'use strict';
  var h = Kit.h, L = Deck.lib;
  var SOURCES = [
    ['GBM', 'Friedman. Greedy Function Approximation: A Gradient Boosting Machine. The Annals of Statistics 29(5), 2001, 1189–1232'],
    ['CART', 'Breiman, Friedman, Stone, Olshen. Classification and Regression Trees. 1984'],
    ['Forest', 'Breiman. Random Forests. Machine Learning 45(1), 2001, 5–32'],
    ['CatBoost', 'Prokhorenkova, Gusev, Vorobev, Dorogush, Gulin. CatBoost: unbiased boosting with categorical features. NeurIPS 2018. arXiv:1706.09516'],
    ['Spambase', 'Hopkins, Reeber, Forman, Suermondt. Spambase. UCI Machine Learning Repository, 1999. CC BY 4.0'],
    ['XGBoost', 'Chen, Guestrin. XGBoost: A Scalable Tree Boosting System. KDD 2016. arXiv:1603.02754'],
    ['LightGBM', 'Ke, Meng, Finley, Wang, Chen, Ma, Ye, Liu. LightGBM: A Highly Efficient Gradient Boosting Decision Tree. NIPS 2017'],
    ['Tables', 'McElfresh, Khandagale, Valverde, Prasad, Feuer, Hegde, Ramakrishnan, Goldblum, White. When Do Neural Nets Outperform Boosted Trees on Tabular Data? NeurIPS 2023. arXiv:2305.02997'],
    ['Tuning', 'Grinsztajn, Oyallon, Varoquaux. Why do tree-based models still outperform deep learning on tabular data? NeurIPS 2022. arXiv:2207.08815'],
    ['Optuna', 'Akiba, Sano, Yanase, Ohta, Koyama. Optuna: A Next-generation Hyperparameter Optimization Framework. KDD 2019. arXiv:1907.10902'],
    ['SHAP', 'Lundberg, Lee. A Unified Approach to Interpreting Model Predictions. NIPS 2017. arXiv:1705.07874'],
    ['Tree SHAP', 'Lundberg, Erion, Lee. Consistent Individualized Feature Attribution for Tree Ensembles. 2018. arXiv:1802.03888. Lundberg et al. From local explanations to global understanding with explainable AI for trees. Nature Machine Intelligence 2, 2020, 56–67'],
    ['ISL', 'James, Witten, Hastie, Tibshirani. An Introduction to Statistical Learning. Springer, 2013 (collinearity: 3.3.3, trees and boosting: chapter 8)'],
    ['Trees', 'How the libraries grow a tree by default: xgboost.readthedocs.io (grow_policy), lightgbm.readthedocs.io (Features), catboost.ai/docs (Parameter tuning)'],
    ['Uber', 'Hu, Binaykiya, Cirit. DeepETA: How Uber Predicts Arrival Times Using Deep Learning. Uber Engineering, 2022'],
    ['Stripe', 'Drapeau. How we built it: Stripe Radar. stripe.dev, 2023'],
    ['Ads', 'He et al. Practical Lessons from Predicting Clicks on Ads at Facebook. ADKDD 2014'],
    ['Banks', 'Bank of England, FCA. Artificial intelligence in UK financial services 2024 (model types: 2.6, explainability: 2.7). Bank of England. Financial Stability in Focus: Artificial intelligence in the financial system, 2025 (loans)'],
    ['Credit check', 'Court of Justice of the European Union. Dun & Bradstreet Austria, C-203/22, judgment of 27 February 2025. Press release 22/25'],
    ['MNIST', 'LeCun, Bottou, Bengio, Haffner. Gradient-Based Learning Applied to Document Recognition. Proceedings of the IEEE 86(11), 1998'],
    ['CIFAR-10', 'Bertsimas et al. Deep Trees for (Un)structured Data. arXiv:2410.21595, 2024 (XGBoost on CIFAR-10: table 10)'],
    ['ResNet', 'He, Zhang, Ren, Sun. Deep Residual Learning for Image Recognition. CVPR 2016. arXiv:1512.03385'],
    ['HEFTCom', 'Browell et al. The Hybrid Renewable Energy Forecasting and Trading Competition 2024. 2025. arXiv:2507.01579'],
    ['TabArena', 'Erickson et al. TabArena: A Living Benchmark for Machine Learning on Tabular Data. 2025. arXiv:2506.16791'],
    ['Time series', 'Kohyarnejadfard, Reavie. Cost-Aware Benchmarking of Local, Global, and Foundation Models for Time Series Forecasting. 2026. arXiv:2612.08361'],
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
