#!/usr/bin/env python3
"""Reproduce the approved base game assets + Android-only ad overlay."""
import argparse,hashlib,json,shutil
from pathlib import Path
here=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
ap.add_argument("--web-root",type=Path,default=here.parent)
args=ap.parse_args(); root=args.web_root.resolve()
manifest=json.loads((here/'approved_web_manifest.json').read_text())
dest=here/'android/app/src/main/assets/public';dest.mkdir(parents=True,exist_ok=True)
for name,digest in manifest['files'].items():
 source=root/name
 if not source.is_file() or hashlib.sha256(source.read_bytes()).hexdigest()!=digest:raise SystemExit(f'Approved ae9544e game baseline does not match: {name}')
 # No directory deletes or unrelated writes.
 out=dest/name;out.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,out)
for f in (here/'android-web-overlay').rglob('*'):
 if f.is_file():
  out=dest/f.relative_to(here/'android-web-overlay');out.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,out)
print('Approved ae9544e game baseline and Android ad overlay synchronized.')
