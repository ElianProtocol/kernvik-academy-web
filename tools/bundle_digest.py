"""Print the digest for an independently reviewed private bundle. Never commit the bundle."""
import hashlib
import json
from pathlib import Path
import sys

pages = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["pages"]
data = json.dumps([pages["academy"], pages["watchlist"]], ensure_ascii=False, separators=(",", ":"))
print(hashlib.sha256(data.encode("utf-8")).hexdigest())
