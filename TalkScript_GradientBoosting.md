# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck.

## Opening

### Gradient Boosting
<!-- scene: title -->

Hey everyone. Our topic today is gradient boosting, and you probably know it through libraries like XGBoost, LightGBM and CatBoost. It's one of the standard methods for tabular data. We'll start with what it's used for and why so many still rely on it, even though everybody nowadays talks about neural networks.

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

Gradient boosting is used in many applications we know from everyday life. Uber used XGBoost to predict arrival times, and Stripe used it together with a neural network to detect fraud in card payments. Both switched to neural networks only in twenty twenty-two. Banks in the UK use gradient boosting for decisions about loans.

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

▶ All three work in roughly the same way. They form an initial prediction, and that's the average of the target value. Then they search for the best split. We go through these two steps now.

### Average and residuals
<!-- scene: boost-residuals -->

Here we see the weekly sales of a store over two years, and every dot is one week. Our first prediction is the average of all weeks, fifty-five thousand dollars.

▶ The residual is the sales minus our prediction. In week one the residual is minus twenty, and in week fifty it's plus fifty-six.

### Histogram of the residuals
<!-- scene: boost-histogram -->

Here we turn the residuals into a histogram. Each bar is one week and shows the average of its two residuals, because our data has two years. Orange means that the prediction has to go up, and blue means that it has to go down. In gradient boosting the trees are trained on the gradients of the loss. Our loss is the squared error, and there the gradient is the negative residual, so it's the same number with the opposite sign.

▶ A split is a line in this histogram. It makes two groups, and each group gets the average of its residuals as correction. We calculate this for every possible line and compare the gain, that's how far the loss falls. The gain is highest after week forty-six, there the loss falls by sixty-eight percent. The weeks before it get minus four. All bars after it pull the prediction up, so these weeks get plus thirty-four. This line is the split of our first tree.

### Average and tree 1
<!-- scene: boost-first-tree -->

This decision is our first tree. Up to week forty-six we subtract four from the average, and after week forty-six we add thirty-four. The orange line is our new prediction, and the residuals before Christmas are smaller now.

### Average, tree 1 and tree 2
<!-- scene: boost-second-tree -->

Then we calculate the residuals again and train the second tree on them. It splits after week eleven. The second tree is the second part of our ensemble. It doesn't change the first tree, it corrects the error that is left. Our prediction is now the average plus tree one plus tree two.

### One histogram per column
<!-- scene: boost-features -->

Until now we only used the week. Our data set has more columns, so we build one histogram of the residuals for each column. Weekend, promotion and public holiday only have two bars, yes on the left and no on the right.

▶ In every column we search for the best line again. Then we compare the gain of all columns, and the column with the highest gain becomes the decision of the tree. Here that's the days to Christmas with fifty-three percent.

### Learning rate
<!-- scene: boost-learning-rate -->

Here we train a hundred trees one after another. The learning rate is zero point one, so we only add ten percent of the value of each tree. That way the prediction gets closer to the data in small steps, and no single tree has too much influence.

▶ The green line is the pattern we used to generate the sales. With a hundred trees our prediction follows it quite well, although every tree has only one split.

## Computing time

### Computing time on tables
<!-- scene: cost-table -->

To train gradient boosting, a CPU is enough. Here we see the training time for a thousand rows on eight CPU cores, with two hundred settings for each model. LightGBM needs seven minutes, XGBoost twelve and CatBoost twenty-eight.

▶ TabM and ModernNCA are neural networks for tables. They were trained on a GPU and need fifty-five and seventy-seven minutes. With tuning, LightGBM and TabM have about the same accuracy in this benchmark.

### Computing time on time series
<!-- scene: cost-series -->

Here we compare the computing time on time series. The task is to predict the weekly sales of the next four weeks for a thousand time series.

All models ran on the same computer. LightGBM needs about six seconds for training and prediction, the Temporal Fusion Transformer forty-five and PatchTST fifty-four. This is only the computing time. There were no prices and promotions as features in this test, and LightGBM was less accurate than the Temporal Fusion Transformer. In M5 these features existed, and LightGBM won.

## Libraries

### XGBoost
<!-- scene: library-xgboost -->

Now we look at the differences between the three frameworks. For each of them we see its first tree on the daily sales of our store. The features are the same as before, for example the days to Christmas, the weekday and the discount. The leaves show how much the tree adds to the average, and the numbers show the order of the splits. XGBoost grows level by level, so it splits all nodes of a level before it starts the next one.

XGBoost can also penalize complex trees. A tree is complex when it has many leaves or large values in the leaves, and such a tree quickly learns the noise in the data. So the penalty reduces overfitting. For missing values, every split learns a default side.

XGBoost is the pioneer of the three. Kaggle is a platform for machine learning competitions, and of the twenty-nine winning solutions on its blog in twenty fifteen, seventeen used XGBoost.

### LightGBM
<!-- scene: library-lightgbm -->

LightGBM grows leaf by leaf. It always splits the leaf where the loss drops the most, so the tree can be deeper on one side. Here that's the side with more than thirty-four days to Christmas.

LightGBM uses the same method as XGBoost, but it was built to train faster. In the TabArena comparison it needs seven minutes per thousand rows, and XGBoost needs twelve. The accuracy is similar.

### CatBoost
<!-- scene: library-catboost -->

CatBoost builds symmetric trees. It uses the same split on a whole level, here the temperature on the second level and the weekday on the third. Such a tree is simpler, so there's less overfitting, and the prediction is very fast.

CatBoost is often the most accurate of the three, but the differences are small. In a study with a hundred and four data sets, CatBoost with default settings had a better average rank than XGBoost and LightGBM after tuning. The training is slower, in TabArena it needs twenty-eight minutes per thousand rows.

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

## Appendix

### Sources
<!-- scene: appendix-sources -->

Sources, for questions.
