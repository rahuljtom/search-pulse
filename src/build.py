"""Builds index.html (the demo) and sheet-script/App.html (the page Google Apps Script serves). Run: python3 src/build.py"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return f.read()

def write(path, text):
    with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as f:
        f.write(text)
    print(path, len(text), 'characters')

def page(title, base, script):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title>{base}
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<style>{read('src/style.css')}</style></head><body><div id="root"></div>
<script>{script}</script></body></html>'''

core = read('src/engine.js') + '\n' + read('src/model.js') + '\n'
sample = read('sample/sheet.json').replace('</', '<\\/')
write('index.html', page('Search Pulse demo', '', 'const HOST=false,SHEET=' + sample + ';\n' + core + read('src/app.js')))
# "://" is written as ":\/\/" because Apps Script can mistake // inside text for a comment.
hosted = 'const HOST=true;\n' + core + 'function start(SHEET,FIRST){\n' + read('src/app.js') + '\n}\n' + read('src/boot.js')
write('sheet-script/App.html', page('Search Pulse', '<base target="_blank">', hosted.replace('://', ':\\/\\/')))
