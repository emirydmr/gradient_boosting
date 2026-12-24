# Gradient Boosting: small trees, one after another

**Talk:** fall 2026 seminar, Emir. Target: about 20 minutes of speech, presented from the browser deck in
[presentation/web/](presentation/web/). Slides and notes in English. Scene list and spoken text:
[TalkScript_GradientBoosting.md](TalkScript_GradientBoosting.md).
**Main paper:** Friedman, *Greedy Function Approximation: A Gradient Boosting Machine*, Annals of Statistics 2001
([paper/](paper/Friedman_2001_GradientBoostingMachine.pdf)).
**Status:** chapters 0 to 4 are built, chapters 5 to 7 are planned here.

## The idea in one paragraph

Gradient boosting builds a strong model from small decision trees. The first tree gives a rough prediction, the second tree is
trained on its errors, the third on the errors that remain, and all of them are added up. The talk says this on the second slide
and then goes there model by model: a straight line (OLS, logistic regression) is too stiff, a single decision tree can follow
the data but overfits, a random forest averages many independent trees and removes the random errors, and gradient boosting trains
the trees one after another, so that errors shared by all trees can be corrected too. Regression and classification are shown side
by side for every model. The second part covers the libraries people use (XGBoost, LightGBM, CatBoost), where gradient boosting
does well, with the Walmart sales competition M5 as the main example, and when a neural network is the better choice.

## The thread: one model fixes the weakness of the one before

| Chapter | Model | Regression | Classification | What it cannot do |
|---|---|---|---|---|
| 1 Linear models | OLS, logistic regression | a straight line | a straight decision boundary | curves and corners: it underfits |
| 2 Decision tree | one tree (CART, 1984) | average per leaf | majority per leaf | a deep tree overfits and changes with the data |
| 3 Random forest | many independent trees (Breiman, 2001) | average of the trees | vote of the trees | an error that all trees share stays |
| 4 Gradient boosting | many trees in sequence (Friedman, 2001) | adds corrections to the average | moves the probability | needs a learning rate and early stopping |
| 5 XGBoost, LightGBM, CatBoost | the same method as a library | | | |
| 6 Results | M5 and other applications | sales, prices | fraud, physics events | trends beyond the training data |
| 7 Trees and neural networks | | tables | pictures, sound, text | |

## Style (Emir)

The YOLO talk is the model: [Story_YOLO.md](../you_only_look_once/Story_YOLO.md) and its talk script.

- Say what the talk is about at the start. No riddles, no withheld answers, no puzzle as a hook.
- No pairs of a short question and a short answer, no slogans, neither on slides nor in the notes. Full, casual sentences.
- Use the real terms: OLS, split, leaf, overfitting, learning rate, early stopping. Name papers, people and years.
- No chapter slides. The name of the method stands on its slides, top right.
- Start simple, one picture per slide, build in the order of the talk.

## The example

One made-up ice cream shop, labelled as made up on the slides, with two data sets in the same place on the stage:

- **Regression:** 40 days, temperature to the right, ice creams sold upwards. Sales rise with the temperature and drop above
  about 30 degrees. The model is a line on the chart. Every model is asked for 27 degrees (true pattern: 171).
- **Classification:** 80 guests, temperature to the right, time of day upwards, pink cone or brown cup. Ice cream when it is warm
  and after lunch, coffee otherwise, and about one guest in fifteen orders something unusual. The model is the coloured area.
  Every model is asked for a new guest at 33 degrees, 11:00.

Charts: `L.ice` and `L.guests` in `js/lib.js`. Data and models: `js/shop.js`. The numbers for the notes:
`node presentation/web/tools/shop_simulation.mjs`.

## Colour code

| Colour | Meaning, on every slide |
|---|---|
| Black dots | The data |
| Slate | Linear models |
| Blue | Decision tree and random forest |
| Orange | Gradient boosting |
| Green | The true pattern |
| Red | Errors |
| Pink cone, brown cup | The two classes, ice cream and coffee |
| Purple | Neural networks |

## Timeline

| # | Chapter | Minutes of speech | Content |
|---|---|---|---|
| 0 | Opening | 3 | The topic, the method in one picture, regression and classification, the two data sets |
| 1 | Linear models | 1.5 | OLS, logistic regression |
| 2 | Decision tree | 2 | Splits and leaves, classification tree, overfitting |
| 3 | Random forest | 1.5 | Average, vote, the error that averaging cannot remove |
| 4 | Gradient boosting | 4.5 | Trees on the errors, learning rate, early stopping, classification, the gradient |
| 5 | XGBoost, LightGBM, CatBoost | 2 | Who made them, what each one adds, fairly equal in accuracy |
| 6 | Results | 3.5 | M5, other applications, time series |
| 7 | Trees and neural networks | 1.5 | When to use which |

---

## 0 · Opening

1. **Title.** Names the topic, the main paper and the libraries, and says what the talk covers.
2. **Gradient boosting in one picture.** The regression data with a model of 1, 2, 5 and 30 trees. Second click: the order of the
   talk, OLS → decision tree (1984) → random forest (2001) → gradient boosting (2001). Breiman and Friedman are co-authors of the
   1984 book; in 2001 Breiman published the random forest and Friedman gradient boosting.
3. **Regression and classification.** Regression predicts a number (24° → 132 ice creams), classification predicts a class
   (28°, 15:00 → ice cream). Third click: other tasks of both kinds.
4. **Regression data**, first one day, then all 40. **Classification data**, first one guest, then all 80.

## 1 · Linear models

1. **OLS.** The line with the smallest sum of squared errors, the errors drawn in red. 127 ice creams at 27 degrees. The pattern
   is curved, so the line underfits.
2. **Logistic regression.** A straight decision boundary. The new guest gets ice cream, and 12 of the 80 guests are on the wrong side.

## 2 · Decision tree

1. **One split** at 22 degrees, average 40 and 147. **Three splits, four leaves**: the tree finds the drop above 33 degrees.
2. **Classification tree.** Splits at 21 degrees and 12:30, the majority per leaf. The new guest gets coffee.
3. **Overfitting.** 40 days, 40 leaves. A tree from 40 other days looks quite different.

## 3 · Random forest

1. **Average of many trees.** 100 deep trees, each on its own random sample of the days, close to the true pattern.
2. **Classification.** The trees vote, 97 for coffee and 3 for ice cream.
3. **What averaging cannot fix.** 100 trees with one split each. None of them can go up and down again, so the average cannot either.

## 4 · Gradient boosting

1. **Trees on the errors.** Start with the average, 88. Tree 1 is trained on the errors: −48 below 22 degrees, +59 above. Tree 2 is
   trained on the remaining errors: −48 above 33 degrees. Two trees with one split each already go up and down again.
2. **Learning rate.** 100 trees, each counted with 10 percent. For comparison the true pattern and the forest with one split per tree.
   Said in the notes: a normal forest with deep trees does about as well on this small example.
3. **Early stopping.** The training error keeps falling, the error on 400 new days is lowest at 106 trees and then rises slowly.
4. **Classification.** The probability of ice cream for the new guest goes from 33 to 65 to 21 percent with two trees.
5. **The gradient** (planned). For the squared loss the error, real minus predicted, is the negative gradient of the loss, so each tree is
   one step of gradient descent. With another loss the same algorithm solves another task; log loss gives the classification of
   the slide before. The one formula of the talk: F_new = F_old + ν · tree.

## 5 · XGBoost, LightGBM, CatBoost (planned)

| Library | From | What its paper adds |
|---|---|---|
| XGBoost (2016) | University of Washington | a penalty for complicated trees, and a system that scales to very large data |
| LightGBM (2017) | Microsoft | speed: skip most rows with a small error, bundle columns that are rarely used together |
| CatBoost (2018) | Yandex | categories (shop, city, product) without preparing them by hand, and protection against leaking the target |

All three implement the method of chapter 4. In accuracy they are fairly equal (Emir): the order changes with the benchmark, so the
choice depends on the data and on what you know. The slide shows no benchmark numbers, only the message and the sources.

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
- Regression and classification are both shown for every model.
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
| The shop | Made-up data, said on the slides; the models are real. Everything below: `node presentation/web/tools/shop_simulation.mjs` | Computed |
| At 27 degrees | OLS 127, tree with four leaves 157, forest 171, boosting 167, true pattern 171 | Computed; 127 on the slides |
| Guest at 33 degrees, 11:00 | Logistic regression ice cream, tree coffee, forest 97 to 3 for coffee, boosting 33 → 65 → 21 % ice cream | Computed, on the slides |
| Wrong of the 80 guests | Logistic regression 12, tree 5, boosting with two trees 5; these 5 are the unusual guests | Computed; 12 on the slides |
| Distance from the true pattern, regression | OLS 21.7, forest with one split per tree 17.7, boosting (rate 0.1, 100 trees) 7.7, forest of deep trees 6.4 | Computed, in the notes in words |
| Early stopping | Lowest error on 400 new days 13.9 at 106 trees, 14.8 at 600; training error 8.1 and 5.5 | Computed, on the slides |

Say it fairly: a normal random forest uses deep trees and does as well as boosting here (6.4 against 7.7). The comparison with
one split per tree only shows what averaging cannot fix.
