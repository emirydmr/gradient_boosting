#!/usr/bin/env python3
"""Chapter 5: XGBoost, LightGBM and CatBoost on the spam mails, each with its default settings, on ten random splits into
training and test mails. Writes js/library-data.js. Split 1 is the one of tools/spam_models.mjs. Runs about a minute. Needs Python packages that are not part of the deck:
  python3 -m venv /tmp/libs && /tmp/libs/bin/pip install numpy scikit-learn xgboost lightgbm catboost
  /tmp/libs/bin/python tools/library_models.py
"""
import json
from importlib.metadata import version
from pathlib import Path

import numpy as np
from catboost import CatBoostClassifier
from lightgbm import LGBMClassifier
from xgboost import XGBClassifier

WEB = Path(__file__).resolve().parent.parent
data = np.loadtxt(WEB.parent.parent / 'data/spambase/spambase.data', delimiter=',')
TEST = 1534


def rng(seed):
    """mulberry32, the random numbers of the JavaScript tools."""
    mask = 0xFFFFFFFF
    while True:
        seed = (seed + 0x6D2B79F5) & mask
        t = ((seed ^ (seed >> 15)) * (1 | seed)) & mask
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & mask)) & mask) ^ t
        yield ((t ^ (t >> 14)) & mask) / 4294967296


def split(seed):
    """Shuffled row numbers, the first 1,534 are for testing. Seed 1 is the split of the slides."""
    order, r = list(range(len(data))), rng(seed)
    for i in range(len(order) - 1, 0, -1):
        j = int(next(r) * (i + 1))
        order[i], order[j] = order[j], order[i]
    return order[TEST:], order[:TEST]


MODELS = [
    ('XGBoost', 'XGBClassifier', lambda: XGBClassifier()),
    ('LightGBM', 'LGBMClassifier', lambda: LGBMClassifier(verbose=-1)),
    ('CatBoost', 'CatBoostClassifier', lambda: CatBoostClassifier(verbose=0, allow_writing_files=False)),
]


def wrong(make, seed):
    train, test = split(seed)
    model = make().fit(data[train, :-1], data[train, -1].astype(int))
    return 100 * float(np.mean(model.predict(data[test, :-1]) != data[test, -1]))


out = []
for name, call, make in MODELS:
    errors = [round(wrong(make, seed), 3) for seed in range(1, 11)]
    out.append({'name': name, 'call': call, 'version': version(name.lower()), 'wrong': errors})
    print(f"{name} {out[-1]['version']}: mean {np.mean(errors):.2f} % wrong, from {min(errors):.1f} to {max(errors):.1f}; split 1: {errors[0]:.1f}")
(WEB / 'js/library-data.js').write_text(
    '/* Written by tools/library_models.py from the Spambase data (UCI, CC BY 4.0). Do not edit by hand. */\n'
    'window.Libraries = ' + json.dumps(out) + ';\n')
