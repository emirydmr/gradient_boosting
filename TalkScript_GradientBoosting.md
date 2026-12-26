# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck.

## Opening

### Gradient Boosting
<!-- scene: title -->

Hey everyone. My topic today is gradient boosting, and you probably know it through libraries like XGBoost, LightGBM and CatBoost. It's one of the standard methods for data that comes in tables. I'll start with what it's used for and why so many companies use it, even though everybody talks about neural networks. After that I'll show you how it works, with one real example from Walmart that we follow through the whole model.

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

### What gradient boosting is
<!-- scene: use-idea -->

This is our example, a supermarket. People go in, they come out with a full cart, and the store has to know how many units of every product it will sell, so that it orders the right amount. We take one product in one store, on a Saturday in October.

▶ The full name of the method is gradient boosting decision trees. A decision tree asks questions about the data, and behind every answer there is a number. These are three decisions from a real model for this store. A Friday or Saturday adds about two units. Fewer than ninety-six days to Christmas adds one point six, and September or later adds another two point two.

▶ If we zoom out, we see that each decision is only the end of a whole tree. Our Saturday starts at the top of every tree, it answers one question after the other, and at the bottom it gets a few units more or less. The model starts with the average, eighty-six units, and every new tree corrects the errors of the trees before it. This model has a hundred trees, and all together they say a hundred and twenty-seven units. We'll come back to exactly this day later.

### Where you meet it
<!-- scene: use-daily -->

You've probably all been in contact with it without noticing. Uber used XGBoost to tell you when your ride arrives, and Stripe used it together with a neural network to detect card fraud. Both switched to pure neural networks in twenty twenty-two, because at their size it was easier to keep growing. Facebook published in twenty fourteen how boosted trees help to predict who clicks on an ad. And some banks in the UK use it to decide about loans.

▶ And this is how common it is there. The Bank of England asked banks and insurers which models they use for AI. Thirty-two percent of the applications they reported are gradient boosting, that's the most common type by far. Transformers, so the models behind ChatGPT, are in second place with ten percent. The survey is from twenty twenty-four, so transformers have probably grown since then.

## Images

### Neighbouring pixels and columns of a table
<!-- scene: image-convolution -->

So why don't they just use neural networks for everything? To answer that we have to look at where neural networks are really good, and that's data where neighbours matter. In an image, a single pixel tells you almost nothing. You need the pixels around it to see that there's a line.

▶ That's why we have convolutions. A small filter, here with nine weights, moves over the whole image and always looks at a pixel together with its neighbours. This one finds vertical edges.

▶ Below is our Saturday again, as one row of a table. The decision tree only asks about one column here, the weekday. It's a Saturday, so we get two point two units more.

▶ Now I shuffle both. The digit is gone, and the same filter finds only noise, because the information was in the position of the pixels. So the neural network loses exactly what makes it strong. The table still says the same thing. The tree looks for the weekday, no matter where that column stands, and gives the same answer. In a table the order of the columns doesn't matter, so a convolution has nothing to work with, and decision trees do very well there.

### An image as a table
<!-- scene: image-table hidden -->

Now you could say that an image is also just a table, and that's true. This digit has twenty-eight times twenty-eight pixels, so I can write it as one row with seven hundred eighty-four columns.

▶ And this is a row from a sales table, with the weekday, the month, the days to Christmas, the discount, and what was sold.

▶ Now I shuffle the columns of both. The digit is gone, because its information was in the order of the columns. The sales row still says the same thing, because every column means something on its own. A decision tree asks about one column at a time, so it doesn't care about the order. That fits the sales row very well, but for an image it means that the tree never sees the neighbours. That's also why there are no convolutions in gradient boosting.

### Boosted trees on photos
<!-- scene: image-errors -->

You can still train boosted trees on pixels, it just doesn't work very well. This is CIFAR-10, a data set with small photos of ten kinds of things, like cars, ships and dogs. Researchers from MIT tried XGBoost on it in twenty twenty-four, and it got about forty-five percent of the photos wrong. A convolutional network from twenty fifteen gets about six percent wrong.

## Tables

### A sales data set
<!-- scene: table-dataset -->

Here at our school we work a lot with cars, so for us it's mostly computer vision. But most companies sit on tables like this one. One row per day, with the date, the temperature, the discount, whether it's a public holiday, and the sales. I made these numbers up, but real ones have the same kind of columns.

▶ From the date alone we get a lot more columns, like the month, the weekday, or how many days are left until Christmas. These are called features.

▶ And the other columns give us more of them, like what we sold one week ago.

### Three competitions and their best three teams
<!-- scene: table-competitions -->

On this kind of data, boosting is still surprisingly good. These are three big competitions, orange is boosted trees and purple is neural networks. In M5 the teams had to predict sales for Walmart. LightGBM won, second place was LightGBM adjusted with a neural network, and the first team with only neural networks was third.

▶ In the ASHRAE competition it was about the energy that buildings use. All of the first three teams combined boosted trees with a neural network.

▶ And it doesn't always win. In the Higgs challenge, with data from particle physics, first and third place were neural networks. Second place was a variant of boosted trees. So boosting was in the top three every time, and often the two work best together.

### Training time
<!-- scene: table-training -->

The other reason is how fast it is. This is the training time for a thousand rows, from a paper that compared the models on ninety-eight data sets. Be careful, every line is ten times more than the one before. LightGBM and XGBoost need about a third of a second. ResNet, a neural network, needs nine seconds, and SAINT, a transformer for tables, needs more than two minutes.

▶ And you don't need a graphics card for that. In another big benchmark the boosted trees were trained on eight normal CPU cores, so something like a good laptop.

### The work for one prediction
<!-- scene: table-prediction -->

Using the model is also very cheap. With a hundred trees and six questions per tree, one prediction is at most six hundred comparisons, and then you add up a hundred numbers. A normal processor does that incredibly fast.

▶ To compare, ResNet-50 needs almost four billion operations for one photo. It's a different task, so this is not a race. But it shows why you want a graphics card for one of them and not for the other. Small neural networks for tables are fast too.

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

### A chatbot with fixed rules
<!-- scene: tree-chatbot -->

Decision trees do it differently, and you all know them from the internet. The simple support chatbots from before the language models worked like this. There's no intelligence in it, somebody wrote down a fixed set of questions.

▶ Every answer just leads to the next branch.

▶ And at the end of a branch there's a fixed reply. In machine learning we use the same structure, but nobody writes the rules by hand, the algorithm finds them in the data.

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

## Gradient boosting

### Tree 1 on the errors of the average
<!-- scene: boost-tree-1 -->

Gradient boosting, published by Jerome Friedman in the same year, takes these small trees and trains them one after another. We start with the simplest prediction, the average of all weeks, fifty-five thousand. The red lines are the errors.

▶ The first tree is trained on these errors, not on the sales. It splits after week forty-six. Before that the average was about four too high, and in the Christmas weeks it was thirty-four too low.

### Tree 2 on the remaining errors
<!-- scene: boost-tree-2 -->

We add these corrections to the average, and the errors get smaller.

▶ The second tree is trained on the errors that are left now. It splits after week eleven and corrects the weak start of the year by minus seven.

### Average + tree 1 + tree 2
<!-- scene: boost-sum -->

We add that as well, and the model already has three levels with only two splits. All the following trees work the same way.

### How a tree finds its split
<!-- scene: boost-histogram -->

Now in more detail, how a tree finds its split. This is the first tree again. We take the errors of the average, put two weeks into one bar, and add up the errors in each bar. So it's a histogram of the errors.

▶ Then the algorithm tries every cut between two bars and calculates how much the sum of squared errors falls. That's called the gain. It's the largest after week forty-six, there the squared errors fall from about twenty-two thousand six hundred to seven thousand three hundred. The average error on each side becomes the value of the leaf, minus four and plus thirty-four.

▶ This is the formula for it. It only needs the sum of the errors and the number of weeks on both sides, so the algorithm goes through the data once and after that it only works with the bars. That makes it fast on large data sets. LightGBM for example uses at most two hundred and fifty-five bars per feature by default.

### One histogram per feature
<!-- scene: boost-features -->

With more features, every feature gets its own histogram. These are the daily sales again, with the errors of the average.

▶ The algorithm looks for the best cut in each of them, and the feature with the largest gain gets the split. Here that's the days to Christmas, with fifty-three percent less loss. The week is close behind, because it says almost the same. Then the same search starts again in both branches, and in the next tree with the new errors.

### Learning rate
<!-- scene: boost-learning-rate -->

In practice we don't add the full correction. Here each tree only counts ten percent, and that number is called the learning rate. We need more trees that way, but a single tree can't do much damage, and the model usually does better on new data. This is the model with a hundred trees.

▶ In green again the true pattern. The small trees can follow it now, because each one works on what is still wrong.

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

## Libraries

### XGBoost
<!-- scene: library-xgboost -->

In practice you don't program this yourself. There are three popular libraries, and all of them do what I just showed you. The difference is in how they build the trees. This is the first tree each of them builds on the spam mails. XGBoost, from the University of Washington, grows level by level, so it finishes one level before it starts the next.

▶ Its paper adds a penalty for complex trees to the loss, with the number of leaves and the size of their values. And it can deal with missing values, every split learns to which side they should go.

### LightGBM
<!-- scene: library-lightgbm -->

LightGBM is from Microsoft and grows leaf by leaf. It always splits the leaf where the loss drops the most, no matter on which level. You can see it here, after the fourth split it goes deeper on one side.

▶ It's built for speed. GOSS means that it keeps the rows with large gradients, so the ones that are still wrong, and only takes a sample of the others. EFB bundles features that are almost never used at the same time.

### CatBoost
<!-- scene: library-catboost -->

CatBoost is from Yandex. It uses the same split on a whole level, so the trees are symmetric, which makes predictions very fast.

▶ The name comes from categories, like a city or a product. CatBoost replaces them with the average target of the rows that came before, so a row never sees its own answer. Ordered boosting uses the same idea for the errors.

## Explainability

### Reading a regression
<!-- scene: explain-regression -->

In practice somebody always asks why the model predicts this number. With a regression that's easy. Every feature has one coefficient, and the standard error, the ninety-five percent interval and the p-value tell us how sure we can be about it. The day of the month for example has no significant effect, its interval includes zero.

▶ That's only valid if the effects are straight lines and the errors are independent. The temperature looks highly significant here, but I made up this store, and in it the temperature has no effect. It's just cold before Christmas, and because the straight line can't follow the Christmas peak, the temperature takes over a part of it.

### Boosting has no coefficients
<!-- scene: explain-trees -->

Gradient boosting doesn't have such a table. This is a complete XGBoost model for the same daily sales, with all of its hundred trees.

▶ The discount is used in fifty-seven splits in fifty-three different trees, so there's no single number for its effect, and no standard error either.

### SHAP values of one day
<!-- scene: explain-day -->

That's what SHAP is for, a method by Scott Lundberg and Su-In Lee from 2017. It explains one prediction at a time, here it's our Friday in December again. An average day sells for eight point two thousand dollars, the model predicts twenty, and SHAP splits the difference between the features. The days to Christmas add six point six, the weekday and the week one and a half each, the discount one point four, and with the smaller ones it's exactly the prediction.

▶ The idea comes from game theory, from Lloyd Shapley in 1953. You add the features one after another, look at how much each one changes the prediction, and take the average over all possible orders.

### One coefficient or one value per day
<!-- scene: explain-contrast -->

Here are both methods for the days to Christmas. The regression has one coefficient, minus sixteen dollars for every day that Christmas is further away, so it's a straight line, and we get a confidence band for it.

▶ SHAP gives one value for every day. You can see what the model learned, not much happens during the year, and in the last five weeks the effect jumps up. But there's no confidence band. SHAP explains what the model does, it doesn't test if the effect is real. So to test a hypothesis I'd take the regression, and to explain a forecast I'd take SHAP.

### SHAP in the libraries
<!-- scene: explain-native -->

Shapley values are normally expensive, because the number of combinations doubles with every feature. For trees there's a faster algorithm, Tree SHAP. It goes through the branches of the trees instead of all combinations, and the values are still exact. For most other models, like neural networks, they're only approximated.

▶ And it's built into all three libraries. In XGBoost and LightGBM it's one more argument in predict, in CatBoost it's a type of feature importance. The last slides used exactly this function of XGBoost. There's also the Python package shap with the usual plots.

## Results

### Models compared on 98 data sets
<!-- scene: results-models -->

To see how good these models are, I'd rather look at research than at my own small examples. This study from 2023 compares nineteen models on ninety-eight classification data sets, and every model was tuned with up to thirty settings. You see the average rank, so further left is better. The linear model and the single tree are at the end. The random forest is in the middle, about level with LightGBM, and XGBoost and CatBoost are ahead of it. Between the three libraries the order changes from benchmark to benchmark, so I'd call them fairly equal. Neural networks aren't far behind, and a pretrained one, TabPFN, is in second place, but it's made for small tables. For pictures, sound and text you'd take a neural network anyway.

### M5: forecasting Walmart sales
<!-- scene: results-m5 hidden -->

And this is the real sales problem. In the M5 competition Walmart gave out more than forty-two thousand time series, and over five thousand teams had to forecast the next twenty-eight days.

▶ Four of the best five teams used LightGBM. The winner was an undergraduate student who averaged several LightGBM models. The second one used a neural network on top to get the trend right, and the third one used only neural networks.

### Hyperparameter tuning
<!-- scene: results-tuning -->

One last thing, because it matters for all these comparisons. Gradient boosting has many settings, like the learning rate, the number of trees and their depth. This is the original figure from a paper with nineteen regression data sets. From left to right they try more and more settings for each model, and the dotted lines are the defaults. With the default settings the classic gradient boosting is behind the random forest, and after about twenty-five tries it's ahead. XGBoost also gets a lot better. So a comparison with default settings doesn't tell you much.

▶ You don't do that by hand. Optuna is a library for it. You tell it which settings it may change, it tries one combination after another on validation data, uses the results to choose the next one, and stops bad ones early. That's it from me, thank you, and I'm happy to take questions.

## Appendix

### Sources
<!-- scene: appendix-sources -->

Sources, for questions.
