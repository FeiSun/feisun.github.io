---
layout: page
title: Misc
permalink: /misc/
description: Interactive explorations and side toys outside formal papers.
show_notes: false
nav: true
nav_order: 7
_styles: |
  .post-header .post-description {
    color: var(--global-text-color-light);
    font-size: 0.98rem;
    margin-bottom: 2.1rem;
  }
  .misc-page {
    --misc-surface: #fafafa;
    --misc-surface-hover: #f3f6fa;
    --misc-badge-bg: rgba(0, 118, 223, 0.08);
    --misc-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 8px 24px -12px rgba(0, 0, 0, 0.08);
    margin-bottom: 2.5rem;
  }
  html[data-theme="dark"] .misc-page {
    --misc-surface: #222326;
    --misc-surface-hover: #292b30;
    --misc-badge-bg: rgba(38, 152, 186, 0.14);
    --misc-shadow: 0 1px 2px rgba(0, 0, 0, 0.25), 0 12px 28px -12px rgba(0, 0, 0, 0.45);
  }
  .misc-section-label {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--global-text-color-light);
    margin-bottom: 1rem;
  }
  .misc-section-label::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--global-divider-color);
  }
  .misc-showcase {
    background: var(--misc-surface);
    border: 1px solid var(--global-divider-color);
    border-radius: 12px;
    padding: 1.6rem 1.75rem;
    box-shadow: var(--misc-shadow);
  }
  .misc-showcase-top {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }
  .misc-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.73rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--global-theme-color);
    background: var(--misc-badge-bg);
    padding: 3px 9px;
    border-radius: 999px;
    margin-bottom: 0.65rem;
  }
  .misc-eyebrow span {
    color: var(--global-theme-color);
  }
  .misc-heading {
    font-size: 1.45rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    margin: 0;
    line-height: 1.3;
    color: var(--global-text-color);
  }
  .misc-heading .misc-serif-sub {
    font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
    font-weight: 400;
    font-style: italic;
    color: var(--global-text-color-light);
    font-size: 1.22rem;
    margin-left: 0.3rem;
  }
  .misc-cta {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0.46rem 0.95rem;
    border-radius: 8px;
    border: 1px solid var(--global-divider-color);
    background: var(--global-bg-color);
    color: var(--global-text-color);
    font-size: 0.85rem;
    font-weight: 400;
    text-decoration: none;
    white-space: nowrap;
    transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
  }
  .misc-cta span {
    color: inherit;
  }
  .misc-cta:hover {
    border-color: var(--global-theme-color);
    color: var(--global-theme-color);
    text-decoration: none;
    transform: translateY(-1px);
  }
  .misc-desc {
    margin: 0.65rem 0 0.9rem 0;
    color: var(--global-text-color-light);
    font-size: 0.95rem;
    max-width: 65ch;
    line-height: 1.62;
  }
  .misc-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    font-size: 0.84rem;
    color: var(--global-text-color-light);
  }
  .misc-stats span {
    color: var(--global-text-color-light);
  }
  .misc-stats strong {
    font-family: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--global-text-color);
    font-variant-numeric: tabular-nums lining-nums;
  }
  .misc-views-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    margin-top: 1.25rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--global-divider-color);
  }
  @media (max-width: 767px) {
    .misc-showcase {
      padding: 1.25rem 1.2rem;
    }
    .misc-views-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 440px) {
    .misc-views-grid {
      grid-template-columns: 1fr;
    }
  }
  .misc-view-tile {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 11px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: var(--global-bg-color);
    text-decoration: none;
    transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .misc-view-tile:hover {
    border-color: var(--global-divider-color);
    background: var(--misc-surface-hover);
    text-decoration: none;
    transform: translateY(-1px);
  }
  .misc-view-mark {
    width: 28px;
    height: 28px;
    flex: none;
    color: var(--global-text-color-light);
    margin-top: 1px;
    transition: color 0.25s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .misc-view-mark svg {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .misc-view-tile:hover .misc-view-mark {
    color: var(--global-theme-color);
    transform: rotate(-7deg) scale(1.06);
  }
  .misc-view-name {
    display: block;
    font-size: 0.88rem;
    font-weight: 500;
    color: var(--global-text-color);
    line-height: 1.25;
  }
  .misc-view-tile:hover .misc-view-name {
    color: var(--global-theme-color);
  }
  .misc-view-blurb {
    display: block;
    font-size: 0.75rem;
    color: var(--global-text-color-light);
    line-height: 1.35;
    margin-top: 2px;
  }
  .misc-notes-section {
    margin-top: 2.8rem;
  }
  .misc-notes-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .misc-note-row {
    display: grid;
    grid-template-columns: 100px minmax(0, 1fr) auto;
    gap: 16px;
    align-items: baseline;
    padding: 0.95rem 0.55rem;
    margin: 0 -0.55rem;
    border-bottom: 1px solid var(--global-divider-color);
    border-radius: 6px;
    text-decoration: none;
    transition: background-color 0.15s ease;
  }
  .misc-note-row:first-child {
    border-top: 1px solid var(--global-divider-color);
  }
  .misc-note-row:hover {
    background-color: var(--misc-surface-hover);
    text-decoration: none;
  }
  .misc-note-date {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.8rem;
    color: var(--global-text-color-light);
    font-variant-numeric: tabular-nums;
  }
  .misc-note-title {
    display: block;
    font-size: 0.98rem;
    font-weight: 400;
    color: var(--global-text-color);
    transition: color 0.15s ease;
  }
  .misc-note-row:hover .misc-note-title {
    color: var(--global-theme-color);
  }
  .misc-note-summary {
    display: block;
    font-size: 0.84rem;
    color: var(--global-text-color-light);
    margin-top: 2px;
  }
  .misc-note-tag {
    font-size: 0.74rem;
    color: var(--global-text-color-light);
    border: 1px solid var(--global-divider-color);
    padding: 1px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }
  @media (max-width: 640px) {
    .misc-note-row {
      grid-template-columns: 1fr;
      gap: 4px;
    }
    .misc-note-tag {
      justify-self: start;
      margin-top: 4px;
    }
  }
---

{% assign cv = site.data.misc.citation_vis %}
{% assign misc_notes = site.misc | sort: 'date' | reverse %}
{% assign extra_items = site.data.misc.extra_items %}
{% assign has_notes = false %}
{% if misc_notes.size > 0 or extra_items.size > 0 %}
  {% assign has_notes = page.show_notes %}
{% endif %}

{::nomarkdown}
<div class="misc-page">
  {% if has_notes %}
    <div class="misc-section-label">Interactive</div>
  {% endif %}

  {% include annotated_drafts_entry.liquid %}

  {% include marginalia_entry.liquid %}

  <section class="misc-showcase" aria-label="{{ cv.title }}">
    <div class="misc-showcase-top">
      <div>
        <div class="misc-eyebrow"><span>●</span> {{ cv.eyebrow }}</div>
        <h2 class="misc-heading">
          {{ cv.title }}
          <span class="misc-serif-sub">{{ cv.subtitle }}</span>
        </h2>
      </div>
      <a class="misc-cta" href="{{ cv.url | append: 'index.html' | relative_url }}">
        <span>{{ cv.cta }}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 3.5h6v6M10.5 3.5l-7 7" />
        </svg>
      </a>
    </div>

    <p class="misc-desc">{{ cv.description }}</p>

    <div class="misc-stats">
      <span><strong>{{ cv.stats.citing_works }}</strong> citing papers</span>
      <span>·</span>
      <span><strong>{{ cv.stats.cities }}</strong> cities</span>
      <span>·</span>
      <span><strong>{{ cv.stats.countries }}</strong> countries &amp; regions</span>
      <span>·</span>
      <span><strong>{{ cv.stats.institutions }}</strong> institutions</span>
    </div>

    <div class="misc-views-grid">
      {% for v in cv.views %}
        <a class="misc-view-tile" href="{{ cv.url | append: v.file | relative_url }}">
          <span class="misc-view-mark">{{ v.svg }}</span>
          <span>
            <span class="misc-view-name">{{ v.name }}</span>
            <span class="misc-view-blurb">{{ v.blurb }}</span>
          </span>
        </a>
      {% endfor %}
    </div>
  </section>

  {% if has_notes %}
    <section class="misc-notes-section" aria-label="Notes and Writings">
      <div class="misc-section-label">Notes &amp; Writings</div>
      <div class="misc-notes-list">
        {% for item in extra_items %}
          <a class="misc-note-row" href="{% if item.url contains '://' %}{{ item.url }}{% else %}{{ item.url | relative_url }}{% endif %}">
            <span class="misc-note-date">{{ item.date }}</span>
            <span>
              <span class="misc-note-title">{{ item.title }}</span>
              {% if item.summary %}<span class="misc-note-summary">{{ item.summary }}</span>{% endif %}
            </span>
            {% if item.tag %}<span class="misc-note-tag">{{ item.tag }}</span>{% endif %}
          </a>
        {% endfor %}
        {% for note in misc_notes %}
          <a class="misc-note-row" href="{{ note.url | relative_url }}">
            <span class="misc-note-date">{{ note.date | date: '%Y · %m' }}</span>
            <span>
              <span class="misc-note-title">{{ note.title }}</span>
              {% if note.description %}<span class="misc-note-summary">{{ note.description }}</span>{% endif %}
            </span>
            {% if note.tag %}
              <span class="misc-note-tag">{{ note.tag }}</span>
            {% elsif note.tags and note.tags.size > 0 %}
              <span class="misc-note-tag">{{ note.tags | first }}</span>
            {% endif %}
          </a>
        {% endfor %}
      </div>
    </section>
  {% endif %}
</div>
{:/nomarkdown}
