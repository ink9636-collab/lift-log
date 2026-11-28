#!/usr/bin/env python3
"""Screenshot helper for lift-log UI iteration.

usage: python3 .prev/shot.py <html> <out.png> [--sab 34] [--tab today|record|library|stats]
       [--click selector] [--wait ms] [--full]
"""
import sys, shutil, os, re
from playwright.sync_api import sync_playwright

argv = sys.argv[1:]
html = argv[0]
out = argv[1]
sab = 0
tab = None
click = None
wait = 500
full = False
i = 2
while i < len(argv):
    a = argv[i]
    if a == '--sab':
        sab = float(argv[i+1]); i += 2
    elif a == '--tab':
        tab = argv[i+1]; i += 2
    elif a == '--click':
        click = argv[i+1]; i += 2
    elif a == '--wait':
        wait = int(argv[i+1]); i += 2
    elif a == '--full':
        full = True; i += 1
    else:
        i += 1

tmp = '.prev/_tmp.html'
src = open(html, encoding='utf-8').read()
if sab:
    src = src.replace('env(safe-area-inset-bottom)', 'var(--sab)').replace('env(safe-area-inset-top)', 'var(--sat)')
    src = src.replace('</head>', '<style>:root{--sab:%dpx;--sat:47px}</style></head>' % sab)
open(tmp, 'w', encoding='utf-8').write(src)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
    page = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                      user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
                      is_mobile=True, has_touch=True)
    url = 'http://127.0.0.1:8811/.prev/_tmp.html'
    page.goto(url, wait_until='load')
    page.wait_for_timeout(300)
    if tab:
        page.evaluate("(t)=>{document.querySelectorAll('.tab').forEach(function(b){if(b.dataset.tab===t)b.click();});}", tab)
        page.wait_for_timeout(300)
    if click:
        page.click(click)
        page.wait_for_timeout(400)
    page.wait_for_timeout(wait)
    page.screenshot(path=out, full_page=full)
    b.close()
print('saved', out)
