"""Ensure every tracked HTML page declares the official BC favicon."""
import subprocess
from pathlib import Path
from html.parser import HTMLParser

class HeadIcons(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_head = False
        self.icons = []
    def handle_starttag(self, tag, attrs):
        if tag == 'head': self.in_head = True
        if tag == 'link' and self.in_head:
            a = dict(attrs)
            if 'icon' in (a.get('rel') or '').lower().split(): self.icons.append(a.get('href'))
    def handle_endtag(self, tag):
        if tag == 'head': self.in_head = False

paths = [Path(p) for p in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if p and Path(p).suffix.lower() in ('.html','.htm')]
allowed = {'/assets/brand-logo-hd.avif','/assets/bc-app-icon.svg','https://beginningconcepts.org/assets/brand-logo-hd.avif','https://beginningconcepts.org/assets/bc-app-icon.svg'}
errors = []
for path in paths:
    parser = HeadIcons()
    parser.feed(path.read_text(encoding='utf-8-sig'))
    if not parser.icons or not set(parser.icons) <= allowed or not any(i.endswith('/brand-logo-hd.avif') for i in parser.icons):
        errors.append(str(path))
for asset in ['assets/brand-logo-hd.avif','assets/bc-app-icon.svg']:
    if not Path(asset).is_file(): errors.append('Missing asset: '+asset)
if errors:
    raise SystemExit('Official favicon missing or incorrect:\n'+'\n'.join(errors))
print(f'Official Beginning Concepts favicon verified across {len(paths)} tracked HTML pages.')
