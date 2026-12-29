"""Exercise the same static-file whitelist as the Pages deployment, locally."""
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]
workflow = (root / '.github/workflows/pages.yml').read_text()
block = re.search(r'run: \|\n(.*?)(?=      - name:)', workflow, re.S).group(1)
script = '\n'.join(line[10:] for line in block.splitlines()).replace('_site', 'work/portfolio/site')
subprocess.run(['bash', '-eu', '-c', script], cwd=root, check=True)
