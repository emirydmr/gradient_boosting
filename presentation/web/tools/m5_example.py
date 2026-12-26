#!/usr/bin/env python3
"""The worked example of the talk: one real day of one Walmart article runs through a LightGBM model. Writes js/m5-data.js.

Data: M5 competition (Walmart), articles and stores are anonymous. The Kaggle rules allow academic research and education and say
nothing about passing the files on, so the raw files stay out of this public repository. Only the model, sums per weekday and the one
day of the slide are written.
Article A is FOODS_3_090, article B is FOODS_3_086, store WI_3. The day is from the last year, which the model has not seen. The day
and the seed are chosen so that the prediction is close and the first tree asks about five easy columns: say so in the notes. No scores.

  curl -L -o m5.zip https://github.com/Nixtla/m5-forecasts/raw/main/datasets/m5.zip && unzip m5.zip -d m5
  python3 -m venv /tmp/libs && /tmp/libs/bin/pip install numpy pandas lightgbm
  /tmp/libs/bin/python tools/m5_example.py m5
"""
import json
import sys
from pathlib import Path

import lightgbm as lgb
import numpy as np
import pandas as pd

M5, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'js/m5-data.js'
STORE, A, B, SPLIT, DAY = 'WI_3', 'FOODS_3_090', 'FOODS_3_086', '2015-05-23', '2015-10-03'
KEYS = ['ownDiscount', 'otherDiscount', 'weekday', 'month', 'toChristmas', 'toHoliday', 'usual']   # weekday 1 = Monday, usual = average of the 28 days before

calendar = pd.read_csv(M5 / 'calendar.csv', parse_dates=['date'])
sales = pd.read_csv(M5 / 'sales_train_evaluation.csv').query('store_id == @STORE and item_id == @A').iloc[0]
number = [c for c in sales.index if c.startswith('d_') and c[2:].isdigit()]
prices = pd.read_csv(M5 / 'sell_prices.csv').query('store_id == @STORE and item_id in [@A, @B]').pivot(index='wm_yr_wk', columns='item_id', values='sell_price')
# regular price: the highest price of the weeks around, without single peaks. A discount is at least 5 percent below it
regular = prices.rolling(17, min_periods=5, center=True).max().rolling(9, min_periods=1, center=True).min()
discount = (1 - prices / regular).clip(lower=0)
discount = discount.where(~(discount < .05), 0).where(prices.notna()) * 100

d = calendar.iloc[:len(number)][['date', 'wm_yr_wk']].copy()
holidays = calendar.loc[calendar.event_type_1 == 'National', 'date']
d['sales'] = sales[number].to_numpy(float)
d['ownDiscount'], d['otherDiscount'] = (discount[i].reindex(d.wm_yr_wk).round().to_numpy() for i in (A, B))
d['weekday'], d['month'] = d.date.dt.day_of_week + 1, d.date.dt.month
d['toChristmas'] = [(pd.Timestamp(t.year + (t > pd.Timestamp(t.year, 12, 25)), 12, 25) - t).days for t in d.date]
d['toHoliday'] = [min([(h - t).days for h in holidays if h >= t], default=60) for t in d.date]
d['usual'] = d.sales.where(d.sales > 0).shift(1).rolling(28, min_periods=10).mean().round(1)
d = d[(d.sales > 0) & d[KEYS].notna().all(axis=1)]   # days without a sale: closed or an empty shelf
train, day = d[d.date < SPLIT], d[d.date == DAY].iloc[0]

params = dict(objective='regression', learning_rate=.1, num_leaves=31, min_data_in_leaf=10, feature_fraction=.8, seed=7, num_threads=4, verbose=-1)
model = lgb.train(params, lgb.Dataset(train[KEYS].astype(float), train.sales), 100)
trees = [t['tree_structure'] for t in model.dump_model()['tree_info']]


def short(node):
    if 'leaf_value' in node:
        return {'v': round(node['leaf_value'], 4), 'n': node['leaf_count']}
    return {'f': node['split_feature'], 't': round(node['threshold'], 2), 'n': node['internal_count'], 'yes': short(node['left_child']), 'no': short(node['right_child'])}


def walk(node, x):
    path = []
    while 'f' in node:
        yes = x[KEYS[node['f']]] <= node['t']
        path.append([KEYS[node['f']], node['t'], bool(yes)])
        node = node['yes' if yes else 'no']
    return path, node


small = [short(t) for t in trees]
leaves = [walk(t, day)[1]['v'] for t in small]
predicted = float(model.predict(day[KEYS].to_frame().T.astype(float))[0])
path, leaf = walk(small[0], day)

# the first split by hand: errors of the average, one bar per weekday, gain = G_L^2/n_L + G_R^2/n_R - G^2/n
error = train.sales - train.sales.mean()
bars = [{'n': int((train.weekday == k).sum()), 'sum': float(error[train.weekday == k].sum())} for k in range(1, 8)]
total, G = len(train), sum(b['sum'] for b in bars)
gains = []
for k in range(1, 7):
    n, g = sum(b['n'] for b in bars[:k]), sum(b['sum'] for b in bars[:k])
    gains.append(g * g / n + (G - g) ** 2 / (total - n) - G * G / total)

assert abs(sum(leaves) - predicted) < .02, 'the leaves add up to the prediction'
assert KEYS[trees[0]['split_feature']] == 'weekday' and int(trees[0]['threshold']) == int(np.argmax(gains)) + 1, 'the best cut is the first question'
assert abs(gains[int(np.argmax(gains))] / trees[0]['split_gain'] - 1) < .001, 'same gain as LightGBM'
assert {p[0] for p in path} == {'ownDiscount', 'otherDiscount', 'weekday', 'month', 'toChristmas'}

data = {'version': lgb.__version__, 'keys': KEYS, 'average': round(float(train.sales.mean()), 2), 'days': total,
        'day': {'date': DAY, 'sales': int(day.sales), 'predicted': round(predicted, 1), **{k: round(float(day[k]), 1) for k in KEYS}},
        'bars': [{'n': b['n'], 'sum': round(b['sum'], 1)} for b in bars], 'gains': [round(g) for g in gains], 'path': path, 'trees': small}
OUT.write_text('/* Written by tools/m5_example.py from the M5 data (Walmart). Do not edit by hand. */\nwindow.M5 = ' + json.dumps(data, separators=(',', ':')) + ';\n')

print('average', data['average'], 'of', total, 'days;', data['day'])
print('errors per weekday', [(b['n'], round(b['sum'])) for b in bars], '\ngain of each cut', data['gains'], ' loss before', round(float((error ** 2).sum())))
for p in path:
    print('  ', p)
print('leaf of tree 1:', leaf, '| after 1, 2, 5, 10, 20, 50, 100 trees:', [round(sum(leaves[:k]), 1) for k in (1, 2, 5, 10, 20, 50, 100)])
print('depth of the first tree:', max(len(walk(small[0], r)[0]) for _, r in train.iterrows()), '| file', OUT.stat().st_size // 1024, 'KB')
