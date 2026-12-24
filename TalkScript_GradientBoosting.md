# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck.

## Opening

### Gradient Boosting
<!-- scene: title -->

Hey everyone. My topic today is gradient boosting. The main paper is Greedy Function Approximation: A Gradient Boosting Machine, by Jerome Friedman, from 2001, and you probably know it through libraries like XGBoost, LightGBM and CatBoost. It's one of the standard methods for data that comes in tables. I'll show you how it works step by step, how it's different from a random forest, and when you'd pick it over a neural network.

### Agenda
<!-- scene: agenda hidden -->

Quick roadmap: linear models, decision trees, random forests, and then gradient boosting.

### Gradient boosting in one picture
<!-- scene: opening-overview -->

This is the whole method in one picture. The dots are data, in this case weekly sales, and the orange line is the model. With one small tree the model is very rough. Every new tree is trained on the errors that are still left, and with a hundred trees the line follows the data pretty well.

▶ We'll go there in this order: linear models, a single decision tree, the random forest, and gradient boosting. Fun detail: Leo Breiman and Jerome Friedman wrote the decision tree book together in 1984. In 2001 Breiman published the random forest and Friedman published gradient boosting.

### Regression and classification
<!-- scene: opening-tasks -->

Gradient boosting works for two kinds of tasks. The first one is regression, where the model predicts a number. My example for that is sales, so how much a store sells in a given week.

▶ The second one is classification, where the model predicts a class. My example for that is a spam filter, so a mail is either spam or not.

▶ Other regression tasks are house prices, delivery times or electricity demand. Other classification tasks are payment fraud, medical diagnosis, or whether a customer is about to leave.

### Regression data: weekly sales
<!-- scene: opening-sales -->

Let's start with the sales. This dot is one week, week fifty, so shortly before Christmas, and the store sold for ninety-eight thousand dollars.

▶ And these are two years, a hundred and four weeks. I made this store up, so I know the true pattern behind it: January is weak, there's a small dip in summer, and before Christmas sales almost double.

## Linear models

### OLS
<!-- scene: line-ols -->

The first model everybody tries is a straight line, fitted with OLS, ordinary least squares. The red lines are the errors, the distance between each week and the line. OLS squares them, adds them up, and picks the line where this sum is the smallest.

▶ For our data it's too linear. In week fifty it predicts sixty-nine, and the store really sold ninety-eight and a hundred and eleven. The line goes up a little over the year, and the Christmas weeks just disappear in it.

### Multiple linear regression
<!-- scene: line-multiple -->

The next step is multiple linear regression, so we add more inputs. Here I added weeks with a promotion, in teal. The model gets one more coefficient for the promotion, and what comes out is two parallel lines.

▶ That's the problem with it. The effects are only added up, so a promotion is worth plus seven in every week of the year. In reality it's plus six in most weeks and plus thirty before Christmas. You can add such a combination by hand, but then you have to know it before. And when the inputs are correlated with each other, the coefficients also get unstable.

### Quadratic regression
<!-- scene: line-quadratic -->

We can also bend the line by adding week squared, that's quadratic regression. It's still least squares, only with one more column.

▶ It's a bit better, seventy-eight in week fifty. But a parabola only has one bend, and it's symmetric, so to get higher in December it also has to go up in January, which is the weakest month.

▶ You can go on with higher powers, but you always have to choose the shape by hand. And it gets out of control with many inputs. The spam data I'll show you later has fifty-seven inputs, and that's already more than sixteen hundred quadratic terms.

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

### Several inputs
<!-- scene: tree-inputs -->

It also works with several inputs. This is the promotion data again, with one tree for both inputs.

▶ This is one path through the tree. It first goes to the weeks before Christmas, and only there it splits on the promotion, ninety-two without and a hundred and eighteen with one. The regression needed that combination written in by hand, the tree finds it on its own. That's why trees are good for complex problems with many inputs.

### Spam filter
<!-- scene: tree-spam -->

The same algorithm works for classification. This is real data, forty-six hundred mails collected at Hewlett-Packard in 1999. For each mail we have the share of certain words and characters. Pink is spam, grey is everything else, and about forty percent is spam.

▶ The first split is the dollar sign. Mails with dollar signs are mostly spam.

▶ On the left the next split is the word remove, as in, reply with remove to leave this list. On the right it's hp, because mails that talk about HP were normal work mails there. Each leaf predicts the majority. This small tree already gets almost ninety percent of new mails right.

### Overfitting
<!-- scene: tree-overfitting -->

The weakness of a single tree is overfitting. If we let it split as long as it wants, every week gets its own leaf, and the tree learns the random ups and downs too.

▶ This is the same store in two other years. In many weeks the tree now says something different, although the pattern behind it is the same. So a single deep tree isn't very reliable.

## Random forest

### Average of many trees
<!-- scene: forest-average -->

The proven solution for that is the random forest. We train a hundred deep trees, each one on its own random sample of the weeks. The thin lines are single trees, the thick line is their average, and it gets calmer with more trees.

▶ Green is the true pattern. The forest is quite close to it, because the random errors of the single trees cancel out. Only the sharp drop in the last week gets lost.

### Vote of many trees
<!-- scene: forest-vote -->

In classification the trees vote. This is a real spam mail that the forest has never seen. It has a lot of money and free in it, but no dollar sign and no remove, so the small tree from before misses it.

▶ In the forest eighty-nine of a hundred trees say spam. Each tree looks at other words, so together they recognise it.

### What averaging cannot fix
<!-- scene: forest-shared-error -->

Random forests are a safe choice, but they have one weakness. All trees are trained independently, and averaging only removes random errors. To make that visible, these are a hundred very small trees with only one split each.

▶ They all make the same error, so it's still there in the average, in red. January is too high and the Christmas peak is too low, and more trees don't help, because no tree knows what the others got wrong. That's why a forest needs big, deep trees, and it becomes a large model.

## Gradient boosting

### Tree 1 on the errors of the average
<!-- scene: boost-tree-1 -->

Gradient boosting takes the same small trees, but trains them one after another. We start with the simplest prediction, the average of all weeks, fifty-five thousand. The red lines are the errors.

▶ The first tree is trained on these errors, not on the sales. It splits after week forty-six. Before that the average was about four too high, and in the Christmas weeks it was thirty-four too low.

### Tree 2 on the remaining errors
<!-- scene: boost-tree-2 -->

We add these corrections to the average, and the errors get smaller.

▶ The second tree is trained on the errors that are left now. It splits after week eleven and corrects the weak start of the year by minus seven.

### Average + tree 1 + tree 2
<!-- scene: boost-sum -->

We add that as well, and the model already has three levels with only two splits. All the following trees work the same way.

### Learning rate
<!-- scene: boost-learning-rate -->

In practice we don't add the full correction. Here each tree only counts ten percent, and that number is called the learning rate. We need more trees that way, but a single tree can't do much damage, and the model usually does better on new data. This is the model with a hundred trees.

▶ In green again the true pattern.

▶ And in blue the random forest from before with the same kind of tree, one split each. Averaging keeps the shared error, boosting corrects it step by step. To be fair, a forest with deep trees does about as well as boosting on this small example.

### Early stopping
<!-- scene: boost-early-stopping -->

Boosting can overfit too, if we add too many trees. For this I took slightly bigger trees, with up to eight leaves, like people use in practice. The error on the training data keeps falling with every tree.

▶ On new data the error falls at first, and after about twenty trees it rises again. So you keep some data aside, watch this curve, and stop at the lowest point. That's called early stopping. A random forest doesn't need this, because more trees don't make it overfit.

### Gradient descent in function space
<!-- scene: boost-gradient -->

Now to the name. You know gradient descent from neural networks. The loss depends on the parameters, and in every step we move the parameters a bit in the direction where the loss goes down.

▶ Gradient boosting does the same, but it moves the prediction itself instead of parameters. For every data point we calculate in which direction the prediction has to go so that the loss goes down. For the squared loss that's exactly the error, real minus predicted, so the red lines from before. The next tree approximates these directions, and adding the tree is one step of gradient descent.

▶ The CatBoost paper says it in one sentence: gradient boosting is essentially a process of constructing an ensemble predictor by performing gradient descent in a functional space. And Friedman already described it like that in 2001, as numerical optimization in function space, rather than parameter space. It also means that we can use any loss we can differentiate, and that's how the same method does classification.

### Spam probability of one mail
<!-- scene: boost-spam -->

For the spam filter we use the log loss, and the trees move a probability. This is the spam mail from before. It starts at forty percent, because that's the share of spam in the training data. Every tree moves it a little, and after a hundred trees the model says ninety-eight percent spam.

### Spam filter: tree, forest and boosting
<!-- scene: boost-compare -->

And this is the comparison on fifteen hundred new mails. A single deep tree gets eight point six percent wrong. The forest and boosting are close together, three point eight and four point six, and with so few mails I wouldn't call that a clear difference. But look at the size. The forest has more than twenty-three thousand leaves, boosting has less than four hundred. Small trees are enough, because each one works on what the others got wrong.

## Libraries

### XGBoost, LightGBM and CatBoost
<!-- scene: library-three -->

In practice you don't program this yourself. There are three popular libraries, and all of them do what I just showed you, trees trained on the errors with a learning rate. The first one is XGBoost, from the University of Washington. Kaggle published twenty-nine winning solutions in 2015, and seventeen of them used it. By default it grows a tree level by level, and it can add a penalty for complex trees to the loss, so it overfits less.

▶ LightGBM came from Microsoft one year later. It always splits the leaf where the loss drops the most, so a tree can get deep on one side. It's built for speed, which helps when you have millions of rows.

▶ CatBoost is from Yandex. It uses the same split on a whole level, so the trees are symmetric and very fast when they predict. And it can handle categories, like a city or a product, without us turning them into numbers first.

### Three libraries on the spam mails
<!-- scene: library-equal -->

In accuracy I think they're fairly equal. I trained all three on the spam mails with their default settings, ten times, every time with another random split into training and test mails. Each dot is one of these runs. On average they get between four point four and four point seven percent wrong, and the runs of one library are much further apart than the libraries are from each other. In published benchmarks the order changes too, CatBoost is often a little ahead. So I'd start with the one you already know, and look at LightGBM for very large tables and at CatBoost when there are many categories.

## Appendix

### Sources
<!-- scene: appendix-sources -->

Sources, for questions.
