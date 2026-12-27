# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck. The comments with slide and click are written by the tools, do not edit them.

## Opening

### Gradient Boosting
<!-- slide 1, click 1 -->
<!-- scene: title -->

Hey everyone. Our topic today is gradient boosting, and you probably know it through libraries like XGBoost, LightGBM and CatBoost. It's one of the standard methods for tabular data. We'll start with what it's used for and why so many still rely on it, even though everybody nowadays talks about neural networks.

## Everyday use

### The sales of a supermarket
<!-- slide 2, click 1 -->
<!-- scene: use-idea -->

The biggest recurring task of data scientists at retail companies is, and always will be, to predict how much revenue they can expect for each day. That's a regression problem.

### A chatbot as a decision tree
<!-- slide 3, click 1 -->
<!-- scene: use-chatbot -->

Gradient boosting is based on decision trees. Everybody knows decision trees from annoying automated support bots. Every question is a split, and depending on our answer we go left or right. At the end there is a leaf with the result, here to restart the router. For the chatbot, somebody had to prepare these splits by hand. For our regression problem, the model finds the splits with an algorithm.

### Three decisions
<!-- slide 4, click 1 -->
<!-- scene: use-decisions -->

Compared to our chatbot, gradient boosting decision trees are specialized on a data set, so they ask questions about our data. These are yes or no questions about the features we have. The leaves at the end are there to regress or to classify our target value, but in this presentation we only look at regression.

In our example we can ask whether the day is a Friday or a Saturday. We can also ask whether Christmas is close. That's maybe not a strong feature in China, but outside of China it is. Or we ask something that's correlated with it, for example whether it's September or later. Depending on the answer, we add a few units to our prediction.

### Many trees, one prediction
<!-- slide 5, click 1 -->
<!-- scene: use-trees -->

A few questions are of course not enough. So we ask them on a larger scale, with many trees, a hundred is a common default, and with many questions in each tree. How many questions we can ask one after another in a tree is called the depth.

When we go through a tree, we get one value at the end. We ask all hundred trees, and each of them contributes its part to the target value. In this example the prediction is a hundred and twenty-seven units for this article on this day.

### Where you meet it
<!-- slide 6, click 1 -->
<!-- scene: use-daily -->

Gradient boosting is used in many use cases of our daily life. Uber used it until twenty twenty-two to calculate arrival times. Stripe used it together with a neural network to detect fraud in card payments, also until twenty twenty-two.

▶ <!-- slide 6, click 2 -->
Banks use it too, for example for decisions about loans. In a survey from twenty twenty-four, banks and insurers in the United Kingdom reported which models are behind their AI applications. About thirty-two percent of these applications rely on gradient boosting, and about ten percent use a transformer architecture.

## Images

### A convolution looks at neighbouring pixels
<!-- slide 7, click 1 -->
<!-- scene: image-convolution -->

Now you might ask why we still need gradient boosting when everybody talks about neural networks. We're at a university that has a lot to do with vehicles, so for many of you the use cases are probably natural language processing, large language models and computer vision.

▶ <!-- slide 7, click 2 -->
On images, transformers and convolutional networks clearly win. Their advantage is that they can make good use of the spatial information in the data. Here we see that with a convolution. A filter with nine weights moves over the image and combines every pixel with its neighbours, and this one finds the vertical edges.

### Pixels of an image and columns of a table
<!-- slide 8, click 1 -->
<!-- scene: image-table -->

For comparison, below the image we now have one row of a table from our sales prediction. The decision tree only takes the weekday and asks whether it's a Friday or a Saturday. The answer is yes, so we add two point two units. The tree doesn't care which columns are next to it.

### Shuffled pixels and columns
<!-- slide 9, click 1 -->
<!-- scene: image-shuffle -->

If we now shuffle the whole image, the spatial information is lost, and with it most of the advantage of neural networks. The filter only finds noise.

For tabular data, shuffling doesn't matter. We mixed the columns, and the decision tree still gives the same answer. Time series are an exception, because there we have to keep the order in time. But in general, gradient boosting is still a reasonable alternative wherever we work with tabular data. The spatial or autoregressive nature of convolutional networks and transformers is no longer needed there, and it's not necessarily an advantage.

### Boosted trees on photos
<!-- slide 10, click 1 -->
<!-- scene: image-errors -->

The other way round it doesn't work, and we can see that in these two studies. In a quite recent comparison from two years ago, XGBoost was trained to classify images, and it failed miserably. It gets about forty-five percent of the photos wrong. ResNet, an architecture that's eleven years old by now, only gets about six percent wrong.

## Tables

### Two competitions and their best three teams
<!-- slide 11, click 1 -->
<!-- scene: table-competitions -->

But if we look at problems where tabular data is the basis, here for example time series, we see that gradient boosting still has its place. Orange is gradient boosting, and purple is neural networks.

In the M5 challenge, the teams had to predict real sales data provided by Walmart. The winner, a student with little experience in forecasting, used LightGBM. That was quite a surprise, because this comparatively simple approach beat thousands of teams, also those with much more complicated models.

A more recent example is HEFTCom. In this challenge, the teams had to predict how much wind and solar energy is produced on the next day. The winner used CatBoost, and the second place was again a boosted trees model, this time not further specified.

### A sales data set
<!-- slide 12, click 1 -->
<!-- scene: table-dataset -->

This is what the sales data of one store can look like in the simplest case. We generated these numbers ourselves. We have the date, the temperature outside, which may be relevant for an ice cream shop, a discount in percent, whether it's a public holiday, and the sales in thousand dollars.

▶ <!-- slide 12, click 2 -->
From the date we can derive some interesting features, for example the month, the week, the day, the weekday, and whether it's a weekend. And, again more relevant outside of China, how many days are left until Christmas. For the ice cream shop, that one probably doesn't matter much.

▶ <!-- slide 12, click 3 -->
We can also derive features from the other columns. From the discount we get whether it's a promotion day, which is a bit of a nonsense feature, because the discount already tells us that. And we can ask how the sales were one week ago, or on average over the last four weeks. In contrast to an LSTM, our model has no memory. With these features we can compensate for that in a primitive way.

## Gradient boosting

### Three frameworks for gradient boosting
<!-- slide 13, click 1 -->
<!-- scene: boost-frameworks -->

These are the three biggest frameworks for gradient boosting. First came XGBoost, written by a PhD student at the University of Washington. Right after that came the paper on LightGBM from Microsoft, and in twenty eighteen the paper on CatBoost from the Russian IT company Yandex.

▶ <!-- slide 13, click 2 -->
Simplified, all three follow the same system in their default settings. They form an initial prediction, which is quite primitive, because it's just the average. Then they calculate the residuals, and for every feature they try to find the best split.

### Average and residuals
<!-- slide 14, click 1 -->
<!-- scene: boost-residuals -->

Here we see the weekly sales of a store, plotted against the week of the year. We start with an initial prediction of fifty-five thousand dollars. That's the average of the sales over the whole data set.

▶ <!-- slide 14, click 2 -->
Now we calculate the residual for every week, so the real sales minus our prediction. In week one that's minus twenty, and in week fifty it's plus fifty-six.

### Histogram of the residuals
<!-- slide 15, click 1 -->
<!-- scene: boost-histogram -->

Now we look at the same residuals as a histogram. If there are several data points for a week, we take their average. Here we have two per week, because the data covers two years. This is also where the name gradient boosting comes from. For our loss function, the squared error, the gradient is just the negative residual.

Now we want to build in our decisions, so the algorithm looks for possible splits. In our prediction model that's the question whether the data point we want to infer is before or after a certain week.

▶ <!-- slide 15, click 2 -->
We want the split that makes the most sense, so the one that divides our data into two groups in the most meaningful way. We'll spare you the exact calculation. In gradient boosting, how meaningful a split is, is called the gain, and we check which split gives us the highest gain. Here that's the question whether we are before or after week forty-six, with a gain of sixty-eight percent.

Up to week forty-six we attribute minus four thousand dollars, and after it plus thirty-four thousand. A leaf can have a negative value, because we have many leaves from different trees, and in the end they are all added up.

### Average and tree 1
<!-- slide 16, click 1 -->
<!-- scene: boost-first-tree -->

And this is what it looks like when we've planted our first tree. We build on our primitive prediction of fifty-five. After week forty-six we add thirty-four, and before that we subtract four.

### Average, tree 1 and tree 2
<!-- slide 17, click 1 -->
<!-- scene: boost-second-tree -->

Now we can look for a second split in the same way, this time on the residuals that are left. The model places it at week eleven, and that's our second tree. So on top of our first split, we add two for the weeks after week eleven, and we subtract seven for the weeks before.

### One histogram per column
<!-- slide 18, click 1 -->
<!-- scene: boost-features -->

We don't only do this with the week, but with all the features in our data set. For every feature we build one histogram of the residuals.

▶ <!-- slide 18, click 2 -->
In every column we look for the best line again. Then we compare the gain of all features and their splits. The feature with the highest gain has the honour of making the next decision in the tree. Here that's the number of days to Christmas, with a gain of fifty-three percent. Its histogram has a very clear distribution that practically invites a split.

### Learning rate
<!-- slide 19, click 1 -->
<!-- scene: boost-learning-rate -->

Here we take the typical hundred trees and try to approximate our simulated data set. The learning rate is quite low with zero point one. That means every additional tree only contributes ten percent of its result. This way no single tree has too much power over the decision, and it also helps against overfitting.

▶ <!-- slide 19, click 2 -->
The green line is the pattern we used to simulate the sales. With a hundred trees, our prediction gets quite close to it.

## Computing time

### Computing time on tables
<!-- slide 20, click 1 -->
<!-- scene: cost-table -->

Another major point is that gradient boosting can be trained on a CPU. Here we see how long it takes to train on a thousand rows with eight CPU cores, with two hundred settings for each model. LightGBM needs seven minutes, XGBoost twelve and CatBoost twenty-eight.

▶ <!-- slide 20, click 2 -->
In contrast, here we see what neural networks needed on a GPU for the same data, fifty-five and seventy-seven minutes. What's interesting is that LightGBM and the neural network TabM reached almost the same accuracy.

### Computing time on time series
<!-- slide 21, click 1 -->
<!-- scene: cost-series -->

Now we compare the computing time on time series, for training and forecast together. The task is to predict the sales of the next four weeks for a thousand time series. LightGBM needs about six seconds, and the popular Temporal Fusion Transformer needs forty-five. LightGBM was less accurate here, but we've already seen with M5 that it doesn't have to be worse, and that it has its place when it comes to the quality of the predictions.

For the inference, the difference is easy to explain. A neural network has to do matrix multiplications for every prediction. The values are multiplied with the weights, a bias is added, and then the next layer follows. A decision tree only checks whether a value is above a certain threshold, yes or no. So on a high level, our trees only compare values and add up the leaves, while a neural network has to do a lot of arithmetic.

## Libraries

### XGBoost
<!-- slide 22, click 1 -->
<!-- scene: library-xgboost -->

Now we look at the differences between the three frameworks, always with the same example. XGBoost lets its trees grow level by level. It splits all nodes of a level before it goes on to the next one. It can also penalize trees with too many leaves or too large values in the leaves. That's a regularization, because such trees quickly overfit and learn noise from the data. If values are missing, XGBoost simply learns a default side for every split.

We can see the framework as the pioneer. In twenty fifteen, seventeen of twenty-nine winning solutions on Kaggle used XGBoost.

### LightGBM
<!-- slide 23, click 1 -->
<!-- scene: library-lightgbm -->

LightGBM lets its trees grow leaf by leaf. It always splits the leaf where the loss drops the most, so the trees can become asymmetric.

LightGBM uses similar methods as XGBoost, but it was built to be faster. In the TabArena comparison from before, it needs seven minutes for a thousand rows and XGBoost needs twelve, with similar accuracy.

### CatBoost
<!-- slide 24, click 1 -->
<!-- scene: library-catboost -->

CatBoost, on the other hand, builds symmetric trees. It always uses the same split on a whole level, so on all sides. Such a tree is simpler, it overfits less, and the inference is very fast.

CatBoost is often the most accurate of the three, but the differences are rather small. In a study with a hundred and four data sets, CatBoost had a better average rank after tuning than XGBoost and LightGBM, and even its default settings were ahead of the other two. But the training is clearly slower. In the comparison from before, CatBoost needs twenty-eight minutes for a thousand rows, where LightGBM needs seven and XGBoost twelve.

## Explainability

### One coefficient or 57 splits
<!-- slide 25, click 1 -->
<!-- scene: explain-coefficient -->

Of course we also want to be able to explain our models. For comparison we can take a multiple linear regression, which has a very strong statistical and econometric foundation. Every feature has a coefficient with a standard error, and we can read its effect directly from these values. One percentage point more discount adds eighty-two dollars per day.

▶ <!-- slide 25, click 2 -->
Gradient boosting is harder to explain. If we look at our hundred trees for the same task, the discount was used in fifty-seven splits in fifty-three of the trees. We can't really do much with this number, and there's no theorem that turns it into an effect.

### SHAP values of one day
<!-- slide 26, click 1 -->
<!-- scene: explain-shap -->

Instead we can use SHAP. It's based on Shapley values from game theory, so here we have a strong scientific foundation again. For every prediction, SHAP gives us one value per feature. This value tells us how far the feature pushes the prediction away from the average.

Here we see that the average day has sales of eight point two thousand dollars. The days to Christmas push that up by six point six, and with all features together we end up at twenty. So a SHAP value always explains the contribution compared to the average prediction, and that's a bit different from a coefficient in a linear regression.

### One coefficient or one value per day
<!-- slide 27, click 1 -->
<!-- scene: explain-contrast -->

Let's look at another feature, the number of days to Christmas. In the multiple linear regression, every day closer to Christmas adds the same sixteen dollars. It doesn't matter whether Christmas is in three days or in three hundred, so the effect is a straight line. With a polynomial regression, for example a quadratic one, the line would become a curve, but we would have to define the shape of the function beforehand, and the effect has to follow this one shape over the whole year.

▶ <!-- slide 27, click 2 -->
With SHAP we can see nonlinear effects. Here we plot the SHAP values of our predictions against the days to Christmas. In the last five weeks before Christmas the effect rises strongly, and that's what we would expect. For most of the year, customers, again outside of China, don't care much about Christmas. But once it's around the corner, everybody runs to the supermarket, and in the last few days the effect gets weaker again. A linear model can't show that.

SHAP has no confidence interval and no p-value, so we can't really test this value statistically. But if the feature engineering was done well, it still tells us a lot about our model.

### Explainability is required
<!-- slide 28, click 1 -->
<!-- scene: explain-required -->

We don't do explainability just for fun, in some countries it's a legal requirement. The European Court of Justice decided that a customer who gets refused in an automated credit check has the right to know why. With SHAP we can ask our model for every single customer how it came to its prediction. And to come back to the survey of the Bank of England, sixty-four percent of the firms use Shapley values to explain their models.

▶ <!-- slide 28, click 2 -->
Neural networks are generally seen as black box models. We can get SHAP values there too, but the values are only approximated, it takes quite some effort, and it doesn't work natively in every framework. For gradient boosting we get exact SHAP values. The method is built into all three frameworks, it's compatible with the shap package, and it runs easily on a normal computer.

Thank you for your attention.

## Appendix

### Sources
<!-- slide 29, click 1 -->
<!-- scene: appendix-sources -->

Sources, for questions.
