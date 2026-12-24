# Talk script: Gradient Boosting

Edit the speaker notes below. Keep each scene ID comment. Text before the first ▶ is step 1. A line starting with ▶ starts the next click step. Keep one note per click in the deck.

## Opening

### Gradient Boosting
<!-- scene: title -->

Hi everyone. Today I'd like to talk about gradient boosting. Don't worry if you've never heard of it, we'll build it from zero.

### Agenda
<!-- scene: agenda hidden -->

Placeholder: the roadmap goes here.

### One student against thousands of teams
<!-- scene: opening-teams -->

Let me start with a competition. In 2020, Walmart shared its sales data for a competition. The question: how much will we sell in the next twenty-eight days? Every dot here is one team that tried. More than five and a half thousand teams.

▶ And this one won. An undergraduate student. So what did they use? We'll come back to that. First we go from Walmart to something much smaller.

### Two kinds of questions
<!-- scene: opening-questions -->

An ice cream shop. We want to learn from the past to answer a question about something new. And there are two kinds of questions. The first one: how many ice creams will we sell tomorrow?

▶ The second one: a guest walks in. Do they want ice cream or coffee?

▶ The difference is the answer. How many, that's a number, and it's called regression. Which one, that's a class, and it's called classification.

▶ And you find both everywhere. What does the house cost, how long does the delivery take: numbers. Is this mail spam, is this payment fraud: classes. Today we do both, always next to each other.

### Regression: how many?
<!-- scene: opening-number -->

Let's look at the number first. This dot is one day. It was twenty-four degrees and we sold a hundred and thirty-two ice creams.

▶ And these are forty days. To the right it gets warmer, upwards we sell more. I made this shop up, so everything stays small and simple.

▶ Tomorrow it's twenty-seven degrees. How many ice creams should we make?

### Classification: which one?
<!-- scene: opening-class -->

Now the class. This is one guest. They came on a warm afternoon and ordered ice cream.

▶ And here are eighty guests. Pink is ice cream, brown is coffee. To the right it's warmer again, but now upwards means later in the day.

▶ A new guest comes in. It's thirty-three degrees, eleven in the morning. Ice cream or coffee? What would you say?

## Ask a line

### Ask a line
<!-- scene: line -->

Let's start with the simplest thing we know, a straight line.

### OLS
<!-- scene: line-ols -->

For the number that's OLS, ordinary least squares. You've probably all seen it. The red sticks are the gaps between the line and the real days. We square them, add them up, and take the line where this sum is the smallest.

▶ Then we just read off the answer. Twenty-seven degrees, a hundred and twenty-seven ice creams.

▶ But look at the gaps. Around twenty-seven degrees almost all days are higher than the line. And when it gets really hot, people stay at home and we sell less. The line can't follow that, because it can't bend.

### A straight border
<!-- scene: line-border -->

For the class, the classic is logistic regression. It draws a border: on one side it says ice cream, on the other side coffee. And this border is also a straight line.

▶ For our guest it says ice cream.

▶ But look at the morning, hardly anybody orders ice cream there, even when it's hot. People want their coffee first. So the pattern has a corner: warm, and after lunch. A straight line can't draw a corner, so it gets these guests wrong.

## Ask one tree

### Ask one tree
<!-- scene: tree -->

So we need something that can bend and that can make corners. The simplest way is to ask questions.

### One question
<!-- scene: tree-question -->

A decision tree asks yes or no. Its first question here: is it over twenty-two degrees? It tries all possible cuts and takes the best one.

▶ On each side it just takes the average. Cool day: about forty. Warm day: about a hundred and fifty. Not great yet, but it's not a line anymore.

### Two more questions
<!-- scene: tree-more-questions -->

Now each side may ask once more. And look what it finds on the right: over thirty-three degrees we sell less. Nobody told it that, it found it in the data.

### The same for classes
<!-- scene: tree-class -->

And with classes it works exactly the same way. First question: is it over twenty-one degrees? On each side we don't take the average now, we take the majority. Cold means coffee, warm means ice cream.

▶ The second question is about the time: after half past twelve? And there is our corner. The hot morning is now coffee, so our guest gets a coffee.

### Too many questions
<!-- scene: tree-too-many -->

So why don't we just keep asking? Because then you get this. Forty days, forty answers. Every dot is hit exactly. It looks perfect, but it just learned everything by heart, also the luck of every single day.

▶ And here you see the problem. Same shop, forty other days, and we get a completely different tree. You can't really trust any one of them.

## Ask many at once

### Ask many at once
<!-- scene: forest -->

If you can't trust one, ask a hundred.

### The average is calm
<!-- scene: forest-average -->

That's a random forest. Every tree gets its own random mix of days, so every tree is nervous in its own way. The thin lines are single trees. The thick line is the average. The more trees, the calmer it gets.

▶ Green is the true pattern. I made this shop up, so I know it. The forest gets pretty close, because a lot of the luck cancels out.

### The vote
<!-- scene: forest-vote -->

And for classes the forest votes. Every little tree here says what our guest wants, and the majority wins. Three trees say ice cream, ninety-seven say coffee. So now we also know how sure the forest is. Where the colour gets pale, the trees don't agree.

### The same mistake
<!-- scene: forest-same-mistake -->

But averaging only helps when the trees are wrong in different ways. Let's take tiny trees now, one question each, and ask a hundred of them again.

▶ And it stays wrong. In the red parts they all make the same mistake: with one question, nobody can see that it gets too hot. A hundred opinions, one blind spot. And tree number one hundred has no idea what the first ninety-nine got wrong. What if it did?

## Ask one after another

### Ask one after another
<!-- scene: boost -->

That's boosting. We don't ask a hundred trees at the same time. We ask them one after another.

### Tree 1 and its gaps
<!-- scene: boost-first-tree -->

Here's our shop, six weeks in summer. Every dot is one day, the grey stripes are the weekends. Below you see what the tree is allowed to know: promotions, holidays, hot days. And this is tree number one. Two questions, four possible answers, that's all it gets. It found the weekend by itself, and it found that a promotion on a weekend brings a lot.

▶ But look at the red part. That's the gap between what the tree says and what we really sold. On average about fifteen items a day. Part of that is luck, but part of it the tree just didn't see.

### Tree 2 learns the gaps
<!-- scene: boost-learn-gaps -->

And now comes the whole idea of this talk. We take the gaps, and we put them on their own line. Above zero: we sold more than predicted. Below zero: less.

▶ The next tree never sees the sales. It only sees the gaps. So it asks a new question: is it over twenty-four degrees? Of course. The first tree had no question left for the weather.

### Add tree 2
<!-- scene: boost-add-tree -->

Then we just add it on top. First tree plus second tree. The orange line moves up on the hot days, and the gaps get smaller. That's it. That's boosting. The rest is repeating this.

### Tree 3
<!-- scene: boost-tree-3 -->

Tree three looks at what is still left. It finds something small: people buy a bit more later in the week. Again we add it, again the gaps shrink.

### Tree 4 asks for the date
<!-- scene: boost-tree-4 -->

And tree four? It asks: is it after the fourteenth? I made this shop, so I can tell you: the date does nothing here. This tree is learning noise. Look at the first holiday: we now predict less than zero sales. The average gap still gets a bit smaller, but only on days it already knows. So we have two questions now. How big should a step be, and when do we stop?

### Small steps, and when to stop
<!-- scene: boost-small-steps -->

Now we test on the next year, days the model has never seen. To the right we add more and more trees. With full steps it's great after three trees, and then it gets worse and worse, because it keeps learning noise. The grey part at the bottom is pure luck, nobody gets below that.

▶ So we do something that feels strange. We take each tree, but we only believe ten percent of it. Now we need more trees, but one lucky tree can't do much damage anymore, and we end up lower. This ten percent is the learning rate.

▶ And even with small steps, at some point it only gets worse. So you keep some days aside, you watch this curve, and you stop at the bottom. A forest doesn't have this problem: more trees don't hurt it. Boosting you have to stop.

### Forest against boosting
<!-- scene: boost-vs-forest -->

Now side by side. Same shop, same kind of small trees, a hundred on each side. Green is the true pattern, red is how far we're off. On the left all trees are asked at the same time and we take the average. After a few trees nothing happens anymore, they all make the same mistake. On the right every tree gets to fix what is still wrong.

▶ To be fair, you wouldn't normally build a forest like this. A normal forest grows deep trees, and then it's a lot better. But it shows the difference: a forest needs strong trees and calms them down. Boosting takes weak trees and makes them strong.

## Appendix

### Sources
<!-- scene: appendix-sources -->

Sources, for questions.
