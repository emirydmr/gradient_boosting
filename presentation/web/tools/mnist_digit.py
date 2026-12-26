#!/usr/bin/env python3
"""One handwritten digit of MNIST (LeCun, Cortes, Burges) for the slides about images. Writes js/digit-data.js.

  curl -LO https://ossci-datasets.s3.amazonaws.com/mnist/t10k-images-idx3-ubyte.gz
  python3 tools/mnist_digit.py t10k-images-idx3-ubyte.gz 18
"""
import gzip
import json
import sys
from pathlib import Path

raw, index = gzip.open(sys.argv[1]).read(), int(sys.argv[2])
assert raw[:16] == bytes([0, 0, 8, 3, 0, 0, 39, 16, 0, 0, 0, 28, 0, 0, 0, 28]), 'the MNIST test images'
pixels = list(raw[16 + 784 * index:16 + 784 * (index + 1)])
if '--show' in sys.argv:
    print('\n'.join(''.join('#' if v > 128 else '.' for v in pixels[r * 28:r * 28 + 28]) for r in range(28)))
out = Path(__file__).resolve().parent.parent / 'js/digit-data.js'
out.write_text(f'/* Written by tools/mnist_digit.py: test image {index} of MNIST, 28 x 28 pixels, 0 to 255. Do not edit by hand. */\nwindow.Digit = {json.dumps(pixels, separators=(",", ":"))};\n')
