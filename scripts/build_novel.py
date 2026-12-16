"""Generate static reading pages from the novel's plain text chapter files."""

from html import escape
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
TITLE = "二六年，四月二十的謀殺日"
CHAPTERS = ROOT / TITLE / "章節"
DIST = ROOT / "dist"
OUTPUT = DIST / "novel"


def chapter_number(name):
    match = re.fullmatch(r"第([0-9零〇一二三四五六七八九十百千]+)章", name)
    if not match:
        return None
    number = match.group(1)
    if number.isascii() and number.isdigit():
        return int(number)
    digits = dict(zip("零〇一二三四五六七八九", (0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9)))
    total = current = 0
    for character in number:
        if character in digits:
            current = digits[character]
        else:
            total += (current or 1) * {"十": 10, "百": 100, "千": 1000}[character]
            current = 0
    return total + current


def load_chapters():
    chapters = {}
    for path in sorted(CHAPTERS.iterdir()):
        name = path.stem if path.is_file() else path.name
        number = chapter_number(name)
        if not number:
            continue
        source = path / "正文.txt" if path.is_dir() else path
        if not source.is_file():
            continue
        content = source.read_text(encoding="utf-8-sig").strip()
        if content:
            if number in chapters:
                raise ValueError(f"重複的第 {number} 章")
            chapters[number] = content
    return chapters


def page(title, body):
    return f'''<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} | {TITLE}</title><link rel="stylesheet" href="/novel.css?v=1">
</head><body><main class="novel-page">{body}</main>
<script src="/novel.js?v=1" defer></script></body></html>'''


def breadcrumb(current):
    return (f'<nav class="novel-crumb" aria-label="路徑"><a href="/portfolio/">作品集</a>'
            f' <span>›</span> <a href="/blank-1/">{TITLE}</a> <span>›</span> '
            f'<span aria-current="page">{current}</span></nav>')


def navigation(number):
    previous = (f'<a href="/novel/{number - 1}/">上一章：第{number - 1}章</a>'
                if number > 1 else '<span aria-disabled="true">上一章：無</span>')
    return (f'<nav class="chapter-nav" aria-label="章節切換">{previous}'
            f'<a href="/blank-1/">章節列表</a>'
            f'<a href="/novel/{number + 1}/">下一章：第{number + 1}章</a></nav>')


def main():
    chapters = load_chapters()
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir(parents=True)
    # Publish consecutive chapters and show only the next unfinished slot.
    count = 1
    while count in chapters:
        count += 1
    links = []
    for number in range(1, count + 1):
        label = '' if number in chapters else ' aria-label="第%d章，尚未更新"' % number
        links.append(f'<li><a href="/novel/{number}/"{label}>第{number}章</a></li>')
    listing = (breadcrumb("章節列表") + '<h1 class="chapter-list-title">章節列表</h1>'
               + '<ol class="chapter-list">' + ''.join(links) + '</ol>')
    (DIST / "blank-1" / "index.html").write_text(page("章節列表", listing), encoding="utf-8")
    for number in range(1, count):
        content = chapters[number]
        directory = OUTPUT / str(number)
        directory.mkdir()
        tools = ('<div class="reader-tools" aria-label="閱讀設定">'
                 '<button type="button" data-night aria-pressed="false">關燈</button>'
                 '<button type="button" data-size="small">小</button>'
                 '<button type="button" data-size="medium">中</button>'
                 '<button type="button" data-size="large">大</button></div>')
        body = (breadcrumb(f"第{number}章") + f'<h1 class="reader-title">第{number}章</h1>'
                + tools + navigation(number) + f'<article class="chapter-body">{escape(content)}</article>'
                + navigation(number))
        (directory / "index.html").write_text(page(f"第{number}章", body), encoding="utf-8")


if __name__ == "__main__":
    main()
