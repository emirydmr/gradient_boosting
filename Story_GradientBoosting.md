# Gradient Boosting: ask what is still wrong

**Status:** story draft of 24 December 2026, for Emir to change. Nothing is built yet.
**Talk:** fall 2026 seminar, Emir. Target: about 20 minutes of speech, browser deck, slides and notes in English.
**Main paper:** Friedman, *Greedy Function Approximation: A Gradient Boosting Machine*, Annals of Statistics 2001
([paper/](paper/Friedman_2001_GradientBoostingMachine.pdf)).

## The idea in one paragraph

In 2020, 5,507 teams tried to forecast Walmart's sales. An undergraduate student won, and almost all of the best 50 teams
used the same method. This talk builds that method from nothing, on the sales of one small shop. A line is too stiff. One
tree bends, but it is either too coarse or it memorises the noise. A random forest asks many trees **at the same time** and
averages: the noise goes away, but a mistake that all trees make stays. Gradient boosting asks them **one after another**,
and each new tree only learns what is still wrong. Then comes the trick in the name: "what is still wrong" is a gradient,
so the same machine works for any loss: it forecasts sales, sorts physics events and ranks search results. At the end we go back to Walmart, where the second and
third place show what trees cannot do and where neural networks come in.

## The thread: how do you combine weak answers?

| Chapter | Who answers | How | What is still wrong |
|---|---|---|---|
| 1 Ask a line | one straight line | add up fixed effects | a promotion works differently on a Saturday |
| 2 Ask one tree | one tree | yes/no questions | too coarse, or it memorises the noise |
| 3 Ask many at once | random forest | independent trees, average | a mistake that all trees share |
| 4 Ask one after another | gradient boosting | each tree fits the remaining error | when do we stop? |
| 5 Ask any question | the same machine, another loss | follow the gradient | data has to be a table |
| 6 Ask about tomorrow | boosting on time series | the past becomes columns | beyond the known range a tree is flat |
| 7 Ask someone else? | neural networks | learn the columns themselves | nobody wins everywhere |

## Why this order

| Principle | In this talk |
|---|---|
| Start with a puzzle | How does one student beat thousands of teams? |
| One running example | **The shop**: daily sales with weekday, promotion, temperature and holiday (made-up data, labelled) |
| Each chapter ends with a problem | The last column of the table above |
| One main contrast | Random forest and boosting use the *same* small trees; only the way of asking changes. This is the R-CNN versus YOLO of this talk |
| The ending returns to the hook | Places 1, 2 and 3 of the competition are the three lessons of the talk |

## Colour code (proposal)

| Colour | Meaning, on every slide |
|---|---|
| Black dots | The data: what the shop really sold |
| Green | The true pattern, where we show it |
| Blue | The forest: many at once, average |
| Orange | Boosting: the next tree and its correction |
| Red | The error that is left |
| Purple | Neural networks |

## Timeline

| # | Chapter | Minutes | The question it answers |
|---|---|---|---|
| 0 | Opening | 1 | How does one student beat thousands of teams? |
| 1 | Ask a line | 1.5 | Why is adding up effects not enough? |
| 2 | Ask one tree | 2.5 | How does a tree find patterns by itself, and why can't we trust one? |
| 3 | Ask many at once | 2.5 | What does averaging repair, and what not? |
| 4 | Ask one after another | 4.5 | How can weak trees become a strong model? |
| 5 | Ask any question | 4 | Where is the gradient, and what else can the same machine do? |
| 6 | Ask about tomorrow | 2.5 | How does a time series become a table, and where does that break? |
| 7 | Ask someone else? | 2 | When would you take a neural network? |

---

## 0 · Opening

1. **The puzzle.** Walmart, 42,840 sales series, 5,507 teams, 28 days to forecast. The winner: a senior undergraduate
   student, 22.4 % better than the best benchmark. What did they use? We do not say it yet.
2. **Our shop.** One small shop, one curve: weekends up, a promotion spike, a holiday at zero. What do we sell tomorrow?

## 1 · Ask a line

**Add up the effects.** Saturday +45, promotion +15: a linear model gives each its number. But in our shop a promotion on a
Saturday brings much more than on a Tuesday. The line has one number for "promotion" and is wrong on both days. We could
build a column "promotion and weekend" by hand, but who finds all such pairs?

## 2 · Ask one tree

1. **Yes/no questions.** Weekend? Promotion? The tree splits the days into boxes, and every box predicts its average. The
   pair "promotion on a weekend" is found without help.
2. **Too coarse or too nervous.** Depth 2: four boxes, too simple. Full depth: a box for almost every day, the noise
   included. Animation: shake the data a little, and the deep tree looks completely different.

## 3 · Ask many at once

1. **Random forest.** Many deep trees, each on its own random sample of days, all at the same time. Average them: the
   jumpy curves become one calm curve.
2. **What averaging cannot repair.** Take small trees instead. Each is wrong in a similar way, and the average of 200
   similar mistakes is still that mistake. Nobody told tree 200 what the first 199 got wrong.

## 4 · Ask one after another

The centre of the talk, one long scene.

1. **Tree 1** predicts. The gaps to the real points turn red: this is what is still wrong.
2. **The red gaps become the new target.** Tree 2 does not learn sales, it learns the gaps. Add it, and the gaps shrink.
   Tree 3, tree 10, tree 100: the curve bends into place.
3. **Same small trees, two ways of asking.** Left the forest, right boosting, both with 200 trees of depth 2. Left the
   error stays, right it falls.
4. **Small steps.** Take only 10 % of every correction (learning rate). With full steps it learns fast and soon starts
   learning noise.
5. **When to stop.** The error on unseen days falls, then rises again. A forest does not get worse with more trees;
   boosting can.

## 5 · Ask any question

1. **Where is the gradient?** The gap, real minus predicted, is exactly the direction in which the squared loss falls
   fastest. So each tree is one step downhill. A neural network moves its weights; boosting adds a tree. The one formula of
   the talk: F_new = F_old + ν · tree.
2. **Change the loss, keep the machine.** We leave the shop for a moment: a particle detector records an event, signal or
   background? Log loss instead of squared loss, the gap becomes "truth minus probability", and that is classification.
3. **One machine, many jobs.** Three questions, one method, only the loss changes. *How much?* Store sales. *Yes or no?*
   Higgs events, malware, insurance claims, ad clicks. *In which order?* Search results. What they share is not the
   topic but the shape of the data: a table.
4. **Three frameworks, one idea.** XGBoost, LightGBM and CatBoost all do what we just built. Each came with its own strength:

   | Framework | From | What its paper adds |
   |---|---|---|
   | XGBoost (2016) | University of Washington | a penalty for complicated trees, and a system that scales to very large data |
   | LightGBM (2017) | Microsoft | speed: skip most rows with a small error, bundle columns that are rarely used together |
   | CatBoost (2018) | Yandex | categories (shop, city, product) without preparing them by hand, and protection against leaking the target |

   **Our message: in accuracy they are fairly equal.** The order changes with the benchmark, so choose by your data and by
   what you know, not by the name. Numbers stay out of the slide, only the message and the sources. In 2015, before the
   other two had a paper, 17 of the 29 winning solutions on Kaggle's blog used XGBoost; at Walmart in 2020 it was LightGBM.

## 6 · Ask about tomorrow

Time series is one application among many. We take it because it leads back to Walmart and shows a real limit of trees.

1. **Turn time into a table.** A tree knows no "yesterday". So we write it into columns: sales yesterday, sales a week ago,
   weekday, promotion. And we test on the future, never on random days.
2. **The trap.** The shop grows every year. Beyond the last known day, a tree just continues flat: there is no box for a
   value it has never seen. Repair: predict the change, or let another model handle the trend.
3. **Emir's own experience with sales prediction** (open: what may be told?).

## 7 · Ask someone else?

1. **Back to Walmart: the podium.**
   - 1st: 220 LightGBM models, each series the average of six, with a loss made for sales with many zeros (chapter 5).
   - 2nd: LightGBM too, but a *neural network* corrects the trend (the trap of chapter 6).
   - 3rd: only neural networks, 43 of them.
2. **Tables or raw data?** Pictures, sound and text have no useful columns: networks learn them. For tables, boosting is
   the strong and cheap first choice, but not the automatic winner: new pretrained networks do very well on small tables.
3. **Closing:** a forest asks many times. Boosting asks what is still wrong.

---

## What changed from the first idea

- **"Between linear models and neural networks"** stays as a spoken picture, not as a ranking: boosted trees are classic
  machine learning. The real difference to networks is who makes the columns.
- **Classification** is one step in chapter 5, not a second theme.
- **Time series** is one chapter with one trap, not a survey of forecasting.
- **Not only sales** (Emir): Walmart is the hook and the shop explains the method, but the talk shows boosting as a general
  tool. Chapter 5 carries the other applications.
- **Chapter titles**: the "Ask ..." pattern is a working title. Emir does not need it; free to change later.

## Decided (Emir, 24 December 2026)

- XGBoost, LightGBM and CatBoost appear as three frameworks for the same idea, with the message that they are fairly equal.
- Walmart (M5) is the hook. M5 is also the competition Emir meant when saying that boosting does well in challenges.

## Open decisions (Emir)

1. Emir's own sales prediction project: may it be told, and with which facts? Without it, chapter 6 works too.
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
| The shop | Made-up data; label "illustrative" on every slide | |
| Error on the shop (RMSE against the true pattern, mean of 8 runs): 200 trees of depth 2 as a forest 13.9; boosted with ν = 0.1: 4.2 after 100 trees, 5.2 after 200, 6.4 after 400; with ν = 1: 6.9 after 10 trees, 12.4 after 400; forest of full trees 6.2; one tree of depth 2 16.1, full 15.6 | Computed: `node presentation/web/tools/shop_simulation.mjs` | Rough check of the story; recompute with the final shop data |

Say it fairly: a normal random forest uses deep trees and does well (6.2). The comparison with small trees shows the
*idea*, not that forests are bad.
