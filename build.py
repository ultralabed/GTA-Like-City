"""Glue the small files in src/ into one page.

  src/page.html   the page: styles, buttons, and the links to three.js
  src/js/*.js     the game, in the order of the numbers in the file names

Writes room.html (the page content) and index.html (the same thing as a full page you can open or host).
Run:  python3 build.py
"""
import glob
page = open('src/page.html', encoding='utf8').read()
js = ''.join(open(f, encoding='utf8').read() + '\n' for f in sorted(glob.glob('src/js/*.js')))
room = page + '<script>\n(function(){\n' + js + '})();\n</script>\n'
open('room.html', 'w', encoding='utf8').write(room)
head = ('<!doctype html>\n<html lang="zh-Hant">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<style>body{margin:0;font:14px system-ui,sans-serif}[hidden]{display:none!important}</style>\n</head>\n<body>\n')
open('index.html', 'w', encoding='utf8').write(head + room + '</body>\n</html>\n')
print('built room.html and index.html from', len(glob.glob('src/js/*.js')), 'script files')
# A slip like a stray bracket stops the whole game from starting, so check that the script at least parses (needs node; skipped without it).
import shutil, subprocess, sys, tempfile, os
if shutil.which('node'):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf8') as f:
        f.write('(function(){\n' + js + '})();\n'); tmp = f.name
    r = subprocess.run(['node', '--check', tmp], capture_output=True, text=True); os.unlink(tmp)
    if r.returncode:
        lines = (r.stderr or '').strip().split('\n'); n = 0
        try: n = int(lines[0].rsplit(':', 1)[1]) - 1          # line in the glued script (one line of wrapper before it)
        except Exception: pass
        where = ''
        if n:
            at = 0
            for fn in sorted(glob.glob('src/js/*.js')):
                c = open(fn, encoding='utf8').read().count('\n') + 1
                if n <= at + c: where = ' -> ' + fn + ' line ' + str(n - at); break
                at += c
        print('SYNTAX ERROR' + where + '\n' + '\n'.join(lines[:6])); sys.exit(1)
    print('syntax ok')

# Two separate things given the same BIG_NAME (const/let) in different files parse fine but can break the game when it runs
# (it happened once with two washing lines), so stop the build if a capitalised name is declared twice anywhere.
import re, collections
seen = collections.defaultdict(list)
for f in sorted(glob.glob('src/js/*.js')):
    for i, l in enumerate(open(f, encoding='utf8')):
        for m in re.finditer(r'(?:^|[;{\s])(?:const|let)\s+([A-Z][A-Z0-9_]{3,})\s*=', l): seen[m.group(1)].append(f'{os.path.basename(f)}:{i+1}')
dup = {k: v for k, v in seen.items() if len(v) > 1}
if dup:
    print('NAME USED TWICE: ' + '; '.join(k + ' at ' + ', '.join(v) for k, v in dup.items())); sys.exit(1)
# The same goes for two top-level functions with one name: the later one silently replaces the earlier (a new sea job once
# took the names of the parcel courier's functions and simply never ran).
fseen = collections.defaultdict(list)
for f in sorted(glob.glob('src/js/*.js')):
    for i, l in enumerate(open(f, encoding='utf8')):
        m = re.match(r'(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(', l)
        if m: fseen[m.group(1)].append(f'{os.path.basename(f)}:{i+1}')
fdup = {k: v for k, v in fseen.items() if len(v) > 1}
if fdup:
    print('FUNCTION DECLARED TWICE: ' + '; '.join(k + ' at ' + ', '.join(v) for k, v in fdup.items())); sys.exit(1)
print('names ok')
# Code written straight after a // comment on the same line is silently skipped. It happened six times (a missing line
# break swallowed a hoop, a wind sway, a counter...), so stop the build when a comment runs on into something code-like.
GLUE = re.compile(r"[a-z\)](?:const |if\(|for\(|say\(|stats\.|return[;( ]|\{type:|[a-z][A-Za-z0-9]*(?:\.[A-Za-z]+)*(?:=[A-Za-z(\-\d.']|\.forEach\())")
def first_comment(line):
    q = None; i = 0
    while i < len(line):
        c = line[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in '\'"`': q = c
        elif line.startswith('//', i) and (i == 0 or line[i-1] != ':'): return line[i+2:]
        i += 1
    return None
glued = []
for f in sorted(glob.glob('src/js/*.js')):
    for i, l in enumerate(open(f, encoding='utf8')):
        c = first_comment(l)
        m = c and GLUE.search(c)
        if m: glued.append(f'{os.path.basename(f)}:{i+1}: ...{c[max(0, m.start()-25):m.end()+25].strip()}')
if glued:
    print('CODE HIDDEN INSIDE A COMMENT (add a line break before it):\n' + '\n'.join(glued)); sys.exit(1)
print('comments ok')

