# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck.

## Opening

### Gradient Boosting
<!-- scene: title -->

Hey everyone. Our topic today is gradient boosting, and you probably know it through libraries like XGBoost, LightGBM and CatBoost. It's one of the standard methods for tabular data. We'll start with what it's used for and why so many still rely on it, even though everybody nowadays talks about neural networks.

### Agenda
<!-- scene: agenda hidden -->

Quick roadmap: where gradient boosting is used, why it's so strong on tables, who built it, and then how it works.

### Regression and classification
<!-- scene: opening-tasks hidden -->

All the models today work for two kinds of tasks. In regression the model predicts a number, and my example for that is sales, so how much a store sells in a given week. In classification the model predicts a class, and my example is a spam filter, so a mail is either spam or not.

▶ Other regression tasks are house prices, delivery times or electricity demand. Other classification tasks are payment fraud, medical diagnosis, or whether a customer is about to leave.

### Weekly sales
<!-- scene: opening-sales hidden -->

To be able to draw the models, I start with only one feature, the week of the year. This dot is week fifty, shortly before Christmas, and the store sold for ninety-eight thousand dollars.

▶ And these are two years, a hundred and four weeks. January is weak, there's a small dip in summer, and before Christmas sales almost double.

## Everyday use

### The sales of a supermarket
<!-- scene: use-idea -->

I was trained as analyst at a big supermarket chain hence I wanted to pick this example.  The greatest recurring task of Data Scientist at Retail Companies is and will always be to predict how much of sales return it can expect for each day. That's a regression problem.

### A chatbot as a decision tree
<!-- scene: use-chatbot -->

Gradient boosting is built from decision trees. We all know a simple decision tree from the support chatbots before the language models. The chatbot asks yes or no questions, and every answer decides which branch we follow. At the end of a branch is a leaf with a fixed reply, here to restart the router. In this example a person wrote the questions. In machine learning the algorithm finds them in the data.

### Three decisions
<!-- scene: use-decisions -->

Gradient boosting decision trees ask questions, like all other decision trees. These are yes or no questions about the features, and with the answers we regress the target value. Here we see three questions for a Saturday in October. The answer is always yes, and we add the values below, so two point two, one point six and two point two units.

### Many trees, one prediction
<!-- scene: use-trees -->

We can ask these questions on a larger scale, with more trees and with more questions in each tree. The trees work together as an ensemble. Every tree gives us one value, and when we've asked all hundred trees and added their values to the average, we get our target value, here a hundred and twenty-seven units.

### Where you meet it
<!-- scene: use-daily -->

Gradient boosting is used in many applications we know from everyday life. Uber used XGBoost to predict arrival times, and Stripe used it together with a neural network to detect fraud in card payments. Both switched to neural networks only in twenty twenty-two. Facebook used boosted trees to predict clicks on ads, and banks in the UK use gradient boosting for decisions about loans.

▶ The Bank of England asked banks and insurers in twenty twenty-four which models their AI applications use. Gradient boosting is the most common type with thirty-two percent. Transformers have ten percent. The gray squares are all other types of models.

## Images

### A convolution looks at neighbouring pixels
<!-- scene: image-convolution -->

For images we normally use neural networks and not gradient boosting. This image has twenty-eight by twenty-eight pixels. A single pixel doesn't tell us much, we only recognize the three together with the neighbouring pixels.

▶ That's what a convolution does. A filter with nine weights moves over the image and combines every pixel with its neighbours. This filter detects vertical edges. So the convolution depends on the position of the pixels.

### Pixels of an image and columns of a table
<!-- scene: image-table -->

Below the image we now have one row of a table, our Saturday from the beginning. The decision tree takes the weekday and asks whether it's a Friday or a Saturday. The answer is yes, so we add two point two units.

### Shuffled pixels and columns
<!-- scene: image-shuffle -->

Now we shuffle the pixels and the columns. The filter only finds noise, because the pixels have lost their positions. The decision tree still gives the same answer, because it only needs the weekday, no matter in which place this column is. So a table has no neighbourhood that a convolution could use.

### Boosted trees on photos
<!-- scene: image-errors -->

We can also train gradient boosting on pixels, but the result is much worse. CIFAR-10 is a data set with small photos in ten classes. XGBoost classifies about forty-five percent of them wrong. A ResNet, so a convolutional network, only gets about six percent wrong.

## Tables

### Two competitions and their best three teams
<!-- scene: table-competitions -->

A lot of data in companies comes in tables. If the rows are ordered by time, it's a time series. How good gradient boosting is on time series can be seen in competitions. Orange is gradient boosting and purple is neural networks. In the M5 competition the teams had to predict the sales of Walmart. LightGBM won. The second place combined LightGBM with a neural network, and the third place used only neural networks.

▶ In HEFTCom the teams had to predict the wind and solar power of the next day. CatBoost won, the second place also used boosted trees, and the third place used neural networks.

### A sales data set
<!-- scene: table-dataset -->

This is what the data set for a sales prediction can look like. Every row is one day, with the date, the temperature, the discount, whether it's a public holiday, and the sales as the target value. The rows are ordered by time, so it's a time series. We generated these numbers ourselves.

▶ From the date we can derive more features, for example the month, the weekday and the days to Christmas.

▶ From the other columns too, for example whether there is a promotion, the sales one week ago and the average of the last four weeks.

## Gradient boosting

### Three frameworks for gradient boosting
<!-- scene: boost-frameworks -->

There are three big frameworks for gradient boosting. XGBoost is from the University of Washington, its paper was published in twenty sixteen. LightGBM from Microsoft followed in twenty seventeen, and CatBoost from Yandex in twenty eighteen.

▶ All three build a tree in roughly the same way. They calculate a gradient for every row of the data, they add up the gradients in a histogram, and then they search for the best split. We go through these three steps now.

### Average and residuals
<!-- scene: boost-residuals -->

Here we see the weekly sales of a store over two years, and every dot is one week. Our first prediction is the average of all weeks, fifty-five thousand dollars.

▶ The residual is the sales minus our prediction. In week one the residual is minus twenty, and in week fifty it's plus fifty-six.

### Loss of two weeks
<!-- scene: boost-loss -->

Our loss is the squared error. On the right we see the loss of these two weeks, depending on the prediction. Both start at our prediction of fifty-five. For week one the loss gets smaller when the prediction goes down by twenty. For week fifty it gets smaller when the prediction goes up by fifty-six. This direction is the negative gradient, and with the squared error it's the same number as the residual.

### Negative gradient of every week
<!-- scene: boost-arrows -->

Now we do this for every week, and each week gets an arrow. Orange means that the prediction has to go up, and blue means that it has to go down. These arrows are the target values of the first tree.

### One line, two groups
<!-- scene: boost-histogram -->

We put two weeks into each bar and add up their arrows. This gives us the histogram of the gradients.

▶ A split is a line in this histogram. It makes two groups, and all weeks in a group get the same correction. That's why we add up the loss curves of all weeks in a group, and this gives us one loss curve for each group.

▶ The lowest point of this curve is the best correction for the group, and it's the average of its arrows. If we split after week twenty-six, there are arrows up and arrows down in both groups, and they partly cancel each other out. The corrections are only minus six and plus six, and the loss falls only a little.

▶ Now we calculate this for every possible line. The curve below shows the gain, that's how far the loss of both groups falls together. The gain is highest after week forty-six. All twelve weeks after it pull the prediction up, so this group gets plus thirty-four and its loss falls a lot. The other group gets minus four. This line is the split of our tree.

### Average and tree 1
<!-- scene: boost-first-tree -->

This decision is our first tree. Up to week forty-six we subtract four from the average, and after week forty-six we add thirty-four. The orange line is our new prediction, and the arrows before Christmas are shorter now.

### Average, tree 1 and tree 2
<!-- scene: boost-second-tree -->

Then we calculate the gradients again and train the second tree on them. It splits after week eleven. The second tree is the second part of our ensemble. It doesn't change the first tree, it corrects the error that is left. Our prediction is now the average plus tree one plus tree two.

### One histogram per column
<!-- scene: boost-features -->

Until now we only used the week. Our data set has more columns, so we build one histogram of the gradients for each column. Weekend, promotion and public holiday only have two bars, yes on the left and no on the right.

▶ In every column we search for the best line again. Then we compare the gain of all columns, and the column with the highest gain becomes the decision of the tree. Here that's the days to Christmas with fifty-three percent.

### Learning rate
<!-- scene: boost-learning-rate -->

Here we train a hundred trees one after another. The learning rate is zero point one, so we only add ten percent of the value of each tree. That way the prediction gets closer to the data in small steps, and no single tree has too much influence.

▶ The green line is the pattern we used to generate the sales. With a hundred trees our prediction follows it quite well, although every tree has only one split.

### Early stopping
<!-- scene: boost-early-stopping hidden -->

Boosting can overfit too, if we add too many trees. At the top you see some of the trees the model really built, the first one, the twenty-fifth, and so on. They're slightly bigger now, with up to eight leaves. The error on the training data keeps falling with every tree.

▶ On new data the error falls at first, and then it slowly rises again. The later trees only learn the noise. So you keep some data aside, watch this curve, stop at the lowest point, and don't use the trees after it. That's called early stopping. A random forest doesn't need this, because more trees don't make it overfit.

### Gradient descent in function space
<!-- scene: boost-gradient hidden -->

Now to the name. You know gradient descent from neural networks. The loss depends on the parameters, and in every step we move the parameters a bit in the direction where the loss goes down.

▶ Gradient boosting does the same, but it moves the prediction itself instead of parameters. For every data point we calculate in which direction the prediction has to go so that the loss goes down. For the squared loss that's exactly the error, real minus predicted, so the red lines from before, and in the libraries the histograms contain these gradients. The next tree approximates these directions, and adding the tree is one step of gradient descent.

▶ The CatBoost paper says it in one sentence: gradient boosting is essentially a process of constructing an ensemble predictor by performing gradient descent in a functional space. And Friedman already described it like that in 2001, as numerical optimization in function space, rather than parameter space. It also means that we can use any loss we can differentiate, and that's how the same method does classification.

### Spam probability of one mail
<!-- scene: boost-spam hidden -->

For the spam filter we use the log loss, and the trees move a probability. This is the spam mail from before. It starts at forty percent, because that's the share of spam in the training data. Every tree moves it a little, and after a hundred trees the model says ninety-eight percent spam.

## Computing time

### Computing time on tables
<!-- scene: cost-table -->

To train gradient boosting, a CPU is enough. Here we see the training time for a thousand rows on eight CPU cores, with two hundred settings for each model. LightGBM needs seven minutes, XGBoost twelve and CatBoost twenty-eight.

▶ TabM and ModernNCA are neural networks for tables. They were trained on a GPU and need fifty-five and seventy-seven minutes. With tuning, LightGBM and TabM have about the same accuracy in this benchmark.

### Computing time on time series
<!-- scene: cost-series -->

Here we compare the computing time on time series. The task is to predict the weekly sales of the next four weeks for a thousand time series.

▶ All models ran on the same computer. LightGBM needs about six seconds for training and prediction, the Temporal Fusion Transformer forty-five and PatchTST fifty-four. This is only the computing time. There were no prices and promotions as features in this test, and LightGBM was less accurate than the Temporal Fusion Transformer. In M5 these features existed, and LightGBM won.

## Linear models

### OLS
<!-- scene: line-ols hidden -->

The first model everybody tries is a straight line, fitted with OLS, ordinary least squares. The red lines are the errors, the distance between each week and the line. OLS squares them, adds them up, and picks the line where this sum is the smallest. b zero is where the line starts, about thirty-eight thousand dollars, and b one says that every week adds about six hundred and thirty dollars. The standard error next to it tells us how uncertain a coefficient is. And the residual standard error is the typical distance between the real sales and the line, about eleven thousand dollars.

▶ For our data it's too linear. In week fifty it predicts sixty-nine, and the store really sold ninety-eight and a hundred and eleven, so it's off by around thirty and forty, much more than the typical error. The line goes up a little over the year, and the Christmas weeks just disappear in it.

### Multiple linear regression
<!-- scene: line-multiple hidden -->

The next step is multiple linear regression, so we add more inputs. Here I added weeks with a promotion, in teal. The model gets one more coefficient, b two, for the promotion. It's seven point four with a standard error of two point five, and what comes out is two parallel lines.

▶ That's the problem with it. The effects are only added up, so a promotion is worth plus seven point four in every week of the year. In reality it's plus six in most weeks and plus thirty in the marked weeks before Christmas. You can add such a combination by hand, but then you have to know it before.

### Quadratic regression
<!-- scene: line-quadratic hidden -->

We can also bend the line by adding week squared, that's quadratic regression. It's still least squares, only with one more column. b two is positive, so the curve bends upwards. b one is negative now, but both columns contain the week, so you can only read the two together.

▶ It's a bit better, seventy-eight in week fifty. But a parabola only has one bend, and it's symmetric, so to get higher in December it also has to go up in January, which is the weakest month.

▶ You can go on with higher powers, but you always have to choose the shape by hand. And it gets out of control with many inputs. The spam data I'll show you later has fifty-seven inputs, and that's already more than sixteen hundred quadratic terms.

### Multiple linear regression with many features
<!-- scene: line-features hidden -->

Now back to all the features from before. It would be nice to put every feature into the regression that has a significant effect, but that doesn't work so easily. Many of them say almost the same thing. If I know the week, I also know the month, and the red numbers show how strongly they're correlated.

▶ With correlated features the regression can't tell which one the effect belongs to, so the coefficients get unstable. With all features, the week and the promotion have a standard error almost as large as the coefficient itself, so they don't look significant. If I keep only one of each group, the coefficient for the days to Christmas goes from minus seven to minus sixteen dollars, and its standard error is only a third. In a textbook example with credit data, one similar input makes the standard error even twelve times larger. So you leave features out, and the information in them is lost.

## Decision tree

### One split
<!-- scene: tree-split hidden -->

Back to the sales. The algorithm goes through all possible weeks and takes the split that reduces the squared error the most. Here that's after week forty-six, right where the Christmas season starts.

▶ On each side the tree predicts the average, fifty before and eighty-eight after.

### Three splits, four leaves
<!-- scene: tree-more-splits hidden -->

Then it splits each side again in the same way. It finds the weak weeks at the beginning of the year, and it finds that everything is over after week fifty-one. The boxes at the bottom are called leaves, and each leaf holds one prediction. So the model is nonlinear, and we didn't have to tell it any shape.

### A tree with all features
<!-- scene: tree-features hidden -->

It works the same way with many features. This tree got all eleven of them from the calendar, the weather and the promotions, and at every node the algorithm tried all of them and took the best split. It starts with the days until Christmas, then it looks at the discount or the weekday. It never used the month or the week, and that's no problem.

▶ This is the way of one day through the tree, a Friday in December with a twenty percent discount. The discount only matters on the Christmas side here. In the regression we'd have to add that combination by hand, the tree finds it on its own.

### Multiple regression and decision tree
<!-- scene: tree-regression hidden -->

So here's the difference in short. In the regression I leave out correlated features, the tree just takes the one with the best split. The weekday as a plain number only gets one straight line from Monday to Sunday, so normally it becomes six yes-no columns, and in the tree it stays one column. The temperature gets one straight line, the tree can split it anywhere. And a combination like discount and Christmas is an extra term in the regression, in the tree it's two splits in a row. That's why trees are good for complex, nonlinear problems.

### Spam filter
<!-- scene: tree-spam hidden -->

The same algorithm works for classification. This is real data, forty-six hundred mails collected at Hewlett-Packard in 1999. For each mail we have the share of certain words and characters. Pink is spam, grey is everything else, and about forty percent is spam.

▶ The first split is the dollar sign. Mails with dollar signs are mostly spam.

▶ On the left the next split is the word remove, as in, reply with remove to leave this list. On the right it's hp, because mails that talk about HP were normal work mails there. Each leaf predicts the majority.

### A tree that keeps splitting
<!-- scene: tree-grown hidden -->

These trees were small because I stopped them early. If we let the tree for the weekly sales split as long as it wants, it looks like this, with fifty-two leaves, one for every week.

### Overfitting
<!-- scene: tree-overfitting hidden -->

On the chart it goes through the average of every single week, so it learns the random ups and downs too. That's overfitting.

▶ This is the same store in two other years. In many weeks the tree now says something different, although the pattern behind it is the same. So a single deep tree isn't very reliable.

## Random forest

### Many different trees
<!-- scene: forest-trees hidden -->

The proven solution for that is the random forest, published by Leo Breiman in 2001. We train a hundred trees, and each one gets its own random sample of the weeks. These are six of them, and they all look different.

▶ For a prediction we ask every tree. For week fifty these six say something between seventy-eight and ninety-nine, and the forest takes the average of all hundred trees.

### Average of many trees
<!-- scene: forest-average hidden -->

On the chart the thin lines are single trees and the thick line is their average. It gets calmer with more trees.

▶ Green is the true pattern, which I know because I made the store up. The random errors of the single trees cancel out, and the average is closer to the pattern than one tree.

### Vote of many trees
<!-- scene: forest-vote hidden -->

In classification the trees vote. This is a real spam mail. It has a lot of money and free in it, but no dollar sign and no remove, so the small tree from before misses it.

▶ In the forest eighty-nine of a hundred trees say spam. Each tree looks at other words, so together they recognise it.

### What averaging cannot fix
<!-- scene: forest-shared-error hidden -->

There's one thing averaging can't do. The trees are trained independently, so no tree knows what the others got wrong. To make that visible, these are a hundred very small trees with only one split each.

▶ They all make the same error, in red, so it's still there in the average, no matter how many trees we add. A normal forest avoids that by using deep trees. Gradient boosting has another idea.

## Libraries

### XGBoost
<!-- scene: library-xgboost -->

Now we look at the differences between the three frameworks. For each of them we see its first tree on the daily sales of our store. The features are the same as before, for example the days to Christmas, the weekday and the discount. The leaves show how much the tree adds to the average, and the numbers show the order of the splits. XGBoost grows level by level, so it splits all nodes of a level before it starts the next one.

▶ XGBoost also adds a penalty to the loss, for the number of leaves and for large values in the leaves. For missing values, every split learns a default side.

### LightGBM
<!-- scene: library-lightgbm -->

LightGBM grows leaf by leaf. It always splits the leaf where the loss drops the most, so the tree can be deeper on one side. Here that's the side with more than thirty-four days to Christmas.

▶ LightGBM has two methods to make the training faster. GOSS keeps the rows with large gradients and only takes a sample of the others. EFB bundles features that are rarely non-zero at the same time.

### CatBoost
<!-- scene: library-catboost -->

CatBoost builds symmetric trees. It uses the same split on a whole level, here the temperature on the second level and the weekday on the third. That makes the prediction very fast.

▶ The name comes from categorical features. CatBoost replaces a category with the average target value of earlier rows. In ordered boosting, the residuals of a row come from models that have not seen this row.

## Explainability

### One coefficient or 57 splits
<!-- scene: explain-coefficient -->

We also want to know how a feature changes the sales. A multiple linear regression has a strong statistical foundation. Every feature has one coefficient with a standard error, so we can read its effect directly. One percentage point more discount adds eighty-two dollars per day, if the other features stay the same.

▶ In gradient boosting there are no coefficients. The discount is used in fifty-seven splits in fifty-three of our hundred trees, so there's no single number for its effect.

### SHAP values of one day
<!-- scene: explain-shap -->

Instead we can use SHAP, which is based on Shapley values from game theory. SHAP shows how much each feature moves the prediction away from the average. This is Friday, the twelfth of December. The average day has sales of eight point two thousand dollars. The days to Christmas add six point six, the weekday and the week add one point five each, and the discount adds one point four. The sum of all values is our prediction, twenty thousand dollars.

### One coefficient or one value per day
<!-- scene: explain-contrast -->

Here we see the effect of the days to Christmas. The regression has one coefficient for all days, minus sixteen dollars per day, so the effect is a straight line.

▶ With SHAP we can also show nonlinear effects. Every point is one day. For most of the year the effect is small, and in the last five weeks before Christmas it rises strongly. A linear model can't show this. SHAP has no confidence interval and no p-value, so it explains our model, but it doesn't test whether the effect is real.

### Explainability is required
<!-- scene: explain-required -->

Explainability is also a legal requirement. In twenty twenty-five the European Court of Justice decided that a customer has a right to an explanation after an automated credit check. The customer has to understand which data were used and how. With SHAP we can show which features raised the risk and which lowered it. In a survey by the Bank of England, sixty-four percent of the firms use Shapley values to explain their models.

▶ SHAP also works for neural networks, but there the values are only approximated, and that takes much more effort. For gradient boosting we get the exact values, the function is built into all three libraries, and everything runs on a normal computer. That's the end of our talk. Thank you, and we're happy to answer your questions.

### Reading a regression
<!-- scene: explain-regression hidden -->

In practice we also want to know why a model predicts a certain value. With a multiple linear regression we can look at the coefficients. Every feature has one coefficient with a standard error, a p-value and a ninety-five percent interval. The interval of the day includes zero, so the day has no significant effect.

▶ This is only valid if the effects are linear and the errors are independent. The temperature is significant here, but in our generated data it has no effect. It's cold before Christmas, so the regression assigns a part of the Christmas sales to the temperature.

### Boosting has no coefficients
<!-- scene: explain-trees hidden -->

Gradient boosting has no coefficients. This is an XGBoost model for the daily sales with a hundred trees and six hundred and eighty-four splits.

▶ The discount is used in fifty-seven splits in fifty-three trees. So there is no single number that describes its effect.

### SHAP values of one day
<!-- scene: explain-day hidden -->

With SHAP we can explain a single prediction, here for Friday, the twelfth of December. We start with the average day, eight point two thousand dollars, and add the SHAP value of every feature. The days to Christmas have the largest value with plus six point six. The sum is the prediction, twenty thousand dollars.

▶ SHAP uses the Shapley value from game theory. We add the features one after another, measure how much each feature changes the prediction, and take the average over all possible orders.

### SHAP in the libraries
<!-- scene: explain-native hidden -->

To calculate exact Shapley values, we would normally need all combinations of features, and their number doubles with every feature. Tree SHAP uses the structure of the trees, so it calculates the exact values much faster.

▶ All three libraries have Tree SHAP built in, and we only need one argument or one function call. The shap package works with all of them and also has plots.

## Results

### Models compared on 98 data sets
<!-- scene: results-models hidden -->

This paper compares nineteen models on ninety-eight data sets, and we show eight of them. The number is the average rank after tuning, so lower is better. CatBoost is first here, XGBoost third and LightGBM sixth. TabPFN, a pretrained neural network, is second. The order of the three libraries is different in other benchmarks, so we see them as about equally good.

### M5: forecasting Walmart sales
<!-- scene: results-m5 hidden -->

And this is the real sales problem. In the M5 competition Walmart gave out more than forty-two thousand time series, and over five thousand teams had to forecast the next twenty-eight days.

▶ Four of the best five teams used LightGBM. The winner was an undergraduate student who averaged several LightGBM models. The second one used a neural network on top to get the trend right, and the third one used only neural networks.

### Hyperparameter tuning
<!-- scene: results-tuning hidden -->

Gradient boosting has several settings, for example the learning rate, the number of trees and the depth. This figure shows how the test score improves when we try more settings. The dotted lines are the default settings. XGBoost has the highest score in the end, and it improves clearly compared to its default settings.

▶ Optuna does this search automatically. It tests settings on validation data, searches more where the results were good, and stops bad trials early.

## Appendix

### Sources
<!-- scene: appendix-sources -->

Sources, for questions.
