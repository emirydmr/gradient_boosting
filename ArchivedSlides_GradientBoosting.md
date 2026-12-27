# Archived slides: Gradient Boosting

Slides that are no longer in the talk, with their speaker notes. They are not in the deck, the control tab or the upload export. Their code is in
`presentation/web/archive/`. To look at them, start `Present.command` and open http://127.0.0.1:8793/archive.html (same keys as the deck);
one slide directly: http://127.0.0.1:8793/archive.html#/forest-vote.

To bring a slide back, move its scene from `presentation/web/archive/` into a `js/scenes-*.js` file and its section below into
`TalkScript_GradientBoosting.md`.

## Opening

### Agenda
<!-- scene: agenda -->

Quick roadmap: where gradient boosting is used, why it's so strong on tables, who built it, and then how it works.

### Regression and classification
<!-- scene: opening-tasks -->

All the models today work for two kinds of tasks. In regression the model predicts a number, and my example for that is sales, so how much a store sells in a given week. In classification the model predicts a class, and my example is a spam filter, so a mail is either spam or not.

▶ Other regression tasks are house prices, delivery times or electricity demand. Other classification tasks are payment fraud, medical diagnosis, or whether a customer is about to leave.

### Weekly sales
<!-- scene: opening-sales -->

To be able to draw the models, I start with only one feature, the week of the year. This dot is week fifty, shortly before Christmas, and the store sold for ninety-eight thousand dollars.

▶ And these are two years, a hundred and four weeks. January is weak, there's a small dip in summer, and before Christmas sales almost double.

## Gradient boosting

### Early stopping
<!-- scene: boost-early-stopping -->

Boosting can overfit too, if we add too many trees. At the top you see some of the trees the model really built, the first one, the twenty-fifth, and so on. They're slightly bigger now, with up to eight leaves. The error on the training data keeps falling with every tree.

▶ On new data the error falls at first, and then it slowly rises again. The later trees only learn the noise. So you keep some data aside, watch this curve, stop at the lowest point, and don't use the trees after it. That's called early stopping. A random forest doesn't need this, because more trees don't make it overfit.

### Gradient descent in function space
<!-- scene: boost-gradient -->

Now to the name. You know gradient descent from neural networks. The loss depends on the parameters, and in every step we move the parameters a bit in the direction where the loss goes down.

▶ Gradient boosting does the same, but it moves the prediction itself instead of parameters. For every data point we calculate in which direction the prediction has to go so that the loss goes down. For the squared loss that's exactly the error, real minus predicted, so the red lines from before, and in the libraries the histograms contain these gradients. The next tree approximates these directions, and adding the tree is one step of gradient descent.

▶ The CatBoost paper says it in one sentence: gradient boosting is essentially a process of constructing an ensemble predictor by performing gradient descent in a functional space. And Friedman already described it like that in 2001, as numerical optimization in function space, rather than parameter space. It also means that we can use any loss we can differentiate, and that's how the same method does classification.

### Spam probability of one mail
<!-- scene: boost-spam -->

For the spam filter we use the log loss, and the trees move a probability. This is the spam mail from before. It starts at forty percent, because that's the share of spam in the training data. Every tree moves it a little, and after a hundred trees the model says ninety-eight percent spam.

## Linear models

### OLS
<!-- scene: line-ols -->

The first model everybody tries is a straight line, fitted with OLS, ordinary least squares. The red lines are the errors, the distance between each week and the line. OLS squares them, adds them up, and picks the line where this sum is the smallest. b zero is where the line starts, about thirty-eight thousand dollars, and b one says that every week adds about six hundred and thirty dollars. The standard error next to it tells us how uncertain a coefficient is. And the residual standard error is the typical distance between the real sales and the line, about eleven thousand dollars.

▶ For our data it's too linear. In week fifty it predicts sixty-nine, and the store really sold ninety-eight and a hundred and eleven, so it's off by around thirty and forty, much more than the typical error. The line goes up a little over the year, and the Christmas weeks just disappear in it.

### Multiple linear regression
<!-- scene: line-multiple -->

The next step is multiple linear regression, so we add more inputs. Here I added weeks with a promotion, in teal. The model gets one more coefficient, b two, for the promotion. It's seven point four with a standard error of two point five, and what comes out is two parallel lines.

▶ That's the problem with it. The effects are only added up, so a promotion is worth plus seven point four in every week of the year. In reality it's plus six in most weeks and plus thirty in the marked weeks before Christmas. You can add such a combination by hand, but then you have to know it before.

### Quadratic regression
<!-- scene: line-quadratic -->

We can also bend the line by adding week squared, that's quadratic regression. It's still least squares, only with one more column. b two is positive, so the curve bends upwards. b one is negative now, but both columns contain the week, so you can only read the two together.

▶ It's a bit better, seventy-eight in week fifty. But a parabola only has one bend, and it's symmetric, so to get higher in December it also has to go up in January, which is the weakest month.

▶ You can go on with higher powers, but you always have to choose the shape by hand. And it gets out of control with many inputs. The spam data I'll show you later has fifty-seven inputs, and that's already more than sixteen hundred quadratic terms.

### Multiple linear regression with many features
<!-- scene: line-features -->

Now back to all the features from before. It would be nice to put every feature into the regression that has a significant effect, but that doesn't work so easily. Many of them say almost the same thing. If I know the week, I also know the month, and the red numbers show how strongly they're correlated.

▶ With correlated features the regression can't tell which one the effect belongs to, so the coefficients get unstable. With all features, the week and the promotion have a standard error almost as large as the coefficient itself, so they don't look significant. If I keep only one of each group, the coefficient for the days to Christmas goes from minus seven to minus sixteen dollars, and its standard error is only a third. In a textbook example with credit data, one similar input makes the standard error even twelve times larger. So you leave features out, and the information in them is lost.

## Decision tree

### One split
<!-- scene: tree-split -->

Back to the sales. The algorithm goes through all possible weeks and takes the split that reduces the squared error the most. Here that's after week forty-six, right where the Christmas season starts.

▶ On each side the tree predicts the average, fifty before and eighty-eight after.

### Three splits, four leaves
<!-- scene: tree-more-splits -->

Then it splits each side again in the same way. It finds the weak weeks at the beginning of the year, and it finds that everything is over after week fifty-one. The boxes at the bottom are called leaves, and each leaf holds one prediction. So the model is nonlinear, and we didn't have to tell it any shape.

### A tree with all features
<!-- scene: tree-features -->

It works the same way with many features. This tree got all eleven of them from the calendar, the weather and the promotions, and at every node the algorithm tried all of them and took the best split. It starts with the days until Christmas, then it looks at the discount or the weekday. It never used the month or the week, and that's no problem.

▶ This is the way of one day through the tree, a Friday in December with a twenty percent discount. The discount only matters on the Christmas side here. In the regression we'd have to add that combination by hand, the tree finds it on its own.

### Multiple regression and decision tree
<!-- scene: tree-regression -->

So here's the difference in short. In the regression I leave out correlated features, the tree just takes the one with the best split. The weekday as a plain number only gets one straight line from Monday to Sunday, so normally it becomes six yes-no columns, and in the tree it stays one column. The temperature gets one straight line, the tree can split it anywhere. And a combination like discount and Christmas is an extra term in the regression, in the tree it's two splits in a row. That's why trees are good for complex, nonlinear problems.

### Spam filter
<!-- scene: tree-spam -->

The same algorithm works for classification. This is real data, forty-six hundred mails collected at Hewlett-Packard in 1999. For each mail we have the share of certain words and characters. Pink is spam, grey is everything else, and about forty percent is spam.

▶ The first split is the dollar sign. Mails with dollar signs are mostly spam.

▶ On the left the next split is the word remove, as in, reply with remove to leave this list. On the right it's hp, because mails that talk about HP were normal work mails there. Each leaf predicts the majority.

### A tree that keeps splitting
<!-- scene: tree-grown -->

These trees were small because I stopped them early. If we let the tree for the weekly sales split as long as it wants, it looks like this, with fifty-two leaves, one for every week.

### Overfitting
<!-- scene: tree-overfitting -->

On the chart it goes through the average of every single week, so it learns the random ups and downs too. That's overfitting.

▶ This is the same store in two other years. In many weeks the tree now says something different, although the pattern behind it is the same. So a single deep tree isn't very reliable.

## Random forest

### Many different trees
<!-- scene: forest-trees -->

The proven solution for that is the random forest, published by Leo Breiman in 2001. We train a hundred trees, and each one gets its own random sample of the weeks. These are six of them, and they all look different.

▶ For a prediction we ask every tree. For week fifty these six say something between seventy-eight and ninety-nine, and the forest takes the average of all hundred trees.

### Average of many trees
<!-- scene: forest-average -->

On the chart the thin lines are single trees and the thick line is their average. It gets calmer with more trees.

▶ Green is the true pattern, which I know because I made the store up. The random errors of the single trees cancel out, and the average is closer to the pattern than one tree.

### Vote of many trees
<!-- scene: forest-vote -->

In classification the trees vote. This is a real spam mail. It has a lot of money and free in it, but no dollar sign and no remove, so the small tree from before misses it.

▶ In the forest eighty-nine of a hundred trees say spam. Each tree looks at other words, so together they recognise it.

### What averaging cannot fix
<!-- scene: forest-shared-error -->

There's one thing averaging can't do. The trees are trained independently, so no tree knows what the others got wrong. To make that visible, these are a hundred very small trees with only one split each.

▶ They all make the same error, in red, so it's still there in the average, no matter how many trees we add. A normal forest avoids that by using deep trees. Gradient boosting has another idea.

## Explainability

### Reading a regression
<!-- scene: explain-regression -->

In practice we also want to know why a model predicts a certain value. With a multiple linear regression we can look at the coefficients. Every feature has one coefficient with a standard error, a p-value and a ninety-five percent interval. The interval of the day includes zero, so the day has no significant effect.

▶ This is only valid if the effects are linear and the errors are independent. The temperature is significant here, but in our generated data it has no effect. It's cold before Christmas, so the regression assigns a part of the Christmas sales to the temperature.

### Boosting has no coefficients
<!-- scene: explain-trees -->

Gradient boosting has no coefficients. This is an XGBoost model for the daily sales with a hundred trees and six hundred and eighty-four splits.

▶ The discount is used in fifty-seven splits in fifty-three trees. So there is no single number that describes its effect.

### SHAP values of one day
<!-- scene: explain-day -->

With SHAP we can explain a single prediction, here for Friday, the twelfth of December. We start with the average day, eight point two thousand dollars, and add the SHAP value of every feature. The days to Christmas have the largest value with plus six point six. The sum is the prediction, twenty thousand dollars.

▶ SHAP uses the Shapley value from game theory. We add the features one after another, measure how much each feature changes the prediction, and take the average over all possible orders.

### SHAP in the libraries
<!-- scene: explain-native -->

To calculate exact Shapley values, we would normally need all combinations of features, and their number doubles with every feature. Tree SHAP uses the structure of the trees, so it calculates the exact values much faster.

▶ All three libraries have Tree SHAP built in, and we only need one argument or one function call. The shap package works with all of them and also has plots.

## Results

### Models compared on 98 data sets
<!-- scene: results-models -->

This paper compares nineteen models on ninety-eight data sets, and we show eight of them. The number is the average rank after tuning, so lower is better. CatBoost is first here, XGBoost third and LightGBM sixth. TabPFN, a pretrained neural network, is second. The order of the three libraries is different in other benchmarks, so we see them as about equally good.

### M5: forecasting Walmart sales
<!-- scene: results-m5 -->

And this is the real sales problem. In the M5 competition Walmart gave out more than forty-two thousand time series, and over five thousand teams had to forecast the next twenty-eight days.

▶ Four of the best five teams used LightGBM. The winner was an undergraduate student who averaged several LightGBM models. The second one used a neural network on top to get the trend right, and the third one used only neural networks.

### Hyperparameter tuning
<!-- scene: results-tuning -->

Gradient boosting has several settings, for example the learning rate, the number of trees and the depth. This figure shows how the test score improves when we try more settings. The dotted lines are the default settings. XGBoost has the highest score in the end, and it improves clearly compared to its default settings.

▶ Optuna does this search automatically. It tests settings on validation data, searches more where the results were good, and stops bad trials early.

## Sources of these slides

- CART: Breiman, Friedman, Stone, Olshen. Classification and Regression Trees. 1984
- Forest: Breiman. Random Forests. Machine Learning 45(1), 2001, 5–32
- Spambase: Hopkins, Reeber, Forman, Suermondt. Spambase. UCI Machine Learning Repository, 1999. CC BY 4.0
- Tuning: Grinsztajn, Oyallon, Varoquaux. Why do tree-based models still outperform deep learning on tabular data? NeurIPS 2022. arXiv:2207.08815
- Optuna: Akiba, Sano, Yanase, Ohta, Koyama. Optuna: A Next-generation Hyperparameter Optimization Framework. KDD 2019. arXiv:1907.10902
- ISL: James, Witten, Hastie, Tibshirani. An Introduction to Statistical Learning. Springer, 2013 (collinearity: 3.3.3, trees and boosting: chapter 8)
