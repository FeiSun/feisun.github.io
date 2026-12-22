"""Render the Disclosure paper's Table 4 comparison as native-theme SVGs.

Source: https://arxiv.org/html/2204.00279v2, Table 4.
ML-100k, GRU4Rec; averages over the final 20 simulation epochs.
The selected mechanism is ``separate``, p = 1/8. "All data" is the
full-disclosure reference, NOT the binary opt-in/all-or-nothing baseline.
Reported NDCG@100 values are percentages, not prediction accuracy.

Run with the project's existing Matplotlib 3.7.1 after checking machine
resources. SVG text is emitted as glyph paths; no web fonts are required.
Desktop is 420 x 330; the 360 x 330 mobile variant uses 11.2 pt labels,
which remain at least 12 CSS pixels when displayed at 290 pixels wide.
"""

import os
from pathlib import Path

os.environ["MPLCONFIGDIR"] = "/private/tmp/forget-me-disclosure-mpl"

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.text import Text


ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "assets/img/projects/forget-me"
SOURCE = "https://arxiv.org/html/2204.00279v2"
DATA = {"disclosed": (100.0, 46.46), "quality": (19.45, 20.21)}
THEMES = {
    "light": {
        "ink": "#27332d", "muted": "#667269", "grid": "#dce3dd",
        "baseline": "#8a9790", "selected": "#597763", "ground": "#ffffff",
    },
    "dark": {
        "ink": "#e8e8e8", "muted": "#adbbb0", "grid": "#3d4941",
        "baseline": "#65776b", "selected": "#a9c1ae", "ground": "#1c1c1d",
    },
}


def comparison(ax, values, limit, ticks, palette, suffix, font_size=10.5):
    ax.set_facecolor("none")
    ax.barh([1, 0], values, height=.34,
            color=[palette["baseline"], palette["selected"]], zorder=3)
    ax.set(xlim=(0, limit), ylim=(-.6, 1.6), xticks=ticks,
           yticks=[1, 0], yticklabels=["All data", "User-selected\nportions"])
    ax.set_axisbelow(True)
    ax.xaxis.grid(True, color=palette["grid"], linewidth=.55)
    ax.tick_params(axis="x", length=0, pad=6, labelsize=font_size,
                   colors=palette["muted"])
    ax.tick_params(axis="y", length=0, pad=8, labelsize=font_size,
                   colors=palette["ink"])
    for side in ("top", "right", "bottom"):
        ax.spines[side].set_visible(False)
    ax.spines["left"].set(color=palette["grid"], linewidth=.8)
    for row, value in zip([1, 0], values):
        label = f"{value:g}{suffix}" if value == 100 else f"{value:.2f}{suffix}"
        ax.annotate(label, (value, row), xytext=(5, 0),
                    textcoords="offset points", va="center", ha="left",
                    fontsize=max(11, font_size), color=palette["ink"], clip_on=False)


def render(name, palette, width=420, font_size=10.5):
    # SVG point dimensions convert to the requested CSS pixel size at 96 dpi.
    fig = plt.figure(figsize=(width / 96, 330 / 96), dpi=96)
    fig.patch.set_alpha(0)
    sharing = fig.add_axes([.32, .60, .52, .26])
    quality_bounds = [.32, .13, .52, .26]
    if width < 420:
        quality_bounds = [.32, .115, .52, .255]
    quality = fig.add_axes(quality_bounds)
    comparison(sharing, DATA["disclosed"], 100, [0, 50, 100], palette, "%", font_size)
    comparison(quality, DATA["quality"], 25, [0, 5, 10, 15, 20, 25], palette, "", font_size)
    fig.text(.045, .945, "Data disclosed", color=palette["ink"],
             fontsize=11.6, weight="medium", va="top")
    fig.text(.045, .485, "Recommendation quality", color=palette["ink"],
             fontsize=11.6, weight="medium", va="top")
    fig.text(.045, .429, "NDCG@100 (%)", color=palette["muted"],
             fontsize=font_size, va="top")

    fig.canvas.draw()
    renderer = fig.canvas.get_renderer()
    for text in fig.findobj(match=Text):
        if not text.get_visible() or not text.get_text():
            continue
        box = text.get_window_extent(renderer)
        assert box.x0 >= -.5 and box.y0 >= -.5, text.get_text()
        assert box.x1 <= width + .5 and box.y1 <= 330.5, text.get_text()

    metadata = {
        "Title": "Less disclosed data with maintained recommendation quality",
        "Description": (
            "Disclosure, Table 4: ML-100k, GRU4Rec, final 20-epoch averages. "
            "Full disclosure: 100% data, NDCG@100 19.45%. User-selected "
            "portions (separate, p=1/8): 46.46% data, NDCG@100 20.21%. "
            "Full disclosure is not the binary opt-in baseline. "
            "Sharing axis 0-100%; quality axis 0-25%, both zero-based. "
            "Authored from reported values; original paper artwork is not copied."
        ),
        "Source": SOURCE,
        "Creator": "Matplotlib 3.7.1 / _studio/forget-me/figures.py",
        "Date": None,
    }
    path = DEST / f"disclosure-{name}.svg"
    fig.savefig(path, transparent=True, metadata=metadata)
    # A local inspection proof, not a shipped bitmap asset.
    fig.patch.set_alpha(1)
    fig.savefig(f"/private/tmp/forget-me-disclosure-{name}.png", dpi=96,
                facecolor=palette["ground"], transparent=False)
    plt.close(fig)
    print(path)


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    with plt.rc_context({"font.family": "DejaVu Sans", "svg.fonttype": "path",
                         "svg.hashsalt": "forget-me-disclosure-table4",
                         "axes.unicode_minus": False}):
        for theme, colors in THEMES.items():
            render(theme, colors)
        for theme, colors in THEMES.items():
            render(theme + "-mobile", colors, width=360, font_size=11.2)
