# Story: Gradient Boosting (draft)

Nothing here is decided. The proposal comes from Claude (24 Dec 2026) and answers Emir's brief.

## Emir's brief, in his words

> i want a repository for gradient_boosting, its going to be a presentation that follows the html principle [...] last
> presentation was: yolo, contrary to rcnn; now we should do: gradient boosting, contrary to random forest and neural
> networks? i think we should focus on time series and classification? i am not sure, i always see gdbt as a very capable
> idea between linear predictors and traditional machine learning and neural networks, being able to do nonlinear tasks
> aswell. and also from experience i know that gradient boosting has shown to be very capable in sales prediction, we could
> mention that? what do you think

## Proposal

**One sentence:** a random forest asks many trees independently and averages; gradient boosting asks them one after
another, and each new tree learns what the others still get wrong.

- **Main contrast: random forest.** Same building block (the tree), opposite way to combine them. This is the R-CNN
  versus YOLO of this talk.
- **Neural networks: one late chapter**, not a second main opponent. The link: both follow a gradient downhill. A network
  moves its weights; boosting adds another tree.
- **Running example: daily sales of one shop** (illustrative data: weekday, promotion, holiday, temperature). Errors are
  visible as gaps between curve and points, so boosting can be seen working.
- **Classification: one step, not a second theme.** Same algorithm, other loss. This is also where the word "gradient"
  gets its meaning.
- **Time series: the application**, with its trap, not a general survey of forecasting.

| Chapter | What it shows | The problem it leaves |
|---|---|---|
| Opening | A sales curve with a promotion spike: what do we sell tomorrow? | |
| Ask a line | Linear model | A promotion works differently on a Saturday: interactions must be built by hand |
| Ask one tree | Splits find interactions by themselves | Shallow is too coarse, deep memorises the noise |
| Ask many trees at once | Random forest: bootstrap, random features, average | Averaging calms the noise, but an error that all trees share stays |
| Ask them one after another | Fit the residuals, small steps (learning rate), when to stop. Then: residual = negative gradient of the squared loss, so any loss works, and classification follows | It can overfit if it never stops, and it needs a table |
| Turn time into a table | Lags, calendar, promotions as columns; split by time, not at random. M5: Walmart sales, won with LightGBM | A tree cannot predict beyond the target values it has seen: a growing trend needs differences or a detrended target |
| And neural networks? | Tables versus pictures, text and sound; the open dispute on tabular data | |
| Closing | Back to the sales curve: which model would you pick? | |

**A refinement of "between linear models and neural networks":** boosted trees are themselves traditional machine learning.
Linear models, forests and boosted trees all work on a table with given features; what grows is how flexible they are.
Neural networks differ in another way: they learn the features from raw data. "In between" is a good spoken image, but
not a strict ranking.

## Open decisions (Emir)

1. Main paper: Friedman 2001 (the idea, matches the title) or Chen and Guestrin 2016, XGBoost (the system everybody
   uses). Proposal: Friedman as the paper, XGBoost and LightGBM as "who builds it today".
2. Is sales the running example, and may Emir's own experience with sales prediction be told (which project, what may be
   shown)?
3. Length of the talk.
4. Colour code.

## Sources and fact register

| Claim | Source | Status |
|---|---|---|
| Gradient boosting machine | Friedman, Annals of Statistics 29(5), 2001, 1189–1232 | Read the paper before quoting |
| XGBoost | Chen, Guestrin, KDD 2016, arXiv:1603.02754 | Read before quoting |
| M5: 42,840 series of Walmart unit sales; the winning entry used LightGBM models | Makridakis et al., IJF 38(4), 2022, 1346–1364; [arXiv:2310.13029](https://arxiv.org/html/2310.13029v1), [PMC9232271](https://pmc.ncbi.nlm.nih.gov/articles/PMC9232271) | Seen in search results only; confirm in the papers |
| Trees beat deep networks on medium-sized tables | Grinsztajn et al., 2022 | Seen in secondary sources only; read the paper |
| Counter-evidence: tabular foundation models and simple networks beat boosted trees | [arXiv:2402.03970](https://arxiv.org/html/2402.03970v3); TabPFN, [Nature 637, 2025](https://pubmed.ncbi.nlm.nih.gov/39780007/); TabPFN-2.5, [arXiv:2511.08667](https://arxiv.org/abs/2511.08667v2) (the developers' own claim) | Confirm in the papers. Do not say "boosting always wins on tables" |
