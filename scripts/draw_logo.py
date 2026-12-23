"""Writes the Mspace mark: assets/logo-dark.svg, assets/logo-light.svg and assets/favicon.svg.

Run `python scripts/draw_logo.py` after changing a drawing or a colour. Each letter in a drawing
is one pixel; COLOURS says what it is painted in each theme.
"""

from __future__ import annotations

from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
CELL = 3  # screen pixels per drawn pixel, so the mark is 57 by 39
TILE = "#0c0d12"  # the favicon carries its own ground, as a browser tab can be light or dark

# An M whose right half is lit, a ring passing in front of its right leg, and a star.
MARK = """
    .................s.
    ................s.s
    .................s.
    ....nnn......bbb...
    ....nnnn....bbbb.o.
    ....nnnnn..bbbbb..o
    ....nn.nnmmbb.b.oo.
    ..v.nn..nnnm...o...
    .v..nn...nn...on...
    v...nn......oonn...
    v...nn...ppo..nn...
    .w....ppp......n...
    ..wwvv.............
"""

# The same idea on 16 by 16, one drawn pixel per screen pixel in a browser tab
FAVICON = """
    ................
    ................
    .............s..
    ............s.s.
    .............s..
    .nnn......bbb...
    .nnnn....bbbb...
    .nnnnn..bbbbb..o
    .nn.nnmmbb.b.oo.
    .nn..nnnm...o...
    .nn...nn...on...
    .nn......oonn...
    v.....ppo..nn...
    .vvppp......n...
    ................
    ................
"""

COLOURS = {
    "light": {
        "n": "#030f38",  # the M's near half
        "m": "#08257e",  # where the light starts
        "b": "#0f4ff0",  # its lit half
        "o": "#2f62fe",  # the ring, from the star...
        "p": "#5570fd",
        "v": "#8583fc",
        "w": "#a097fc",  # ...to its far end
        "s": "#4f5dfc",  # the star
    },
    "dark": {
        "n": "#f3f4f8",
        "m": "#a9c0ff",
        "b": "#4a80ff",
        "o": "#6b95ff",
        "p": "#8093ff",
        "v": "#a29fff",
        "w": "#bab3ff",
        "s": "#8c97ff",
    },
}


def rows_of(drawing: str) -> list[str]:
    rows = [line.strip() for line in drawing.strip().splitlines()]
    if len({len(row) for row in rows}) != 1:
        raise ValueError("every row of a drawing needs the same width")
    return rows


def paths(rows: list[str], colours: dict[str, str]) -> str:
    """One path per colour, each run of equal pixels in a row as one rectangle."""
    runs: dict[str, list[str]] = {}
    for y, row in enumerate(rows):
        x = 0
        while x < len(row):
            end = x
            while end < len(row) and row[end] == row[x]:
                end += 1
            if row[x] != ".":
                runs.setdefault(colours[row[x]], []).append(f"M{x} {y}h{end - x}v1h-{end - x}z")
            x = end
    return "".join(f'<path fill="{colour}" d="{"".join(parts)}"/>' for colour, parts in runs.items())


def svg(drawing: str, theme: str, cell: int, tile: str = "") -> str:
    rows = rows_of(drawing)
    width, height = len(rows[0]), len(rows)
    ground = f'<rect width="{width}" height="{height}" fill="{tile}"/>' if tile else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width * cell}" height="{height * cell}" shape-rendering="crispEdges">'
        f"{ground}{paths(rows, COLOURS[theme])}</svg>\n"
    )


def main() -> None:
    drawings = {
        "logo-dark.svg": svg(MARK, "dark", CELL),
        "logo-light.svg": svg(MARK, "light", CELL),
        "favicon.svg": svg(FAVICON, "dark", 4, TILE),
    }
    for name, text in drawings.items():
        (ASSETS / name).write_text(text, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
