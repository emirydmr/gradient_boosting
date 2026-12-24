# Gradient Boosting: small trees, one after another

**Talk:** fall 2026 seminar, Emir. Target: about 20 minutes of speech, presented from the browser deck in
[presentation/web/](presentation/web/). Slides and notes in English. Scene list and spoken text:
[TalkScript_GradientBoosting.md](TalkScript_GradientBoosting.md).
**Main paper:** Friedman, *Greedy Function Approximation: A Gradient Boosting Machine*, Annals of Statistics 2001
([paper/](paper/Friedman_2001_GradientBoostingMachine.pdf)).
**Status:** chapters 0 to 5 are built, chapters 6 and 7 are planned here.

## The idea in one paragraph

Gradient boosting builds a strong model from small decision trees. The first tree gives a rough prediction, the second tree is
trained on its errors, the third on the errors that remain, and all of them are added up. The talk says this on the second slide
and then goes there model by model. OLS is too linear for the sales data, multiple linear regression only adds effects up, and
quadratic regression needs a shape chosen by hand. A decision tree is nonlinear without that, but a deep one overfits. A random
forest averages many independent trees and removes the random errors, but not the errors all its trees share. Gradient boosting
trains the trees one after another, each on what is still wrong, which is gradient descent in function space. The second part covers
the libraries people use (XGBoost, LightGBM, CatBoost), where gradient boosting does well, with the Walmart sales competition M5 as
the main example, and when a neural network is the better choice.

## The thread: one model fixes the weakness of the one before

| Chapter | Model | Example | What it cannot do |
|---|---|---|---|
| 1 Linear models | OLS | sales | too linear, the Christmas weeks disappear |
| | multiple linear regression | sales with promotions | effects are only added up, a promotion is worth the same in every week |
| | quadratic regression | sales | one bend, and the terms are chosen by hand: 57 inputs give 1,653 of them |
| 2 Decision tree | one tree (CART, 1984) | support chatbot, sales, spam filter | a deep tree overfits and changes with the data |
| 3 Random forest | many independent trees (Breiman, 2001) | sales (average), spam (vote) | an error that all trees share stays, so it needs many large trees |
| 4 Gradient boosting | many trees in sequence (Friedman, 2001) | sales, spam | needs a learning rate and early stopping |
| 5 XGBoost, LightGBM, CatBoost | the same method as a library | spam | |
| 6 Results | M5 and other applications | Walmart sales, fraud, physics events | trends beyond the training data |
| 7 Trees and neural networks | | tables; pictures, sound, text | |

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
- **Support chatbot.** Only the way into decision trees: a tree of rules written by hand. Invented for the slide.

Sales: chart `L.sales` in `js/lib.js`, data and models in `js/store.js`, numbers for the notes from
`node presentation/web/tools/store_simulation.mjs`. Spam: `node presentation/web/tools/spam_models.mjs` trains the models and writes
`js/spam-data.js`. The three libraries: `tools/library_models.py` (needs Python packages, see the file) writes `js/library-data.js`.

## Colour code

| Colour | Meaning, on every slide |
|---|---|
| Black dots | The data |
| Slate | Linear models |
| Blue | Decision tree and random forest |
| Orange | Gradient boosting |
| Green | The true pattern of the made-up sales |
| Red | Errors |
| Teal | Weeks with a promotion; the tree from two other years |
| Pink, grey | Spam, other mails |
| Purple | Neural networks |

## Timeline

| # | Chapter | Minutes of speech | Content |
|---|---|---|---|
| 0 | Opening | 2.5 | The topic, the method in one picture, regression and classification, the sales data |
| 1 | Linear models | 2.5 | OLS, multiple linear regression, quadratic regression |
| 2 | Decision tree | 3.5 | Support chatbot, splits and leaves, several inputs, spam filter, overfitting |
| 3 | Random forest | 2 | Average, vote, the error that averaging cannot remove |
| 4 | Gradient boosting | 5 | Trees on the errors, learning rate, early stopping, gradient descent in function space, spam filter |
| 5 | XGBoost, LightGBM, CatBoost | 2 | Who made them, what each one adds, fairly equal in accuracy |
| 6 | Results | 3.5 | M5, other applications, time series |
| 7 | Trees and neural networks | 1.5 | When to use which |

Chapters 0 to 5 are measured (2,181 words at 130 words per minute, about 17 minutes), 6 and 7 are estimated. Together about 22
minutes, so for a 20 minute talk something has to go.

---

## 0 · Opening

1. **Title.** Names the topic, the main paper and the libraries, and says what the talk covers.
2. **Gradient boosting in one picture.** The sales with a model of 1, 3, 10 and 100 trees. Second click: the order of the talk,
   linear models → decision tree (1984) → random forest (2001) → gradient boosting (2001). Breiman and Friedman are co-authors of
   the 1984 book; in 2001 Breiman published the random forest and Friedman gradient boosting.
3. **Regression and classification.** Regression predicts a number (week 50 → 98 thousand dollars), classification predicts a class
   (mail → spam). Third click: other tasks of both kinds.
4. **Sales data**, first one week, then all 104.

## 1 · Linear models

1. **OLS.** The line with the smallest sum of squared errors, the errors drawn in red. Too linear: 69 in week 50, really 98 and 111.
2. **Multiple linear regression.** Promotion as a second input gives two parallel lines, plus 7 in every week. Really it is plus 6 in
   most weeks and plus 30 before Christmas. Said in the notes: correlated inputs make the coefficients unstable.
3. **Quadratic regression.** 78 in week 50, but a parabola also goes up in January. Shapes are chosen by hand, and 57 inputs already
   give 1,653 quadratic terms.

## 2 · Decision tree

1. **Support chatbot.** A simple chatbot from the time before language models, next to its decision tree, written by hand.
2. **One split** after week 46, average 50 and 88. **Three splits, four leaves**: the weak start of the year and the end of the season.
3. **Several inputs.** The tree finds on its own that a promotion before Christmas is worth more, 92 without and 118 with one.
4. **Spam filter.** Splits on the dollar sign, "remove" and "hp". 11.5 percent of the test mails are wrong.
5. **Overfitting.** 52 leaves, one for every week. A tree from two other years differs in many weeks.

## 3 · Random forest

1. **Average of many trees.** 100 deep trees, each on its own random sample of the weeks, close to the true pattern.
2. **Vote of many trees.** A real spam mail without a dollar sign and without "remove", missed by the small tree. 89 of 100 trees
   say spam.
3. **What averaging cannot fix.** 100 trees with one split each make the same error, and the average keeps it. The trees are
   independent, no tree corrects another, so a forest needs many large trees.

## 4 · Gradient boosting

1. **Trees on the errors.** Start with the average, 55. Tree 1 is trained on the errors: −4 up to week 46, +34 after. Tree 2 is
   trained on the remaining errors: −7 up to week 11, +2 after.
2. **Learning rate.** 100 trees, each counted with 10 percent. For comparison the true pattern and the forest with one split per tree.
   Said in the notes: a normal forest with deep trees does about as well on this small example.
3. **Early stopping.** Trees with up to 8 leaves. The training error keeps falling, the error on 8 new years is lowest at 22 trees.
4. **Gradient descent in function space.** Left gradient descent on the parameters, right the same step on the prediction: for the
   squared loss the negative gradient is the error, and the next tree approximates it. Then the sentence from the CatBoost paper and
   Friedman's wording from 2001.
5. **Spam probability of one mail.** The mail from chapter 3, from 40 to 98 percent in 100 trees, with log loss.
6. **Spam filter compared.** One deep tree 8.6 percent wrong, random forest 3.8, gradient boosting 4.6. The forest has 23,289 leaves,
   boosting 387. Forest and boosting are close in accuracy, the difference is the size.

## 5 · XGBoost, LightGBM, CatBoost

1. **Three libraries for the same method**, one per click, each with a small tree that shows the order of the splits by default.

   | Library | From | Grows a tree | What its paper adds |
   |---|---|---|---|
   | XGBoost (2016) | University of Washington | level by level | a penalty for complex trees, and a system that scales to very large data |
   | LightGBM (2017) | Microsoft | the best leaf first | speed: skip most rows with a small error, bundle columns that are rarely used together |
   | CatBoost (2018) | Yandex | the same split on a whole level | categories (city, product) without preparing them by hand, and protection against leaking the target |

2. **Compared on the spam mails.** All three with default settings on ten random splits into training and test mails, one dot per run.
   On average 4.7, 4.4 and 4.4 percent wrong, and the runs of one library are much further apart (3.7 to 5.5) than the libraries.
   The message is Emir's: they are fairly equal. Said in the notes: published benchmarks disagree on the order, CatBoost is often a
   little ahead, so start with the one you know.

## 6 · Results (planned)

1. **M5, 2020.** Forecast 42,840 Walmart sales series for 28 days, 5,507 teams. 1st place: 220 LightGBM models, by an undergraduate
   student. 2nd: LightGBM, with a neural network for the trend. 3rd: 43 neural networks. Shown as a plain results table.
2. **Other applications** from the papers: Higgs events, insurance claims, malware, ad clicks, search ranking. What they have in
   common is data in tables.
3. **Time series.** The past becomes columns (sales yesterday, a week ago, weekday). A tree cannot predict values beyond the range
   it was trained on, so a trend needs extra care, for example predicting the change.

## 7 · Trees and neural networks (planned)

For tables gradient boosting is a strong and cheap first choice. For pictures, sound and text neural networks learn the features
themselves. On tables the difference is often small, and pretrained networks do very well on small tables. Closing: when to
start with which model.

---

## Decided (Emir, 24 December 2026)

- Say directly what the talk is about. No mystery, no question-and-answer style, no chapter slides (see Style).
- The examples: sales for regression, something entirely different for classification. No ice cream, no coffee.
- Order: OLS, multiple linear and quadratic regression with their problems, decision trees with simple chatbots as the way in,
  random forest and its limits, gradient boosting.
- Regression and classification are both shown from the decision tree on. The linear models are shown on sales only.
- The paper that calls gradient boosting gradient descent in function space is quoted (CatBoost paper, and Friedman 2001).
- Start simple and build in order. OLS may be called OLS.
- XGBoost, LightGBM and CatBoost appear as three libraries for the same method, with the message that they are fairly equal.
- M5 (Walmart) is the competition Emir meant when saying that boosting does well in challenges. The talk is not only about sales.

## Open decisions (Emir)

1. Emir's own sales prediction project: may it be told, and with which facts? It would fit into chapter 6.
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
| Spam filter, wrong on 1,534 test mails | Four leaves 11.5 %, one deep tree 8.6 % (226 leaves), random forest 3.8 % (100 trees, 23,289 leaves), boosting 4.6 % (100 trees with up to 4 leaves, rate 0.1, 387 leaves). `tools/spam_models.mjs` | Computed, own code, one split into training and test. Not a benchmark |
| The spam mail | money 6.0 %, free 4.3 %, your 4.3 %, you 3.4 % of its words; forest 89 of 100 votes; boosting 40 → 98 % | Computed, on the slides |
| The store | Made-up data, said on the slides; the models are real. Everything below: `tools/store_simulation.mjs` | Computed |
| Week 50 | Real 98 and 111, true pattern 98. OLS 69, quadratic 78, four leaves 92, forest 91, boosting 94 | Computed; 69 and 78 on the slides |
| Promotion | Multiple regression 7.4 in every week; true 6, and 30 in weeks 47 to 51; tree with depth 3 before Christmas 92 and 118 | Computed, on the slides |
| How each library grows a tree by default | XGBoost parameter docs (`grow_policy`: depthwise), LightGBM docs, Features (leaf-wise, best-first), CatBoost docs, Parameter tuning (symmetric trees, also in the paper: "oblivious decision trees") | Checked 24 December 2026, on the slides. All three can be set to other ways |
| XGBoost's penalty for complex trees | XGBoost paper, §2.1: number of leaves and size of the leaf values | Checked. By default only the second part is switched on, so say "can add" |
| Three libraries on the spam mails | XGBoost 3.2.0 4.70 %, LightGBM 4.7.0 4.41 %, CatBoost 1.2.10 4.43 % wrong, average of ten random splits, each library from 3.7 to 5.5 %. Default settings. `tools/library_models.py` | Computed, on the slides. On the split of the slide before (split 1) all three get 3.7 %, by chance the same |
| Quadratic terms for 57 inputs | 57 squares and 57 · 56 / 2 products = 1,653 | Computed, on the slides |
| Distance from the true pattern | OLS 7.3, quadratic 7.2, four leaves 3.5, deep tree 3.1, forest with one split per tree 4.6, forest of deep trees 2.4, boosting (rate 0.1, 100 trees) 2.3 | Computed, in the notes in words |
| Early stopping | Lowest error on 416 new weeks 4.69 at 22 trees, 5.24 at 200; training error 4.09 and 3.33 | Computed, on the slides |

Say it fairly: a normal random forest uses deep trees and does as well as boosting, on the sales (2.4 against 2.3) and on the spam
mails (3.8 against 4.6 percent). The advantage of boosting here is the much smaller model. The comparison with one split per tree
only shows what averaging cannot fix.
