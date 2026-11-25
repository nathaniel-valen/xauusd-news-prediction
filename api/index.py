import os
import sys

# Add backend directory to Python path so `app.*` imports resolve on Vercel
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.main import app  # noqa: E402, F401
