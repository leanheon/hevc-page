#!/bin/sh
set -e
cd "$(dirname "$0")"
if [ ! -x .venv/bin/python ]; then python3 -m venv .venv; fi
.venv/bin/python -c 'from PIL import Image' 2>/dev/null || .venv/bin/python -m pip install "Pillow>=11.3"
exec .venv/bin/python server.py
