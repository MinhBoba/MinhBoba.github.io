"""Writes styles/icon-shapes.css: every icon on the site, drawn pixel by pixel below.

Run `python scripts/draw_icons.py` after changing a drawing. Each icon becomes a custom
property (--icon-github, ...) used as a mask (see Icons in styles/base.css), so an icon always
takes the colour of the text around it.
"""

from __future__ import annotations

from pathlib import Path

OUTPUT = Path(__file__).resolve().parent.parent / "styles" / "icon-shapes.css"

ICONS = {
    "github": """
        .xx......xx.
        .xxx.xx.xxx.
        .xxxxxxxxxx.
        xxxxxxxxxxxx
        xx..xxxx..xx
        xx..xxxx..xx
        xxxxxxxxxxxx
        .xxxxxxxxxx.
        ....xxxx....
        xx.xxxxxx...
        .xxxxxxxx...
        ...xx..xx...
    """,
    "mail": """
        ............
        xxxxxxxxxxxx
        x..........x
        xxx......xxx
        x.xxx..xxx.x
        x...xxxx...x
        x....xx....x
        x..........x
        x..........x
        xxxxxxxxxxxx
        ............
        ............
    """,
    "sun": """
        .....xx.....
        .x........x.
        ....xxxx....
        ...xxxxxx...
        ..xxxxxxxx..
        x.xxxxxxxx.x
        x.xxxxxxxx.x
        ..xxxxxxxx..
        ...xxxxxx...
        ....xxxx....
        .x........x.
        .....xx.....
    """,
    "moon": """
        ....xxxx....
        ..xxxx......
        .xxxx.......
        .xxxx.......
        xxxx........
        xxxx........
        xxxxx.......
        xxxxxx.....x
        .xxxxxxxxxx.
        .xxxxxxxxxx.
        ..xxxxxxxx..
        ....xxxx....
    """,
    "search": """
        ..xxxxx.....
        .xxxxxxx....
        xx.....xx...
        xx.....xx...
        xx.....xx...
        xx.....xx...
        xx.....xx...
        .xxxxxxxx...
        ..xxxxxxxx..
        .......xxxx.
        ........xxxx
        .........xx.
    """,
    "arrow-right": """
        ...x...
        ...xx..
        xxxxxx.
        xxxxxxx
        xxxxxx.
        ...xx..
        ...x...
    """,
    "arrow-left": """
        ...x...
        ..xx...
        .xxxxxx
        xxxxxxx
        .xxxxxx
        ..xx...
        ...x...
    """,
    "arrow-up": """
        ...x...
        ..xxx..
        .xxxxx.
        xxxxxxx
        ..xxx..
        ..xxx..
        ..xxx..
    """,
    "caret-right": """
        x....
        xx...
        xxx..
        xxxx.
        xxx..
        xx...
        x....
    """,
    "caret-left": """
        ....x
        ...xx
        ..xxx
        .xxxx
        ..xxx
        ...xx
        ....x
    """,
    "caret-down": """
        .......
        xxxxxxx
        .xxxxx.
        ..xxx..
        ...x...
    """,
    "list": """
        xx.xxxxxxx
        xx.xxxxxxx
        ..........
        ..........
        xx.xxxxxxx
        xx.xxxxxxx
        ..........
        ..........
        xx.xxxxxxx
        xx.xxxxxxx
    """,
    "copy": """
        ...xxxxxxx
        ...x.....x
        ...x.....x
        xxxxxxx..x
        x.....x..x
        x.....x..x
        x.....xxxx
        x.....x...
        x.....x...
        xxxxxxx...
    """,
    "check": """
        ..........
        ........xx
        .......xxx
        ......xxx.
        xx...xxx..
        xxx.xxx...
        .xxxxx....
        ..xxx.....
        ...x......
        ..........
    """,
    "close": """
        xx....xx
        xxx..xxx
        .xxxxxx.
        ..xxxx..
        ..xxxx..
        .xxxxxx.
        xxx..xxx
        xx....xx
    """,
    "page": """
        xxxxxxx...
        xx...xxx..
        xx...xxxx.
        xx......xx
        xx.xxxx.xx
        xx......xx
        xx.xxxx.xx
        xx......xx
        xx......xx
        xxxxxxxxxx
    """,
    "sort": """
        xxxxxxxxxx
        xxxxxxxxxx
        ..........
        xxxxxxx...
        xxxxxxx...
        ..........
        xxxx......
        xxxx......
        ..........
        ..........
    """,
    "note": """
        ..xxxxxx..
        .xxxxxxxx.
        xxxx..xxxx
        xxxxxxxxxx
        xxxx..xxxx
        xxxx..xxxx
        xxxx..xxxx
        xxxx..xxxx
        .xxxxxxxx.
        ..xxxxxx..
    """,
    "tip": """
        ..xxxxxx..
        .xxxxxxxx.
        xxxxxx.xxx
        xxxxxxx.xx
        xxxxxxx.xx
        .xxxxxxxx.
        ..xxxxxx..
        ..........
        ..xxxxxx..
        ...xxxx...
    """,
    "warning": """
        ....xx....
        ....xx....
        ...xxxx...
        ...x..x...
        ..xx..xx..
        ..xx..xx..
        .xxxxxxxx.
        .xxx..xxx.
        xxxxxxxxxx
        xxxxxxxxxx
    """,
}


def shape(drawing: str) -> tuple[int, int, str]:
    """The drawing's width, height and SVG path: one rectangle per run of pixels."""
    rows = [line.strip() for line in drawing.strip().splitlines()]
    width = len(rows[0])
    if any(len(row) != width or set(row) - {"x", "."} for row in rows):
        raise ValueError(f"Every row needs {width} characters, each x or a dot:\n{drawing}")
    path = ""
    for y, row in enumerate(rows):
        x = 0
        while x < width:
            run = len(row[x:]) - len(row[x:].lstrip("x"))
            if run:
                path += f"M{x} {y}h{run}v1h-{run}z"
            x += run or 1
    return width, len(rows), path


def data_url(drawing: str) -> str:
    """The drawing as an SVG image for a stylesheet."""
    width, height, path = shape(drawing)
    svg = (
        f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {width} {height}' "
        f"shape-rendering='crispEdges'><path d='{path}'/></svg>"
    ).replace("<", "%3C").replace(">", "%3E")
    return f'url("data:image/svg+xml,{svg}")'


def main() -> None:
    lines = ["/* Generated by scripts/draw_icons.py. Change a drawing there, not here. */", ":root {"]
    for name, drawing in ICONS.items():
        lines.append(f"  --icon-{name}: {data_url(drawing)};")
    OUTPUT.write_text("\n".join([*lines, "}", ""]), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
