#!/usr/bin/env python3
"""Chapter 6: an XGBoost model on the daily sales of the made-up store (js/store.js) and its SHAP values. Writes js/shap-data.js.

The SHAP values come from the function built into XGBoost. The script also checks that they add up to the prediction, that the shap
package gives the same values, and that LightGBM and CatBoost have such a function too. No scores: the model only explains the method.
Needs Node (it reads the data from js/store.js) and Python packages that are not part of the deck:
  python3 -m venv /tmp/libs && /tmp/libs/bin/pip install numpy xgboost lightgbm catboost shap
  /tmp/libs/bin/python tools/shap_values.py
"""
import json
import subprocess
from importlib.metadata import version
from pathlib import Path

import numpy as np
import shap
from catboost import CatBoostRegressor, Pool
from lightgbm import LGBMRegressor
from xgboost import DMatrix, XGBRegressor

WEB = Path(__file__).resolve().parent.parent
KEYS = ['month', 'week', 'toChristmas', 'weekday', 'weekend', 'discount', 'promotion', 'day', 'temperature', 'holiday']   # as on the slide line-features
DAY = '2025-12-12'   # the day of the data set slide

dump = "import(process.argv[1]).then(() => process.stdout.write(JSON.stringify(Store.days(2024, 2025, 7))))"
rows = json.loads(subprocess.run(['node', '-e', dump, str(WEB / 'js/store.js')], capture_output=True, check=True, text=True).stdout)
X, y = np.array([[r[k] for k in KEYS] for r in rows], float), np.array([r['sales'] for r in rows])

model = XGBRegressor(n_estimators=100, max_depth=3, learning_rate=.1).fit(X, y)
booster, predicted = model.get_booster(), model.predict(X)
values = booster.predict(DMatrix(X), pred_contribs=True)   # one column per feature, the last one is the average prediction
assert np.abs(values.sum(1) - predicted).max() < 1e-4, 'the values have to add up to the prediction'
assert np.abs(shap.TreeExplainer(model).shap_values(X) - values[:, :-1]).max() < 1e-4, 'the shap package has to agree'
light = LGBMRegressor(n_estimators=100, verbose=-1).fit(X, y)
assert np.abs(light.predict(X, pred_contrib=True).sum(1) - light.predict(X)).max() < 1e-6
cat = CatBoostRegressor(iterations=100, verbose=0, allow_writing_files=False).fit(X, y)
assert np.abs(cat.get_feature_importance(Pool(X, y), type='ShapValues').sum(1) - cat.predict(X)).max() < 1e-6


def walk(n):
    if 'leaf' in n:
        return {}
    child = {c['nodeid']: c for c in n['children']}
    return {'feature': KEYS[int(n['split'][1:])], 'no': walk(child[n['yes']]), 'yes': walk(child[n['no']])}   # yes means "smaller" in the dump


def splits(n):
    return [n['feature']] + splits(n['no']) + splits(n['yes']) if n else []


trees = [walk(json.loads(t)) for t in booster.get_dump(dump_format='json')]
day = [r['date'] for r in rows].index(DAY)
out = {'version': version('xgboost'), 'keys': KEYS, 'trees': trees, 'base': round(float(values[day, -1]), 3),
       'day': {'row': {k: rows[day][k] for k in KEYS}, 'values': [round(float(v), 3) for v in values[day, :-1]], 'predicted': round(float(predicted[day]), 3)},
       'toChristmas': [[r['toChristmas'], round(float(v), 3)] for r, v in zip(rows, values[:, KEYS.index('toChristmas')])]}
(WEB / 'js/shap-data.js').write_text('/* Written by tools/shap_values.py from the made-up store. Do not edit by hand. */\nwindow.Shap = ' + json.dumps(out, separators=(',', ':')) + ';\n')

used = [splits(t) for t in trees]
print(f"XGBoost {out['version']}: {len(trees)} trees, {sum(map(len, used))} splits; discount in {sum(u.count('discount') for u in used)} splits of {sum('discount' in u for u in used)} trees")
print(f"{DAY}: average {out['base']:.2f}, prediction {out['day']['predicted']:.2f}; " + ', '.join(f'{k} {v:+.2f}' for k, v in sorted(zip(KEYS, out['day']['values']), key=lambda t: -abs(t[1]))))
dist, effect = np.array(out['toChristmas']).T
print(f"days to Christmas, average SHAP value: up to 35 days {effect[dist <= 35].mean():+.2f}, before that {effect[dist > 35].mean():+.2f} (from {effect[dist > 35].min():+.2f} to {effect[dist > 35].max():+.2f})")
