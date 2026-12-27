# Gradient Boosting: small trees, one after another

**Talk:** fall 2026 seminar, Emir. Target: about 20 minutes of speech, presented from the browser deck in
[presentation/web/](presentation/web/). Slides and notes in English. Scene list and spoken text:
[TalkScript_GradientBoosting.md](TalkScript_GradientBoosting.md).
**Main paper:** Friedman, *Greedy Function Approximation: A Gradient Boosting Machine*, Annals of Statistics 2001
([paper/](paper/Friedman_2001_GradientBoostingMachine.pdf)).
**Status:** the first version is built, chapters 0 to 7 below. The talk is being rebuilt after the new outline in the next section.

## New outline (Emir, 26 December 2026)

First what gradient boosting is used for and why it is so common, then the theory with one worked example. The slides of the first
version are used again where they fit. The others are archived since 27 December 2026 (Emir), out of the deck and the control tab: the
regressions, the single tree, random forest, early stopping, function space, spam filter, results. Notes in
[ArchivedSlides_GradientBoosting.md](ArchivedSlides_GradientBoosting.md), code in `presentation/web/archive/`, page `archive.html`.

Blocks 1 to 5 and 7 are built. The talk ends with block 7 (Emir); blocks 6 and 8 are on hold. How it works comes right after the competitions and the data set (Emir), and the computing time follows from the histogram.
The notes are rewritten after Emir's dictation of 27 December 2026.
The computing time slides show no accuracy and no photo, and the neural networks get their GPU (Emir).
In every tree yes is on the left and no on the right, also in the yes/no histograms (Emir). `L.tree` draws it like that; the archived tree
slides with their own drawing still have no on the left. The word on the slides is residual, not error.
Block 3 starts with the three frameworks, not with Friedman (Emir). The slides speak of residuals, and
`boost-histogram` marks the key term: gradient = −residual (Emir, 27 December; it holds for the squared error, the notes say so). One bar per
week shows the average of its two residuals, orange means prediction up, blue means prediction down. The bars stand on the line of the
average, in the scale of the chart, and the four slides from the residuals to tree 2 are one build: what they share must not move (Emir). A line makes two groups, and each group gets the average of
its residuals. Rejected as too complicated or not understood: arrows for the negative gradients, the loss curves of two weeks
(`boost-loss`), the loss curves of the groups, the split after week 26, the gain curve, the slope as a number. The search for the split
belongs to one tree, so `boost-histogram` and `boost-features` are called Tree 1. The differences between the frameworks follow in block 5.

| # | Block | Min | Content | Slides |
|---|---|---|---|---|
| 1 | Everyday use | 4 | A supermarket as the example, a support chatbot as a decision tree, what gradient boosting is, then arrival times, card payments, loans, and the survey of the Bank of England | `use-idea`, `use-chatbot` (was `tree-chatbot`), `use-decisions`, `use-trees`, `use-daily` |
| 2a | Photos | 2.5 | Neural networks are strong where neighbours matter, so there are convolutions. On the next slide a row of the table and one question of a tree stand below the filter. Pixels and columns are shuffled: the filter finds only noise, the tree gives the same answer. Boosting works on photos, but badly | `image-convolution`, `image-table`, `image-shuffle`, `image-errors` |
| 2b | Tables and time series | 2.5 | Here we work on cars and computer vision, companies work with tables. Tables in the order of time are time series. Two time series competitions with their first three places, then our sales data set, which the next blocks use (order: Emir) | `table-competitions`, `table-dataset` (was `opening-dataset`) |
| 3 | How it works | 4.5 | XGBoost 2016, LightGBM 2017, CatBoost 2018 and what they share: an initial average prediction, then the best split (gradient and histogram are not steps of their own, Emir). Average and residuals. The residuals as a histogram, one bar per week in the same chart, with gradient = −residual. A line goes through it, each group gets the average of its residuals, and the line stays after week 46, where the loss falls furthest (gain 68 %). Tree 1, tree 2 on the new residuals. One histogram per column. 100 trees with a learning rate | `boost-frameworks`, `boost-residuals`, `boost-histogram`, `boost-first-tree`, `boost-second-tree`, `boost-features`, `boost-learning-rate` |
| 4 | Computing time | 2 | A CPU is enough for boosted trees: tables (trees on 8 cores, networks on a GPU), then a time series task on one computer | `cost-table`, `cost-series` |
| 5 | The three frameworks | 2 | The first tree of XGBoost, LightGBM and CatBoost on the daily sales with our features, and what is special about each framework in plain words. No GOSS, EFB and categories, no formula of the penalty (Emir). Ordered boosting is out, too: nobody understands it in one line, and it is off by default on a CPU. One point about the performance of each framework, from papers (Emir) | `library-xgboost`, `library-lightgbm`, `library-catboost` |
| 6 | Science | – | On hold: Higgs boson, warning during surgery that also names the reason | not built |
| 7 | Explainability | 4.5 | The discount in a regression (one coefficient), in 100 trees (no coefficient) and as SHAP value of one day. The nonlinear effect of the days to Christmas. Explainability as a duty in credit checks, exact SHAP values on a normal computer. End of the talk | `explain-coefficient`, `explain-shap`, `explain-contrast`, `explain-required` |
| 8 | Limits and outlook | – | On hold: no growth beyond the data, TabPFN | not built |

**The worked example** is one real day of one Walmart article (M5), from `tools/m5_example.py`, written to `js/m5-data.js`. On the
slides two neutral bottles, Product A and Product B, because the articles are anonymous. Saturday, 3 October 2015: 127 sold, the model
says 126.9. The first tree asks seven questions about five columns:

| Question | This day | Way |
|---|---|---|
| Friday, Saturday or Sunday? | Saturday | yes |
| Own discount above 21 %? | 0 % | no |
| More than 281 days to Christmas? | 83 | no |
| December? | October | no |
| More than 82 days to Christmas? | 83 | yes |
| More than 191 days to Christmas? | 83 | no |
| Product B at least 15 % cheaper than usual? | 20 % | yes |

- The first question is the best cut in a histogram with seven bars, one per weekday. All errors add up to zero, Monday to Thursday
  to about −11,040 and Friday to Sunday to about +11,040.
- One leaf is not the prediction: after tree 1 it is 86.8, after 10 trees 94.9, after 50 trees 122.4, after all 100 trees 126.9.
- Other trees also ask about the next public holiday and the average sales of the last 28 days. That is the "and there is more" part.
- Say that the day and the model were chosen because the prediction is close and the questions are easy. No score of the model.
- Do not say that a discount on B lowers the sales of A. The model learns almost no effect, the sign changes between the stores.

**What we do not claim**: that boosting predicts faster than every neural network (small networks for tables are fast too), that it needs
less data than all others (TabPFN is ahead on very small tables), that it wins every competition (third place in M5 and in HEFTCom went to neural networks alone).
Missing values and cyclic dates are feature engineering and are left out.

## The idea in one paragraph

Gradient boosting builds a strong model from small decision trees. The first tree gives a rough prediction, the second tree is
trained on its errors, the third on the errors that remain, and all of them are added up. The talk goes there model by model. OLS is
too linear for sales data, multiple linear regression only adds effects up and cannot use correlated features together, and quadratic
regression needs a shape chosen by hand. A decision tree is nonlinear and picks its features itself, but a deep one overfits. A random
forest averages many independent trees and removes the random errors, but not the errors all its trees share. Gradient boosting trains
the trees one after another, each on what is still wrong, which is gradient descent in function space. XGBoost, LightGBM and CatBoost
build their trees in different ways. A regression explains itself with coefficients and statistics, boosted trees need SHAP, which is
built into all three libraries. How good the models are is shown with research papers only, and the talk ends with tuning.

## The thread: one model fixes the weakness of the one before

| Chapter | Model | Example | What it cannot do |
|---|---|---|---|
| 1 Linear models | OLS | sales | too linear, the Christmas weeks disappear |
| | multiple linear regression | sales with promotions | effects are only added up, a promotion is worth the same in every week |
| | quadratic regression | sales | one bend, and the terms are chosen by hand: 57 inputs give 1,653 of them |
| | multiple regression with many features | sales data set | correlated features make the coefficients unstable, some have to go |
| 2 Decision tree | one tree (CART, 1984) | support chatbot, sales, sales data set, spam filter | a deep tree overfits and changes with the data |
| 3 Random forest | many independent trees (Breiman, 2001) | sales (average), spam (vote) | an error that all trees share stays, so it needs many large trees |
| 4 Gradient boosting | many trees in sequence (Friedman, 2001) | sales, spam | needs a learning rate and early stopping |
| 5 XGBoost, LightGBM, CatBoost | the same method, different trees | first tree of each library | |
| 6 Explainability | regression against SHAP | sales data set | a hundred trees have no coefficient; SHAP explains the model but tests nothing |
| 7 Results | research papers | 98 data sets, M5, tuning | |

## Style (Emir)

The YOLO talk is the model: [Story_YOLO.md](../you_only_look_once/Story_YOLO.md) and its talk script.

- Say what the talk is about at the start. No riddles, no withheld answers, no puzzle as a hook.
- No pairs of a short question and a short answer, no slogans, neither on slides nor in the notes. Full, casual sentences.
- Use the real terms: OLS, split, leaf, overfitting, learning rate, early stopping. Name papers, people and years.
- No chapter slides. The name of the method stands on its slides, top right.
- Start simple, one picture per slide, build in the order of the talk.

## The examples

- **Regression: weekly sales of one store.** 104 weeks, week of the year to the right, sales in thousand dollars upwards. Weak
  January, small dip in summer, sales almost double before Christmas. Made up and labelled as made up, so the true pattern is known.
  For several inputs there are extra weeks with a promotion: worth 6 in most weeks and 30 in weeks 47 to 51.
- **Classification: spam filter.** Spambase, 4,601 real e-mails collected at Hewlett-Packard in 1999, 57 inputs per mail
  ([data/spambase/](data/spambase/README.md)). 3,067 mails for training, 1,534 for testing. One spam mail from the test set is
  followed through the random forest and gradient boosting.
- **Sales data set.** The same store day by day: date, temperature, discount, public holiday, sales, and the features that follow
  (month, week, weekday, days to Christmas, sales one week ago). Made up. The kind of features is the usual one, see the M5 paper.
- **These examples explain, they never compare.** No scores, no "model A beats model B" from our own small models (Emir): they are not
  tuned and the problems are too simple. Every comparison comes from a paper.
- **Support chatbot.** Only the way into decision trees: a tree of rules written by hand. Invented for the slide.

Sales: chart `L.sales` in `js/lib.js`, data and models in `js/store.js`, numbers for the notes from
`node presentation/web/tools/store_simulation.mjs`. Spam: `node presentation/web/tools/spam_models.mjs` trains the models and writes
`archive/spam-data.js`. `tools/library_trees.py` (needs Python packages, see the file)
writes the first tree of each library to `js/library-data.js`.

## Colour code

| Colour | Meaning, on every slide |
|---|---|
| Black dots | The data |
| Slate | Linear models |
| Blue | Decision tree and random forest |
| Orange | Gradient boosting |
| Green | The true pattern of the made-up sales |
| Red | Errors, residuals |
| Blue and orange bars and leaves in block 3 | Residuals added up, corrections: prediction down, prediction up |
| Teal | Weeks with a promotion; the tree from two other years |
| Pink, grey | Spam, other mails |
| Purple | Neural networks |

## Timeline

| # | Chapter | Minutes of speech | Content |
|---|---|---|---|
| 0 | Opening | 2.5 | The topic, regression and classification, a sales data set and its features, the weekly sales |
| 1 | Linear models | 4 | OLS, multiple linear regression, quadratic regression, each with its coefficients, many features |
| 2 | Decision tree | 4.5 | Support chatbot, splits and leaves, all features, difference to the regression, spam filter, overfitting |
| 3 | Random forest | 2 | Many different trees, average, vote, the error that averaging cannot remove |
| 4 | Gradient boosting | 6 | Trees on the errors, how a tree finds its split (histogram and gain), learning rate, early stopping, gradient descent in function space, spam |
| 5 | XGBoost, LightGBM, CatBoost | 2 | One real tree per library, what each paper adds |
| 6 | Explainability | 3.5 | Statistics of a regression, 100 trees without coefficients, SHAP for one day and for all days, Tree SHAP in the libraries |
| 7 | Results | 2.5 | 98 data sets, M5, tuning and Optuna |

Measured with the notes: 3,643 words, about 28 minutes at 130 words per minute, so about eight minutes over the target.

---

## 0 · Opening

1. **Title.** Names the topic, the main paper and the libraries, and says what the talk covers. Gradient boosting itself is not shown
   before the tree is explained (Emir).
2. **Regression and classification** side by side: a number (week 50 → 98 thousand dollars) and a class (mail → spam). Second click:
   other tasks of both kinds.
3. **Sales data set.** Three rows. Then the features from the date (year, month, week, day, weekday, weekend, days to Christmas), then
   those from the other columns (promotion, sales one week ago, 4-week average).
4. **Weekly sales**, first one week, then all 104. Only one feature, so that the models can be drawn.

## 1 · Linear models

Every regression shows what it learned (Emir): b₀, b₁, b₂ with their standard errors, and the residual standard error in red like the
errors in the chart. The tables explain one model, the talk does not rank the models by these numbers.

1. **OLS.** The line with the smallest sum of squared errors, the errors drawn in red. Too linear: 69 in week 50, really 98 and 111.
2. **Multiple linear regression.** Promotion as a second input gives two parallel lines, plus 7.4 in every week. Really it is plus 6 in
   most weeks and plus 30 before Christmas. A small table puts both next to each other, and these weeks are marked in the chart.
3. **Quadratic regression.** 78 in week 50, but a parabola also goes up in January. Shapes are chosen by hand, and 57 inputs already
   give 1,653 quadratic terms.
4. **Many features.** Correlated features are connected in red (month and week 0.96). The coefficients get unstable, so one of each
   group stays. A table shows the coefficients with all features and with one of each group, in dollars per day. Said in the notes: the credit example of the textbook ISL, standard error twelve times larger, no longer significant.

## 2 · Decision tree

1. **Support chatbot.** A simple chatbot from the time before language models, next to its decision tree, written by hand.
2. **One split** after week 46, average 50 and 88. **Three splits, four leaves**: the weak start of the year and the end of the season.
3. **All features.** A learned tree with eleven features. It picks days to Christmas, discount and weekday. The way of one Friday in
   December is drawn.
4. **Difference to the multiple regression** as a table: correlated features, weekday, temperature, discount before Christmas.
5. **Spam filter.** Splits on the dollar sign, "remove" and "hp".
6. **Overfitting.** The complete tree with 52 leaves, then its line on the chart. A tree from two other years differs in many weeks.

## 3 · Random forest

1. **Many different trees.** Six real trees of the forest and what each says for week 50 (78 to 99), average of all 100: 91.
2. **Average of many trees.** 100 deep trees, each on its own random sample of the weeks, close to the true pattern.
3. **Vote of many trees.** A real spam mail without a dollar sign and without "remove", missed by the small tree. 89 of 100 trees
   say spam.
4. **What averaging cannot fix.** 100 trees with one split each make the same error, and the average keeps it. The trees are
   independent, no tree corrects another. A normal forest uses deep trees for that reason.

## 4 · Gradient boosting

1. **Trees on the errors.** Start with the average, 55. Tree 1 is trained on the errors: −4 up to week 46, +34 after. Tree 2 is
   trained on the remaining errors: −7 up to week 11, +2 after.
2. **How a tree finds its split.** The errors of the average as a histogram, two weeks per bar. A cut moves over all bars, and the gain
   (how much the sum of squared errors falls) is drawn below. Best cut after week 46: 22,572 → 7,292. Then the formula.
3. **One histogram per feature.** The first split on the daily sales, ten features. The largest gain wins: days to Christmas, −53 percent.
4. **Learning rate.** 100 trees, each counted with 10 percent, then the true pattern.
5. **Early stopping.** Seven real trees of the model above the error curves. On new data the error is lowest at tree 51 of 150, the
   later trees fade out.
6. **Gradient descent in function space.** Left gradient descent on the parameters, right the same step on the prediction: for the
   squared loss the negative gradient is the error, and the next tree approximates it. Then the sentence from the CatBoost paper and
   Friedman's wording from 2001.
7. **Spam probability of one mail.** The mail from chapter 3, from 40 to 98 percent in 100 trees, with log loss.

## 5 · XGBoost, LightGBM, CatBoost

One slide per library. Left the first tree it really builds on the daily sales with eight leaves (Emir: our features, not the spam mails), numbered in the order of the splits,
right what its paper adds. Nothing is compared here.

| Library | From | Grows a tree | What its paper adds |
|---|---|---|---|
| XGBoost (2016) | University of Washington | level by level | penalty γ · leaves + ½ λ · Σ w², a default side for missing values |
| LightGBM (2017) | Microsoft | leaf by leaf, where the loss drops most | GOSS (keep rows with large gradients, sample the others), EFB (bundle features) |
| CatBoost (2018) | Yandex | the same split on a whole level | categories as average target of earlier rows, ordered boosting |

## 6 · Explainability

The contrast (Emir): a regression has a strong statistical foundation, gradient boosting needs SHAP. Both use the daily sales.

Three slides since 26 December 2026 (Emir). The coefficient table, all trees, the single day and the library calls were too slow and hard to
follow on slides of their own; they are archived.

1. **Coefficients and SHAP values.** Left the discount in the multiple linear regression: one coefficient with its standard error. Right the
   same feature in 100 trees: 57 splits in 53 trees, no coefficient. Third click: SHAP for the Friday of the data set slide, from the average
   day (8.2) to the prediction (20.0). Shapley values and game theory are only in the notes.
2. **One coefficient or one value per day.** The effect of the days to Christmas: a line with a confidence band, then one SHAP value per
   day. SHAP shows the nonlinear effect. It has no p-value, so nothing is called significant or not significant there.
3. **Explainability is required.** An automated credit check with its reasons (made up) and the right to an explanation (Court of Justice,
   2025). Then gradient boosting with exact SHAP values against neural networks with approximated ones. End of the talk.

## 7 · Results

Hidden since 26 December 2026, archived since 27 December: the slides did not say enough (Emir).

1. **98 data sets.** McElfresh et al. 2023, average rank of the models of this talk after tuning. Said in the notes: the order of the
   three libraries changes between benchmarks, they are fairly equal (Emir); neural networks are close; pictures, sound and text are a
   task for neural networks.
2. **M5, 2020.** 42,840 Walmart sales series, 28 days ahead, 5,507 teams. Four of the best five teams used LightGBM.
3. **Hyperparameter tuning.** The original figure of Grinsztajn et al. 2022: with default settings the classic gradient boosting is
   behind the random forest, after about 25 tried settings it is ahead. Then Optuna. End of the talk.

---

## Decided (Emir, 24 December 2026)

- Say directly what the talk is about. No mystery, no question-and-answer style, no chapter slides (see Style).
- Our own small models only explain, they are never scored or compared. Comparisons come from papers with tuned models.
- Explainability is its own chapter: the statistics of a regression against SHAP, and SHAP as a built-in function of the libraries.
- The split search is shown in detail, as a histogram of the errors with the gain of every cut.
- Real trees are drawn: with all features, complete, in the forest, for early stopping and for each library.
- The sales data set and its features are shown, then why a regression cannot use all of them.
- Optuna and tuning come last.
- The examples: sales for regression, something entirely different for classification. No ice cream, no coffee.
- Order: OLS, multiple linear and quadratic regression with their problems, decision trees with simple chatbots as the way in,
  random forest and its limits, gradient boosting.
- Regression and classification are both shown from the decision tree on. The linear models are shown on sales only.
- The paper that calls gradient boosting gradient descent in function space is quoted (CatBoost paper, and Friedman 2001).
- Start simple and build in order. OLS may be called OLS.
- XGBoost, LightGBM and CatBoost appear as three libraries for the same method, with the message that they are fairly equal.
- M5 (Walmart) is the competition Emir meant when saying that boosting does well in challenges. The talk is not only about sales.

- First slides: "Gradient Boosting Decision Trees". First a supermarket with people who walk in and come out with full carts
  (`use-idea`, `js/shop.js`, endless loop), then the support chatbot as a decision tree on one slide with a fast animation, in the orange of
  the next slide (`use-chatbot`, 27 December), then `use-decisions`: three decisions with their units side by side, then `use-trees`: a zoom out to the whole trees, and only then the
  127 units. The trees need room: no table row next to them, and no very deep tree. The everyday examples and the survey are one slide. Font: Zilla Slab, uneven digits on purpose.
- `image-convolution` shows the filter, `image-table` puts the table below it, `image-shuffle` shuffles both. The slide with the digit as 784 columns was
  too complex and is removed.
- The competitions are M5 and HEFTCom 2024. The Higgs challenge (2014) and ASHRAE (2019) are out.
- 26 December: use and spread first, theory later. Friedman is only mentioned, the talk goes on with XGBoost. The data of Emir's own
  project no longer exists, so the worked example uses the Walmart data.

- 27 December: a click that replaces the picture is a slide of its own, because the PPTX and the PDF keep only the last picture of a slide.
  A click that only adds something stays a click. The slides of one build change without a fade.
- `boost-histogram` appears in the chart of the residuals, without an animation of its own. Only its second click moves the border. The gain stays as one number, because
  `boost-features` shows it for every column.

## Open decisions (Emir)

1. Is the drawn tree from LightGBM (deep, as Emir wanted) or from XGBoost, where the story continues after Friedman? Now LightGBM.
2. Length: 20 minutes?
3. Friedman 2001 as the main paper, XGBoost as the second?

## Implicit knowledge and fact register

| Claim or number | Source | Status |
|---|---|---|
| 5,507 teams; 42,840 series; 28 days horizon; winner 22.4 % better than the best benchmark (ES bu) | M5 preprint, §§3–4, Table 3 | Checked |
| Winner is "a senior undergraduate student"; 220 models, average of six per series; Tweedie loss | M5 preprint, §4.2 | Checked. The preprint spells the name YeonJun Im, the winning team's own paper YeonJun In: check before showing it |
| 2nd place: LightGBM, adjusted with N-BEATS to capture the trend. 3rd: 43 neural networks (LSTM) | M5 preprint, §4.2 | Checked |
| Almost all of the best 50 with a known method used LightGBM in a similar way | M5 preprint, §4.2 | Checked. Methods are known only for part of the 50 |
| Gradient descent in function space; learning rate ν; smaller ν does better but needs more trees | Friedman 2001, §§2 and 5 | Checked |
| 17 of 29 winning solutions in 2015 used XGBoost, 8 of them alone; neural networks 11 | XGBoost paper, §1 | Checked |
| Winning solutions with XGBoost covered store sales, physics events, malware, ad clicks and more | XGBoost paper, §1 | Checked |
| Insurance claims, Higgs events, ad clicks and search ranking as test tasks | XGBoost paper, Table 2 | Checked |
| Trees ahead of deep learning on medium-sized tables (about 10,000 rows, 45 datasets) | Grinsztajn et al. 2022, arXiv:2207.08815 | Checked |
| "NN vs. GBDT" is overemphasized; often the difference is negligible (176 datasets) | McElfresh et al. 2023, arXiv:2305.02997 | Checked |
| Pretrained networks excel on small tables; deep learning has caught up with larger budgets | TabArena, arXiv:2506.16791, abstract | Checked |
| What each framework adds; who made it | XGBoost paper §§1–2; LightGBM paper, abstract; CatBoost paper (arXiv:1706.09516), abstract | Checked |
| The three are fairly equal in accuracy (Emir's view) | Two benchmarks disagree on the order. McElfresh et al. 2023, Table 1, mean rank among 19 methods (lower is better): CatBoost 5.50, XGBoost 6.87, LightGBM 8.46. TabArena (arXiv:2506.16791): CatBoost first after normal tuning, LightGBM ahead of it once several tuned versions are combined | Checked. Say "fairly equal, CatBoost often a little ahead", not "identical" |
| LightGBM reaches "almost the same accuracy" as ordinary boosting, but faster | LightGBM paper, abstract | Checked; the authors' own claim |
| Classification and Regression Trees, 1984, by Breiman, Friedman, Stone and Olshen | CatBoost paper, reference 4 (the Friedman paper cites it as 1983) | Checked, on the slides |
| Random Forests, Breiman, Machine Learning 45(1), 2001 | XGBoost paper, reference 4; M5 preprint, references | Checked, on the slides |
| "Gradient boosting is essentially a process of constructing an ensemble predictor by performing gradient descent in a functional space." | CatBoost paper (NeurIPS 2018), §1 Introduction | Checked word for word, on the slides |
| "numerical optimization in function space, rather than parameter space" | Friedman 2001, abstract | Checked word for word, on the slides |
| Spambase: 4,601 mails, 57 inputs, Hewlett-Packard, 1999 | UCI, `data/spambase/spambase.DOCUMENTATION` | Checked, on the slides |
| The spam mail | money 6.0 %, free 4.3 %, your 4.3 %, you 3.4 % of its words; forest 89 of 100 votes; boosting 40 → 98 % | Computed, on the slides |
| The store | Made-up data, said on the slides; the models are real. Everything below: `tools/store_simulation.mjs` | Computed |
| Promotion | Multiple regression 7.4 in every week; true 6, and 30 in weeks 47 to 51; tree with depth 3 before Christmas 92 and 118 | Computed, on the slides |
| How each library grows a tree by default | XGBoost parameter docs (`grow_policy`: depthwise), LightGBM docs, Features (leaf-wise, best-first), CatBoost docs, Parameter tuning (symmetric trees, also in the paper: "oblivious decision trees") | Checked 24 December 2026, on the slides. All three can be set to other ways |
| XGBoost's penalty for complex trees | XGBoost paper, §2.1: number of leaves and size of the leaf values | Checked. By default only the second part is switched on, so say "can add" |
| Quadratic terms for 57 inputs | 57 squares and 57 · 56 / 2 products = 1,653 | Computed, on the slides |
| Week 50 | Real 98 and 111; OLS 69, quadratic 78; first six trees of the forest 99, 90, 93, 78, 88, 92, average of 100 trees 91 | Computed, on the slides |
| Correlations in the sales data set | month and week 0.96, month and days to Christmas −0.91, week and days to Christmas −0.94, weekday and weekend 0.79, discount and promotion 0.91 | Computed, on the slides |
| Early stopping | Lowest error on new weeks at tree 51 of 150 (rate 0.05, up to 8 leaves) | Computed, on the slides |
| Average ranks on 98 data sets: CatBoost 5.50, TabPFN 5.89, XGBoost 6.87, ResNet 7.65, random forest 8.26, LightGBM 8.46, decision tree 11.81, linear model 12.18 | McElfresh et al. 2023, Table 1 (accuracy, classification only, 19 models, at most 30 settings each: one default, 29 random with Optuna) | Checked, on the slides. By log loss (Table 6) the random forest is further behind: 10.57 against 8.38 for LightGBM. TabPFN is limited to training sets of 3,000 rows |
| Default settings against tuning | Grinsztajn et al. 2022, Figure 1, regression (19 data sets, numerical features), original image `img/grinsztajn-2022-figure1-regression.jpg` | Checked, on the slides. With categorical features (Figure 2) the random forest is closer to boosting |
| M5, best five: LightGBM 220 models; LightGBM 50 models adjusted with N-BEATS; 43 LSTM networks; LightGBM 40 models; LightGBM 7 models | M5 preprint, §4.2 | Checked, on the slides |
| M5 data: date, weekday, week, month, year, special events and holidays, selling prices, SNAP days | M5 preprint, §3.2 | Checked, in the notes |
| Correlated inputs: standard error of a coefficient 12 times larger, p-value 0.70, one variable dropped | James et al., An Introduction to Statistical Learning, §3.3.3, Table 3.11 (Credit data) | Checked, in the notes |
| Trees need no dummy variables; boosting can overfit with too many trees, random forests do not | ISL, §§8.1.4 and 8.2 | Checked |
| Optuna: tries settings, uses earlier results (TPE), stops unpromising trials early | Akiba et al. 2019, §3 | Checked, on the slides |
| GOSS, EFB; ordered target statistics, ordered boosting; penalty, default direction for missing values | LightGBM paper §§3 and 4; CatBoost paper §§3 and 4; XGBoost paper §§2.1 and 3.4 | Checked. On the slides: penalty, missing values |
| Symmetric trees are balanced, less prone to overfitting and faster in the prediction | CatBoost paper, arXiv:1706.09516, §5 | Checked, on the slides |
| Ordered boosting: `boosting_type` is Plain by default on a CPU, Ordered only on a GPU with at most 50,000 rows. Without it the loss changes by −0.6 to +3.9 % (logloss, 9 data sets), most on the small ones | catboost.ai/docs (Common parameters); CatBoost paper §6, Table 3. Default on the CPU also checked with CatBoost 1.2.10 | Checked. Not on the slides (Emir) |
| XGBoost: 17 of the 29 winning solutions on Kaggle's blog in 2015 used it, 8 of them only XGBoost | XGBoost paper, §1 | Checked, on the slides |
| LightGBM usually trains faster than XGBoost, with similar accuracy | Its own paper, Table 2: 2 to 9 times faster per tree than XGBoost with histograms on the 3 data sets where both ran. TabArena, 200 settings: 417 s against 693 s. McElfresh et al. 2023, Table 1, median: 0.34 s against 0.37 s | Checked, on the slides. XGBoost has improved its histograms since 2017, so do not say 9 times today |
| CatBoost is often the most accurate of the three, also with default settings, but slower to train | Mean rank on 104 data sets (McElfresh et al. 2023, Table 9): CatBoost 8.05, CatBoost default 10.12, XGBoost 10.77, XGBoost default 12.02, LightGBM 13.19, LightGBM default 14.38. TabArena §3.1: first after normal tuning, 1,658 s of training. With ensembles LightGBM is ahead there | Checked, on the slides. The notes say that the differences are small |
| Regressions on the weekly sales, coefficient ± standard error, thousand dollars | OLS: b₀ 37.9 ± 2.3, week 0.631 ± 0.074, residual standard error 11.4. Multiple: b₀ 37.1 ± 2.2, week 0.660 ± 0.071, promotion 7.4 ± 2.5, residual 12.6 (139 weeks, so not the same data as OLS). Quadratic: b₀ 50.2 ± 3.1, week −0.74 ± 0.27, week² 0.0258 ± 0.0050, residual 10.2 | Computed, on the slides, same values with numpy |
| Regression on the daily sales with all ten features or one of each group, dollars per day | Days to Christmas −7.1 ± 2.3 or −16.0 ± 0.8, weekday 362 ± 61 or 440 ± 38, discount 63 ± 18 or 82.1 ± 7.5; left out: month 172 ± 78, week 28 ± 23, weekend 412 ± 272, promotion 432 ± 382 | Computed, on the slides, same values with numpy. The weekday is a plain number 1 to 7 here |
| Regression on the daily sales: 95 % intervals and p-values (t-test, 724 degrees of freedom) | Days to Christmas −17.5 to −14.5, day of the month −9.3 to 24.7 (p = 0.38), temperature −172 to −132 (p < 0.001) dollars | Computed, on the slides, same values with scipy. The errors are not independent (Durbin-Watson 1.02), so the real uncertainty is larger |
| The temperature has no effect in the made-up store | `Store.days` does not use it for the sales. Its coefficient is −152 ± 10 dollars, and −13 ± 9 without the 39 days before Christmas | Computed, the reason is in the notes |
| XGBoost on the daily sales (100 trees, depth 3, rate 0.1, ten features) | 684 splits; discount in 57 splits of 53 trees; 12 December: average 8.18, prediction 20.04, days to Christmas +6.56, weekday +1.53, week +1.51, discount +1.43, month +0.62 | Computed with `tools/shap_values.py`, on the slides. The shap package gives the same values |
| SHAP: one value per feature and prediction, they add up to the prediction; for a linear model it is coefficient · (value − average) | Lundberg and Lee 2017, §§2 to 4, Corollary 1 (independent features) | Checked, on the slides |
| Shapley value | Shapley, A value for n-person games, 1953, cited in Lundberg and Lee 2017 | Checked, on the slides |
| Regression on `explain-coefficient`: discount +82 $ per percentage point, standard error 7 $, residual standard error 2,056 $ | `Store.regression` in `js/store.js`, six features | Computed, on the slide |
| SHAP values for neural networks are approximated | Lundberg and Lee 2017, §4: exact computation is challenging, Kernel SHAP and Deep SHAP approximate | Checked, on the slide. With very few features the exact values can be computed for any model |
| Right to an explanation after an automated credit check | Court of Justice of the EU, C-203/22, 27 February 2025, press release 22/25 | Checked, on the slide. Based on the GDPR; the case was a credit check for a mobile phone contract. The procedure and the data used have to be explained, the algorithm alone is not enough. SHAP is not mentioned |
| 64 % of the firms use Shapley values, 72 % feature importance, 81 % of the firms with AI use some method | Bank of England and FCA, survey 2024, section 2.7 | Checked, in the notes. The report of 2026 has no such numbers |
| First trees on the daily sales, eight leaves, learning rate 1 | `tools/library_trees.py`: XGBoost 3.2.0, LightGBM 4.7.0, CatBoost 1.2.10; the script checks that the drawn tree gives the prediction of the model | Computed, on the slides |
| Tree SHAP: O(T · L · D²) instead of O(T · L · 2^M), exact; merged into XGBoost and LightGBM | Lundberg, Erion, Lee 2018, abstract and §3; longer version: Nature Machine Intelligence 2, 2020 | Checked, on the slides |
| Built-in functions: `Booster.predict(pred_contribs=True)`, `predict(pred_contrib=True)`, `get_feature_importance(type='ShapValues')` | XGBoost 3.2.0, LightGBM 4.7.0, CatBoost 1.2.10; CatBoost documentation, page ShapValues | Checked by running all three, on the slides |
| Split search of tree 1 on the weekly sales | Cut after week 46: 92 and 12 weeks, sums of the errors −403 and +403, sum of squared errors 22,572 → 7,292, so the gain is 68 %. The same cut as in the tree | Computed (`Store.histogram`), on the slides |
| First split on the daily sales, fall of the squared errors | Days to Christmas > 35: 53 %, week 50 %, month 38 %, discount 12 %, weekday 11 %, promotion 10 %, weekend 6 %, temperature 4 %, public holiday 4 %, day 1 % | Computed, on the slides. Bars of five days for the days to Christmas, of ten percent for the discount, else one value per bar |
| Histogram-based split search: values are put into bins, the search only goes through the bins | LightGBM paper, §2.1, Algorithm 1; XGBoost documentation (`tree_method` hist, `max_bin` 256); LightGBM documentation (`max_bin` 255) | Checked, in the notes |
| Gain formula | XGBoost paper, equation 7 (loss reduction after a split). For the squared loss without penalty it becomes G_L²/n_L + G_R²/n_R − G²/n, up to a constant factor | Checked, on the slides |
| Worked example, Product A and B | M5 data, FOODS_3_090 and FOODS_3_086 in store WI_3; 1,066 days for training, average 86.03; cut after Thursday; 100 trees with up to 31 leaves | Computed (`tools/m5_example.py`); the tool checks that the leaves add up to the prediction and that the gain equals LightGBM's |
| First slide: three decisions of the worked example | Last questions of tree 7 (up to Saturday; only Friday to Sunday get there): +2.17, else +0.38. Tree 12 (at most 95 days to Christmas): +1.62, else −0.10. Tree 21 (month after August; the slide asks "September or later?" and swaps yes and no): +2.25, else +0.49. The model starts with the average, 86.03 | Computed, read from `js/m5-data.js` on the slide. The three trees are chosen because the questions are easy |
| M5 data may be used for "academic research and education" | Kaggle, rules of the competition, read as a search result | Read the page itself before showing data. Raw files stay out of the repository |
| Neural networks look for structure, in tables every column has its own meaning | Grinsztajn et al. 2022, §1 and §5.4 | Checked |
| CIFAR-10, wrong answers: XGBoost 44.6 % (accuracy 55.41 %), ResNet-110 6.43 % | Bertsimas et al. 2024 (MIT), arXiv:2410.21595, Table 10, grid search, preprint; it does not say in words that XGBoost gets the raw pixels. He et al. 2015, arXiv:1512.03385, Table 6 | Checked, on the slides |
| Other trees on CIFAR-10: AdaBoost.MH 39.1 % wrong, deep forest with GBDT at the end 31.0 % (sliding windows), one tree with convolutions 31.4 % (not boosting) | Kégl 2013, arXiv:1312.7335; Zhou and Feng 2017, arXiv:1702.08835, Table 8; Bertsimas et al. 2024, Table 10 | Checked, for questions |
| ASHRAE 2019, energy use of buildings, 3,614 teams | 1: LightGBM, CatBoost, neural network. 2: XGBoost, LightGBM, CatBoost, neural network. 3: neural network, LightGBM, CatBoost. arXiv:2007.06933, Table 2 | Checked, not used any more |
| Higgs challenge 2014 | 1: neural networks. 2: regularized greedy forest, a variation on gradient boosting. 3: neural networks. XGBoost team 45th, special award. Adam-Bourdarios et al., PMLR 42, Table 2 and text | Checked, not used any more |
| HEFTCom 2024, forecast of wind and solar power in Great Britain, 66 teams took part, 24 finished. Forecasting track | 1: CatBoost (combined with linear quantile regression). 2: gradient boosted trees, library not named. 3: neural networks on an own AI weather model, no trees. Browell et al. 2025, arXiv:2507.01579, section 3, Figure 6, Table 4 | Checked, on the slides |
| VN2 2025, planning the stock of 599 store and product pairs | Winner: CatBoost, his own report, arXiv:2601.18919. Second and third place not found | Checked, for questions |
| Winning solutions of competitions in 2025 | XGBoost 14, LightGBM 14, CatBoost 8, several per solution possible. mlcontests.com, State of Machine Learning Competitions 2025, a report, not a paper | Checked, for questions |
| Higgs boson 2012: CMS used a boosted decision tree in the two-photon channel | CMS, arXiv:1207.7235 | Checked. Boosted trees, not XGBoost |
| Warning before low oxygen during surgery: XGBoost, Shapley values, about 50,000 surgeries; doctors could foresee an estimated 30 instead of 15 % of the events | Lundberg et al. 2018, preprint bioRxiv 206540 | Checked in the preprint, not in the journal version |
| Training time per 1,000 rows, median: LightGBM 0.34 s, XGBoost 0.37 s, CatBoost 2.08 s, ResNet 9.34 s, SAINT 146 s | McElfresh et al. 2023, Table 1 | Checked |
| CatBoost on Criteo (36 million rows): 1,060 s on a CPU (two Xeon E5-2650v2, 32 threads), 69.8 s on one V100, 15 times faster. Other GPUs in the same table: 2.8 to 12.9 times | Dorogush et al. 2018, arXiv:1810.11363, Table 2 | Checked, for questions. Test by the makers of CatBoost |
| XGBoost `device="cuda"`, LightGBM `device="gpu"` (in the normal Python package for Windows and Linux; `cuda` needs an own build), CatBoost `task_type="GPU"` | Documentation of the three libraries, read on 26 December 2026 | Checked |
| A GPU does not always help: over many settings the speedup was 7.3 (XGBoost), 3.7 (CatBoost) and 2.4 (LightGBM) on average, but 0.75 at the median for LightGBM | Anghel et al. 2018, arXiv:1809.04559, section 5 | Checked. Old versions, for questions only |
| Hardware behind the training times of McElfresh et al.: every model had a V100 GPU, the neural networks too | arXiv:2305.02997 | Checked. The times are no longer on a slide |
| Electricity use of 370 customers, next 24 hours, WAPE: TFT 5.5 %, XGBoost 6.7 %, DeepAR 7.0 %, DeepState 8.3 %. Road traffic: TFT 9.5 %, XGBoost 14.8 %, DeepState 16.7 %, DeepAR 17.0 % | Elsayed et al. 2021, arXiv:2101.02118, Table 5 | Checked, for questions. The numbers of the three networks are from Lim et al., same setting |
| Weekly sales, first line: after week 46 the averages of the residuals are −4 (92 weeks) and +34 (12 weeks), after week 26 −6 and +6. After week 48 the distance is slightly larger (−3 and +36), but the gain is smaller, because the gain also counts how many weeks are in each group. So do not say "largest difference" | `js/store.js`, `Store.histogram` | Computed. The gain in percent on `boost-features` is the share of the squared residuals that disappears |
| All three frameworks work with histograms. XGBoost: tree method `hist`, "used in LightGBM with slight differences in implementation", next to `exact` and `approx`. LightGBM: histogram-based algorithms. CatBoost: quantization into buckets, histogram-based search | xgboost.readthedocs.io (Tree Methods), lightgbm.readthedocs.io (Features), catboost.ai/docs (Quantization), arXiv:1810.11363 | Checked on 26 December 2026. "In roughly the same way" in the notes: they also use the second derivative and penalties, and the trees grow differently |
| A hundred trees are a common default | XGBoost 3.2.0 (scikit-learn interface) and LightGBM 4.7.0: 100. CatBoost 1.2.10: 1,000. Learning rate: 0.3, 0.1, and chosen from the data in CatBoost | Checked in the packages, in the notes. Do not say that all three use 100 |
| The winner of M5 was a student with little experience in forecasting, with a "very simple, equal-weighted combination" of LightGBM models | Makridakis et al., section on the winning methods and Finding 2 | Checked, in the notes |
| All three frameworks start with the average of the target value (squared error, default settings) | One tree each with XGBoost 3.2.0, LightGBM 4.7.0 and CatBoost on random numbers with the average 48.677: all three start at 48.677 | Checked |
| Years on `boost-frameworks` are the years of the papers: KDD 2016, NIPS 2017, NeurIPS 2018. The software is older | The three papers | Checked |
| Gradient boosting is the general method for any differentiable loss (Algorithm 1). With the squared error (y − F)²/2 the negative gradient is y − F, so every tree is fitted to the current residuals. Friedman calls this case LS_Boost (Algorithm 2). With the absolute error the negative gradient is sign(y − F) | Friedman 2001, sections 4.1 and 4.2, equation 13 | Checked in the paper |
| Gain of a split: n_L · n_R / (n_L + n_R) · (difference of the two averages)². So it counts the distance and the size of the groups. Same value as the drop of the squared error in `Store.histogram` | Friedman 2001, equation 35 | Checked |
| Training time per 1,000 rows, default and 200 random settings, median of 51 data sets: LightGBM 417 s, XGBoost 693 s, CatBoost 1,658 s (8 CPU cores), TabM 3,286 s, ModernNCA 4,622 s (Nvidia L40S). RealMLP 6,565 s, on the CPU, not on the slide because of that. Elo after tuning: CatBoost 1469, TabM 1447, LightGBM 1446, XGBoost 1404, ModernNCA 1396 | TabArena, arXiv:2506.16791, leaderboard table in the appendix and §3 | Checked. With ensembles RealMLP and TabM are ahead of LightGBM (1564, 1541, 1527) |
| Computing time for weekly retail sales, 1,000 series, 4 weeks ahead, one computer with 8 vCPUs and a T4 GPU: LightGBM 5.8 s, DLinear 7.5 s, N-HiTS 16.8 s, TFT 45.2 s, PatchTST 54.4 s | Kohyarnejadfard and Reavie 2026, arXiv:2612.08361, Table 7 | Checked. All models trained once on all series. Not on the slide: Chronos-2 (pretrained, no training) 2.3 s, one LightGBM per series 318 s. The paper does not say if LightGBM used the GPU |
| Median error (MASE) in the same test: Chronos-2 0.610, N-HiTS 0.623, TFT 0.659, DLinear 0.689, LightGBM 0.735, PatchTST 0.811. No prices and promotions as inputs; the paper names them as the reason why LightGBM won M5 | Same paper, Table 5 and discussion | Checked. Said in the notes in one sentence, so that the slide does not mislead |
| Not used: retail study with XGBoost 4.83 and TFT 7.77 | arXiv:2506.05941 | The trees got the real sales of the day before, the networks had to forecast 182 days at once |
| Boosted trees trained and tuned on eight CPU cores. TabM, ModernNCA and the foundation models ran on a GPU (Nvidia L40S), all other models on the CPU | TabArena, arXiv:2506.16791, §§2 and 3 | Checked |
| A prediction with 100 trees of depth 6: at most 600 comparisons and about 100 additions. ResNet-50: 3.8 billion operations for one picture | Counted; He et al. 2015 | Checked. Different tasks: no longer on a slide, a photo is not a fair comparison for a table (Emir) |
| Share of AI use cases in UK banks and insurers: gradient boosting 32 %, transformers 10 % | Bank of England and FCA, survey 2024, section 2.6 | Checked, on the slides. The report of 2026 gives no such split |
| Loans: some UK firms use gradient boosting for pre-screening, scoring, pricing and provisioning | Bank of England, Financial Stability in Focus 2025 | Checked, on the slides |
| Stripe: XGBoost together with a neural network until mid-2022, then only a neural network | Stripe, How we built it: Stripe Radar, 2023 | Checked, on the slides |
| Facebook: boosted trees and logistic regression for clicks on ads | He et al. 2014, §3 (they follow the gradient boosting machine) | Checked, no longer on a slide (Emir) |
| Uber: XGBoost for arrival times before DeepETA, 2022 | Uber Engineering blog | Read only as a search result, the page blocks automatic reading: open it once before the talk |
| Filter on the convolution slide | Sobel filter for vertical edges, absolute value, computed in the browser from the MNIST digit | Computed |
| TabPFN, Nature 2025 | | Open, only needed for block 8 |
