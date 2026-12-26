#!/usr/bin/env python3
"""The first tree that XGBoost, LightGBM and CatBoost build on the daily sales of the made-up store (js/store.js), eight leaves each.
Writes js/library-data.js.

Only the shape of the trees is shown, nothing is compared: comparisons come from research papers.
Learning rate 1, so a leaf shows the full correction to the average. Every split asks a question, yes means "up to the cut".
Needs Node (it reads the data from js/store.js) and Python packages that are not part of the deck (CatBoost needs Python 3.14 or older):
  python3 -m venv /tmp/libs && /tmp/libs/bin/pip install numpy xgboost lightgbm catboost
  /tmp/libs/bin/python tools/library_trees.py
"""
import json
import subprocess
import tempfile
from importlib.metadata import version
from pathlib import Path

import numpy as np

WEB = Path(__file__).resolve().parent.parent
KEYS = ['month', 'week', 'toChristmas', 'weekday', 'weekend', 'discount', 'promotion', 'day', 'temperature', 'holiday']   # as in shap_values.py
YES_NO = {'weekend', 'promotion', 'holiday'}

dump = "import(process.argv[1]).then(() => process.stdout.write(JSON.stringify(Store.days(2024, 2025, 7))))"
rows = json.loads(subprocess.run(['node', '-e', dump, str(WEB / 'js/store.js')], capture_output=True, check=True, text=True).stdout)
X, y = np.array([[r[k] for k in KEYS] for r in rows], float), np.array([r['sales'] for r in rows])
mean = y.mean()


def node(f, below, low, high, order=None):
    """One split. below: the rows of the data set on the low side; the cut is the largest value among them."""
    if KEYS[f] in YES_NO:
        return {'feature': KEYS[f], 'order': order, 'yes': high, 'no': low}
    return {'feature': KEYS[f], 'cut': float(X[below, f].max()), 'order': order, 'yes': low, 'no': high}


def leaf(value):
    return {'value': round(float(value), 3)}


def xgboost_tree():
    from xgboost import DMatrix, train
    data = DMatrix(X, y)
    model = train({'max_depth': 3, 'learning_rate': 1}, data, 1)

    def walk(n):
        if 'leaf' in n:
            return leaf(n['leaf'])
        child, f = {c['nodeid']: c for c in n['children']}, int(n['split'][1:])
        return node(f, X[:, f] < n['split_condition'], walk(child[n['yes']]), walk(child[n['no']]))   # yes means "smaller" in the dump
    root = walk(json.loads(model.get_dump(dump_format='json')[0]))
    level, k = [root], 0
    while level:   # level by level
        for n in level:
            k += 1
            n['order'] = k
        level = [c for n in level for c in (n['yes'], n['no']) if 'feature' in c]
    return root, model.predict(data)


def lightgbm_tree():
    from lightgbm import Dataset, train
    model = train({'objective': 'regression', 'num_leaves': 8, 'learning_rate': 1, 'verbose': -1}, Dataset(X, y), 1)

    def walk(n):
        if 'leaf_value' in n:
            return leaf(n['leaf_value'] - mean)   # the first tree of LightGBM contains the average
        f = n['split_feature']
        return node(f, X[:, f] <= n['threshold'], walk(n['left_child']), walk(n['right_child']), n['split_index'] + 1)
    return walk(model.dump_model()['tree_info'][0]['tree_structure']), model.predict(X)


def catboost_tree():
    from catboost import CatBoost, Pool
    model = CatBoost({'loss_function': 'RMSE', 'iterations': 1, 'depth': 3, 'learning_rate': 1, 'verbose': 0, 'allow_writing_files': False}).fit(Pool(X, y))
    with tempfile.TemporaryDirectory() as folder:
        model.save_model(folder + '/m.json', format='json')
        tree = json.loads(Path(folder, 'm.json').read_text())['oblivious_trees'][0]
    splits, values = tree['splits'], tree['leaf_values']

    def walk(level, index):
        if level == len(splits):
            return leaf(values[index])
        s = splits[level]
        f = s['float_feature_index']
        return node(f, X[:, f] <= s['border'], walk(level + 1, index), walk(level + 1, index | 1 << level), level + 1)
    return walk(0, 0), model.predict(X)


def answer(n, row):
    while 'feature' in n:
        v = row[KEYS.index(n['feature'])]
        n = n['yes'] if (v <= n['cut'] if 'cut' in n else v == 1) else n['no']
    return n['value']


def show(n, depth):
    if 'feature' not in n:
        return print('  ' * depth + f"{n['value']:+.1f}")
    print('  ' * depth + f"{n['order']}: {n['feature']} " + (f"<= {n['cut']:g}" if 'cut' in n else ''))
    show(n['yes'], depth + 1)
    show(n['no'], depth + 1)


out = {}
for name, build in [('XGBoost', xgboost_tree), ('LightGBM', lightgbm_tree), ('CatBoost', catboost_tree)]:
    tree, predicted = build()
    assert max(abs(mean + answer(tree, x) - p) for x, p in zip(X, predicted)) < .01, name + ': the drawn tree has to give the prediction of the model'
    out[name] = {'version': version(name.lower()), 'tree': tree}
    print(name, out[name]['version'])
    show(tree, 1)
(WEB / 'js/library-data.js').write_text('/* Written by tools/library_trees.py from the made-up store. Do not edit by hand. */\nwindow.Libraries = ' + json.dumps(out) + ';\n')
