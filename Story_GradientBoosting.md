# Gradient Boosting: ask what is still wrong

**Status:** story draft of 24 December 2026, for Emir to change. Built so far: the opening, chapters 1 to 3, and a first version of chapter 4 that is
still too complicated (see Decided).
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
| 1 Ask a line | OLS, logistic regression | one straight line, one straight border | a line cannot bend and has no corners |
| 2 Ask one tree | one tree | yes/no questions; the average or the majority answers | too coarse, or it memorises the noise |
| 3 Ask many at once | random forest | independent trees; average or vote | a mistake that all trees share |
| 4 Ask one after another | gradient boosting | each tree fits the remaining error | when do we stop? |
| 5 Ask any question | the same machine, another loss | follow the gradient | data has to be a table |
| 6 Ask about tomorrow | boosting on time series | the past becomes columns | beyond the known range a tree is flat |
| 7 Ask someone else? | neural networks | learn the columns themselves | nobody wins everywhere |

## Why this order

| Principle | In this talk |
|---|---|
| Start with a puzzle | How does one student beat thousands of teams? |
| One running example | **The ice cream shop** (made-up data, labelled) with two questions: *how many ice creams?* and *ice cream or coffee?* More columns come later, when they are needed |
| Regression and classification side by side | Every method answers both questions, first the number, then the class |
| Each chapter ends with a problem | The last column of the table above |
| One main contrast | Random forest and boosting use the *same* small trees; only the way of asking changes. This is the R-CNN versus YOLO of this talk |
| The ending returns to the hook | Places 1, 2 and 3 of the competition are the three lessons of the talk |

## Colour code (proposal)

| Colour | Meaning, on every slide |
|---|---|
| Black dots | The data: what the shop really sold |
| Green | The true pattern, where we show it |
| Slate | The straight line (OLS) and the straight border (logistic regression) |
| Pink cone, brown cup | The two classes: ice cream and coffee, always with their own shape as well |
| Blue | A tree on its own, and the forest: many at once, average |
| Orange | Boosting: the next tree and its correction |
| Red | The error that is left |
| Purple | Neural networks |

## Timeline

| # | Chapter | Minutes | The question it answers |
|---|---|---|---|
| 0 | Opening | 2.5 | How does one student beat thousands of teams? What are regression and classification? |
| 1 | Ask a line | 1.5 | Why is straight not enough? |
| 2 | Ask one tree | 2.5 | How does a tree find patterns by itself, and why can't we trust one? |
| 3 | Ask many at once | 2 | What does averaging repair, and what not? |
| 4 | Ask one after another | 4.5 | How can weak trees become a strong model? |
| 5 | Ask any question | 4 | Where is the gradient, and what else can the same machine do? |
| 6 | Ask about tomorrow | 2.5 | How does a time series become a table, and where does that break? |
| 7 | Ask someone else? | 2 | When would you take a neural network? |

---

## 0 · Opening

1. **The puzzle.** "How much will Walmart sell in the next 28 days?" 5,507 dots, one per team; one of them wins, an
   undergraduate student. What did they use? We do not say it yet. The other numbers (42,840 series, 22.4 %) wait for the end.
2. **Two kinds of questions.** We leave Walmart and take one ice cream shop. *How many ice creams?* is a number: regression.
   *Ice cream or coffee?* is a class: classification. Then everyday examples of both, so it is not only about sales.
3. **Regression.** One day is one dot, then forty days. Tomorrow it is 27 degrees: how many?
4. **Classification.** One guest is one icon, then eighty guests. A new guest at 33 degrees, 11:00: ice cream or coffee?

## Two simple pictures (opening to chapter 3)

Two charts in the same place, temperature always to the right. For the number: ice creams upwards, one dot per day, the model
is a line. For the class: time of day upwards, one icon per guest, the model is the coloured area. The same day (27 degrees)
and the same guest (33 degrees, 11:00) are asked again and again. Charts: `L.ice` and `L.guests` in `js/lib.js`; data and
models: `js/shop.js`.

The pattern behind the guests: ice cream when it is warm **and** after lunch, otherwise coffee. That is a corner, easy for two
questions of a tree and impossible for a straight border. About one guest in fifteen wants the other thing.

## 1 · Ask a line

1. **OLS.** The line with the smallest squared gaps, the gaps drawn as red sticks (they come back in chapter 4). It says 127.
   Around 27 degrees most days are higher, and when it is too hot, people stay at home. A line cannot bend.
2. **A straight border.** Logistic regression for the class. For our guest it says ice cream, and it is wrong about 12 of the
   80 guests: a line has no corners.

## 2 · Ask one tree

1. **One question.** "Over 22 degrees?" On each side the tree answers with the average.
2. **Two more questions.** Now it finds by itself that above 33 degrees sales drop.
3. **The same for classes.** "Over 21 degrees?", then "After 12:30?" In each box the majority decides. Our guest gets a coffee.
4. **Too many questions.** Forty days, forty answers: learned by heart. Forty other days give a completely different tree.

## 3 · Ask many at once

1. **The average is calm.** A hundred trees, each on its own random mix of days. Single trees are nervous, their average
   comes close to the true pattern.
2. **The vote.** For classes the trees vote: 97 say coffee, 3 say ice cream. The vote also shows how sure the forest is.
3. **The same mistake.** A hundred tiny trees with one question each: none can see that it gets too hot, so the average
   cannot either. Tree 100 does not know what the first 99 got wrong. What if it did?

## 4 · Ask one after another

The centre of the talk. Built in `js/scenes-4-boost.js`; every tree and number is computed from the shop in `js/shop.js`.

1. **Tree 1 and its gaps.** Six summer weeks of the shop. The tree asks "Weekend?", then "Promotion?" or "Holiday?". The
   gaps to the real points turn red: this is what is still wrong.
2. **The gaps become the new target.** They drop onto their own zero line. Tree 2 never sees the sales, only the gaps, and
   asks about the heat, because tree 1 had no question left for it. Add it, and the gaps shrink.
3. **Tree 3** finds the late week. **Tree 4** asks "After the 14th?". The date has no effect in this shop: the tree learns
   noise, and on one holiday the prediction even falls below zero.
4. **Small steps, and when to stop.** Tested on the next year. Full steps are best after 3 trees and then get worse. With
   10 % of every step (learning rate) the error ends lower, and there is a point to stop: 82 trees.
5. **The same small trees, two ways of asking.** Left the forest, right boosting, 100 trees of depth 2 each, against the
   true pattern. The forest stops improving after a few trees. Second click, to be fair: a usual forest grows deep trees.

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

- **Start simple, build in order.** The first version of chapter 4 opened with six weeks, five columns and a two-level tree:
  too complicated. Chapters 1 to 3 now use one input and one picture. Proposal: rebuild chapter 4 on the same pictures.
- **A gentle opening** that introduces regression and classification. The talk shows both all the way through, so the new
  chapter 4 needs both as well: boosting on the gaps (number), then on the chance of ice cream (class).
- **OLS** may be called OLS on the slides and in the notes.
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
| The shop | Made-up data, said on the slides. The settings were chosen so that every correction is easy to see; the models are real | |
| The day and the guest we ask about | 27 degrees: OLS says 127. Guest at 33 degrees, 11:00: logistic regression says ice cream, the tree coffee, the forest coffee with 97 to 3 votes. Computed, same script | On the slides |
| Wrong about the 80 guests | Logistic regression 12, tree with two questions 5 (these 5 are the unusual guests). Computed, same script | On the slides (12) |
| Average gap on year one after 1, 2, 3, 4 trees with full steps | 15.2, 12.9, 11.9, 11.7 items per day. Computed: `node presentation/web/tools/shop_simulation.mjs` | On the slides |
| Average gap on year two (unseen) | Full steps: lowest 11.4 after 3 trees, 13.1 after 300. Steps of 10 %: lowest 10.5 after 82, 10.8 after 300. Pure noise: 10.0. Computed, same script | On the slides |
| Distance from the true pattern, 100 trees | Forest of depth 2: 10.8 (10.2 to 11.5 with other settings); boosting of depth 2, 10 % steps: 3.1; forest of full trees: 5.1 (4.4 to 5.9). Computed, same script | On the slides |

Say it fairly: a normal random forest uses deep trees and does well (5.1). The comparison with small trees shows the
*idea*, not that forests are bad.
