#!/usr/bin/env python3
"""Chapter 5: the first tree that XGBoost, LightGBM and CatBoost build on the spam mails, eight leaves each. Writes js/library-data.js.

Only the shape of the trees is shown, nothing is compared: comparisons come from research papers.
Needs Python packages that are not part of the deck:
  python3 -m venv /tmp/libs && /tmp/libs/bin/pip install numpy scikit-learn xgboost lightgbm catboost
  /tmp/libs/bin/python tools/library_trees.py
"""
import json
import tempfile
from importlib.metadata import version
from pathlib import Path

import numpy as np
from catboost import CatBoostClassifier
from lightgbm import LGBMClassifier
from xgboost import XGBClassifier

WEB = Path(__file__).resolve().parent.parent
SPAM = WEB.parent.parent / 'data/spambase'
data = np.loadtxt(SPAM / 'spambase.data', delimiter=',')
X, y = data[:, :-1], data[:, -1].astype(int)
names = [line.rsplit(':', 1)[0].strip() for line in (SPAM / 'spambase.names').read_text().splitlines()
         if line.startswith(('word_', 'char_', 'capital_'))]


def label(f):
    name = names[f]
    if name.startswith('capital'):
        return {'capital_run_length_average': 'capitals, average', 'capital_run_length_longest': 'capitals, longest', 'capital_run_length_total': 'capitals, total'}[name]
    return name.split('_freq_')[1]


def node(f, cut, no, yes, order=None):
    return {'name': label(f), 'cut': round(float(cut), 3), 'order': order, 'no': no, 'yes': yes}


def xgboost_tree():
    model = XGBClassifier(n_estimators=1, max_depth=3).fit(X, y)

    def walk(n):
        if 'leaf' in n:
            return {'value': n['leaf']}
        child = {c['nodeid']: c for c in n['children']}
        return node(int(n['split'][1:]), n['split_condition'], walk(child[n['yes']]), walk(child[n['no']]))   # yes means "smaller"
    root = walk(json.loads(model.get_booster().get_dump(dump_format='json')[0]))
    level, k = [root], 0
    while level:   # level by level
        for n in level:
            k += 1
            n['order'] = k
        level = [c for n in level for c in (n['no'], n['yes']) if 'name' in c]
    return root


def lightgbm_tree():
    model = LGBMClassifier(n_estimators=1, num_leaves=8, verbose=-1).fit(X, y)

    def walk(n):
        if 'leaf_value' in n:
            return {'value': n['leaf_value']}
        return node(n['split_feature'], n['threshold'], walk(n['left_child']), walk(n['right_child']), n['split_index'] + 1)
    return walk(model.booster_.dump_model()['tree_info'][0]['tree_structure'])


def catboost_tree():
    model = CatBoostClassifier(iterations=1, depth=3, verbose=0, allow_writing_files=False).fit(X, y)
    with tempfile.TemporaryDirectory() as folder:
        model.save_model(folder + '/m.json', format='json')
        tree = json.loads(Path(folder, 'm.json').read_text())['oblivious_trees'][0]
    splits, values = tree['splits'], tree['leaf_values']

    def walk(level, index):
        if level == len(splits):
            return {'value': values[index]}
        s = splits[level]
        return node(s['float_feature_index'], s['border'], walk(level + 1, index), walk(level + 1, index | 1 << level), level + 1)
    return walk(0, 0)


out = {name: {'version': version(name.lower()), 'tree': tree()} for name, tree in
       [('XGBoost', xgboost_tree), ('LightGBM', lightgbm_tree), ('CatBoost', catboost_tree)]}


def show(n, depth=0):
    if 'name' not in n:
        return
    print('  ' * depth + f"{n['order']}: {n['name']} > {n['cut']}")
    show(n['no'], depth + 1)
    show(n['yes'], depth + 1)


for name, entry in out.items():
    print(name, entry['version'])
    show(entry['tree'], 1)
(WEB / 'js/library-data.js').write_text('/* Written by tools/library_trees.py from the Spambase data (UCI, CC BY 4.0). Do not edit by hand. */\nwindow.Libraries = ' + json.dumps(out) + ';\n')
