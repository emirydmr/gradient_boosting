# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck.

## Opening

### Gradient Boosting
<!-- scene: title -->

Hey everyone. My topic today is gradient boosting. The main paper is Greedy Function Approximation: A Gradient Boosting Machine, by Jerome Friedman, from 2001, and you probably know it through libraries like XGBoost, LightGBM and CatBoost. It's one of the standard methods for data that comes in tables. I'll show you how it works step by step, how it's different from a random forest, and when you'd pick it over a neural network.

### Agenda
<!-- scene: agenda hidden -->

Quick roadmap: regression and classification, linear models, decision trees, random forests, and then gradient boosting.

### Gradient boosting in one picture
<!-- scene: opening-overview -->

This is the whole method in one picture. The dots are data, the orange line is the model. With one small tree the model is very rough. The second tree is trained on the errors of the first one, the next tree on the errors that are left after that, and after thirty trees the line follows the data pretty well.

▶ We'll go there in this order, because every model fixes a weakness of the one before: OLS, a single decision tree, the random forest, and gradient boosting. Fun detail: Leo Breiman and Jerome Friedman wrote the decision tree book together in 1984. In 2001 Breiman published the random forest and Friedman published gradient boosting.

### Regression and classification
<!-- scene: opening-tasks -->

Gradient boosting works for two kinds of tasks, and I'll show both the whole time. The first one is regression, where the model predicts a number. My example is a small ice cream shop. On a day with twenty-four degrees it sold a hundred and thirty-two ice creams, and we want to predict that number from the temperature.

▶ The second one is classification, where the model predicts a class. In the same shop that's what a guest orders, ice cream or coffee, depending on the temperature and the time of day.

▶ Other regression tasks are house prices, delivery times or electricity demand. Other classification tasks are spam filters, medical diagnosis or payment fraud.

### Regression data: 40 days
<!-- scene: opening-regression -->

Here's the data for the regression. This dot is the day I just mentioned, with the temperature to the right and the sales upwards.

▶ And these are forty days. I made the data up, so I also know the true pattern behind it. Sales go up with the temperature, and above thirty degrees they drop again, because people stay at home.

### Classification data: 80 guests
<!-- scene: opening-classification -->

And this is the data for the classification. One guest, twenty-eight degrees, three in the afternoon, and they ordered ice cream.

▶ These are eighty guests, pink is ice cream and brown is coffee. When it's warm and after lunch, most of them take ice cream. In the morning and on cold days they take coffee. A few guests order something unusual, like in real data.

## Linear models

### OLS
<!-- scene: line-ols -->

The simplest model is a straight line, and the usual way to fit it is OLS, ordinary least squares. The red lines are the errors, the distance between each day and the line. OLS squares them, adds them up, and picks the line where this sum is the smallest.

▶ The prediction is then a point on that line, at twenty-seven degrees it's a hundred and twenty-seven ice creams. Most of the real days around there are higher, and the hottest days are far below the line. The pattern is curved, so a straight line underfits, no matter how much data we collect.

### Logistic regression
<!-- scene: line-border -->

For classification the linear model is logistic regression. It calculates the probability of ice cream, and where this probability is fifty percent we get the decision boundary, which is a straight line again.

▶ A new guest at thirty-three degrees and eleven in the morning lands on the ice cream side.

▶ Twelve of the eighty guests are on the wrong side. The real pattern has a corner, warm and after lunch, and a straight boundary can't follow a corner.

## Decision tree

### One split
<!-- scene: tree-split -->

A decision tree splits the data with simple rules. It goes through all possible temperatures and takes the split that reduces the squared error the most. Here that's at twenty-two degrees.

▶ On each side it predicts the average, forty ice creams on cool days and a hundred and forty-seven on warm days.

### Three splits, four leaves
<!-- scene: tree-more-splits -->

Then it splits each side again with the same rule. On the warm side it finds the drop above thirty-three degrees, which OLS couldn't show. The boxes at the bottom are called leaves, and each leaf holds one prediction.

### Classification tree
<!-- scene: tree-class -->

Classification works the same way, except that a leaf predicts the majority class instead of the average. The first split is at twenty-one degrees, so cold days get coffee and warm days get ice cream.

▶ The second split is at half past twelve. Now the tree has the corner that logistic regression couldn't draw, and our guest at eleven in the morning gets coffee.

### Overfitting
<!-- scene: tree-overfitting -->

If we keep splitting, every day ends up in its own leaf, forty leaves for forty days. The error on this data is zero, but the tree has also learned the random ups and downs of every single day. That's overfitting.

▶ You can see it when we take forty other days from the same shop. The tree looks quite different, so a single deep tree isn't very reliable.

## Random forest

### Average of many trees
<!-- scene: forest-average -->

The random forest reduces this problem by averaging. We train a hundred deep trees, each one on its own random sample of the days. The thin lines are single trees, the thick line is their average, and it gets smoother with more trees.

▶ Green is the true pattern I used to make the data. The forest is quite close to it, because the random errors of the single trees cancel out.

### Classification: the trees vote
<!-- scene: forest-vote -->

In classification the trees vote. For our guest, ninety-seven trees say coffee and three say ice cream. The colour in the chart shows the votes, strong where the trees agree and pale where they don't.

### What averaging cannot fix
<!-- scene: forest-shared-error -->

Averaging only removes random errors. If all trees make the same error, it stays. To show that, these are a hundred very small trees with only one split each.

▶ With one split, a tree can't describe that sales go up and then down again, so the average can't either. The red areas are the error that's left. The trees in a forest are trained independently, so no tree knows about the errors of the others. That's the part gradient boosting changes.

## Gradient boosting

### Tree 1 on the errors of the average
<!-- scene: boost-tree-1 -->

Gradient boosting uses the same kind of small trees, but trains them one after another. We start with the simplest prediction possible, the average of all days, eighty-eight ice creams. The red lines are the errors.

▶ The first tree is trained on these errors, not on the sales. It splits at twenty-two degrees. On cool days the average was about forty-eight too high, on warm days about fifty-nine too low.

### Tree 2 on the remaining errors
<!-- scene: boost-tree-2 -->

We add these two corrections to the average, and the errors get smaller.

▶ The second tree is trained on the errors that are left. It splits at thirty-three degrees and corrects the hottest days by minus forty-eight. That's the drop the forest of small trees couldn't describe.

### Average + tree 1 + tree 2
<!-- scene: boost-sum -->

We add that as well, and now the model goes up and comes down again, with only two splits in total. All the following trees work the same way.

### Learning rate
<!-- scene: boost-learning-rate -->

In practice we don't add the full correction. Here each tree only counts ten percent, and that number is called the learning rate. We need more trees that way, but a single tree can't do much damage, and the model usually does better on new data. This is the model with a hundred trees.

▶ In green again the true pattern.

▶ And in blue the random forest from before, with the same kind of tree, one split each. Averaging keeps the shared error, boosting corrects it step by step. To be fair, a normal random forest uses deep trees, and on this small example it does about as well as boosting.

### Early stopping
<!-- scene: boost-early-stopping -->

Boosting can overfit too, if we add too many trees. This is the average error on the forty training days, and it keeps falling with every tree.

▶ On four hundred new days the error falls at first, and later it slowly rises again. So in practice you keep some data aside, watch this curve, and stop at the lowest point. That's called early stopping. A random forest doesn't need this, because more trees don't make it overfit.

### Classification
<!-- scene: boost-class -->

For classification the model predicts a probability. We start with the share of ice cream among all guests, thirty-three percent. The error of a guest is one or zero, minus this probability.

▶ The first tree splits at twenty-one degrees. It moves the probability up on warm days and down on cold days, and for our guest it goes to sixty-five percent.

▶ The second tree splits at half past twelve. Mornings go down, afternoons go up, and our guest ends at twenty-one percent, so the model predicts coffee. Two small trees are enough for the corner.

## Appendix

### Sources
<!-- scene: appendix-sources -->

Sources, for questions.
