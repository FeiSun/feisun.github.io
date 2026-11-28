---
layout: page
permalink: /service/
title: Service
description: Organizing, editorial, and reviewing work for the research community.
nav: true
nav_order: 5
_styles: |
  .post-header .post-description {
    color: var(--global-text-color-light);
    font-size: 0.98rem;
    margin-bottom: 2.1rem;
  }
  .svc-page {
    --svc-surface: #fafafa;
    --svc-surface-hover: #f3f6fa;
    --svc-badge-bg: rgba(0, 118, 223, 0.08);
    --svc-track: rgba(0, 0, 0, 0.05);
    --svc-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 8px 24px -12px rgba(0, 0, 0, 0.08);
    --svc-serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
    margin-bottom: 2.5rem;
  }
  html[data-theme="dark"] .svc-page {
    --svc-surface: #222326;
    --svc-surface-hover: #292b30;
    --svc-badge-bg: rgba(38, 152, 186, 0.14);
    --svc-track: rgba(255, 255, 255, 0.06);
    --svc-shadow: 0 1px 2px rgba(0, 0, 0, 0.25), 0 12px 28px -12px rgba(0, 0, 0, 0.45);
  }
  .svc-page a:hover { text-decoration: none; }

  /* ---------- section label (same as misc) ---------- */
  .svc-section-label {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--global-text-color-light);
    margin: 2.6rem 0 1rem;
  }
  .svc-section-label:first-child { margin-top: 0; }
  .svc-section-label::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--global-divider-color);
  }

  /* ---------- overview stats ---------- */
  .svc-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border: 1px solid var(--global-divider-color);
    border-radius: 12px;
    background: var(--svc-surface);
    box-shadow: var(--svc-shadow);
    overflow: hidden;
  }
  .svc-stat {
    padding: 1.05rem 1.2rem;
    border-left: 1px solid var(--global-divider-color);
  }
  .svc-stat:first-child { border-left: none; }
  .svc-stat-num {
    display: block;
    font-family: var(--svc-serif);
    font-size: 1.7rem;
    font-weight: 600;
    line-height: 1.1;
    color: var(--global-text-color);
    font-variant-numeric: tabular-nums lining-nums;
  }
  .svc-stat-label {
    display: block;
    margin-top: 4px;
    font-size: 0.8rem;
    color: var(--global-text-color-light);
  }
  @media (max-width: 640px) {
    .svc-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .svc-stat:nth-child(3) { border-left: none; }
    .svc-stat:nth-child(n+3) { border-top: 1px solid var(--global-divider-color); }
  }

  /* ---------- organizing list ---------- */
  .svc-list { display: flex; flex-direction: column; }
  .svc-row {
    display: grid;
    grid-template-columns: 64px 1fr auto;
    gap: 18px;
    align-items: baseline;
    padding: 12px 10px;
    margin: 0 -10px;
    border-radius: 8px;
    border-bottom: 1px solid var(--global-divider-color);
    transition: background-color 0.2s ease;
  }
  .svc-row:last-child { border-bottom: none; }
  .svc-row:hover { background: var(--svc-surface-hover); }
  .svc-year {
    font-family: var(--svc-serif);
    font-size: 0.95rem;
    color: var(--global-text-color-light);
    font-variant-numeric: tabular-nums lining-nums;
  }
  .svc-row-title {
    display: block;
    font-size: 0.98rem;
    color: var(--global-text-color);
    transition: color 0.15s ease;
  }
  .svc-row:hover .svc-row-title { color: var(--global-theme-color); }
  .svc-row-sub {
    display: block;
    margin-top: 2px;
    font-size: 0.84rem;
    color: var(--global-text-color-light);
  }
  .svc-row-sub em {
    font-family: var(--svc-serif);
    font-style: italic;
  }
  .svc-tag {
    font-size: 0.74rem;
    color: var(--global-text-color-light);
    border: 1px solid var(--global-divider-color);
    padding: 1px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .svc-tag.is-accent {
    color: var(--global-theme-color);
    background: var(--svc-badge-bg);
    border-color: transparent;
  }
  @media (max-width: 640px) {
    .svc-row { grid-template-columns: 1fr; gap: 4px; }
    .svc-tag { justify-self: start; margin-top: 4px; }
  }

  /* ---------- editorial cards ---------- */
  .svc-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .svc-card {
    background: var(--svc-surface);
    border: 1px solid var(--global-divider-color);
    border-radius: 12px;
    padding: 1.2rem 1.35rem;
    box-shadow: var(--svc-shadow);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
  }
  .svc-card:hover {
    transform: translateY(-2px);
    border-color: var(--global-theme-color);
  }
  .svc-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--global-theme-color);
    background: var(--svc-badge-bg);
    padding: 3px 9px;
    border-radius: 999px;
  }
  .svc-card-title {
    margin: 0.7rem 0 0.15rem;
    font-size: 1.35rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--global-text-color);
  }
  .svc-card-full {
    font-family: var(--svc-serif);
    font-style: italic;
    font-size: 0.95rem;
    color: var(--global-text-color-light);
  }
  @media (max-width: 560px) {
    .svc-cards { grid-template-columns: 1fr; }
  }

  /* ---------- role matrix ---------- */
  .svc-mx {
    --c: var(--global-theme-color);
    background: var(--svc-surface);
    border: 1px solid var(--global-divider-color);
    border-radius: 12px;
    padding: 1.3rem 1.4rem 1.1rem;
    box-shadow: var(--svc-shadow);
  }
  .svc-mx-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 0.9rem 1.5rem;
    margin-bottom: 1.15rem;
  }
  .svc-mx-title {
    font-size: 1.2rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--global-text-color);
    margin: 0;
  }
  .svc-mx-title em {
    font-family: var(--svc-serif);
    font-weight: 400;
    color: var(--global-text-color-light);
    font-size: 1.05rem;
    margin-left: 0.3rem;
  }
  .svc-mx-hint {
    font-size: 0.82rem;
    color: var(--global-text-color-light);
    margin-top: 3px;
  }
  .svc-legend { display: flex; flex-wrap: wrap; gap: 4px; }
  .svc-lg {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 3px 9px 3px 6px;
    border-radius: 999px;
    border: 1px solid transparent;
    font-size: 0.78rem;
    color: var(--global-text-color-light);
    cursor: default;
    transition: border-color 0.2s ease, background-color 0.2s ease;
  }
  .svc-lg:hover { border-color: var(--global-divider-color); background: var(--global-bg-color); }
  .svc-lg b {
    font-family: var(--svc-serif);
    font-weight: 600;
    color: var(--global-text-color);
    font-variant-numeric: tabular-nums lining-nums;
  }
  .svc-lg .svc-sw { width: 12px; height: 12px; border-radius: 3px; }

  .svc-grid {
    display: grid;
    grid-template-columns: 74px repeat(var(--svc-n), minmax(0, 1fr)) 40px;
    gap: 4px;
    align-items: center;
  }
  .svc-r { display: contents; }
  .svc-yr {
    font-family: var(--svc-serif);
    font-size: 0.74rem;
    text-align: center;
    color: var(--global-text-color-light);
    font-variant-numeric: tabular-nums lining-nums;
    padding-bottom: 2px;
  }
  .svc-field {
    grid-column: 1 / -1;
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--global-text-color-light);
    margin: 0.7rem 0 0.1rem;
  }
  .svc-vn {
    font-size: 0.86rem;
    font-weight: 500;
    color: var(--global-text-color);
    white-space: nowrap;
    transition: color 0.15s ease;
  }
  .svc-r:hover .svc-vn { color: var(--c); }
  .svc-peak {
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-align: center;
    color: var(--global-text-color-light);
  }
  .svc-peak.p3, .svc-peak.p4 { color: var(--c); }

  /* cells */
  .svc-sw, .svc-cell { position: relative; display: block; }
  .svc-cell {
    height: 22px;
    border-radius: 5px;
    background: var(--svc-track);
    animation: svc-pop 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
    animation-delay: calc(var(--i) * 45ms + var(--k) * 18ms);
    transition: opacity 0.25s ease, transform 0.2s ease;
  }
  .svc-sw::before, .svc-cell::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--c);
    opacity: 0;
  }
  .l1::before { opacity: 0.28; }
  .l2::before { opacity: 0.52; }
  .l3::before { opacity: 0.78; }
  .l4::before { opacity: 1; }
  .svc-cell.l4 { box-shadow: 0 0 0 2px var(--svc-surface), 0 0 0 3px var(--c), 0 4px 14px -4px var(--c); }
  .svc-sw.l0 { background: var(--svc-track); }
  .svc-cell[data-tip]:hover { transform: scale(1.12); z-index: 3; }
  .svc-cell[data-tip]::after {
    content: attr(data-tip);
    position: absolute;
    left: 50%;
    bottom: calc(100% + 8px);
    transform: translate(-50%, 4px);
    padding: 4px 9px;
    border-radius: 6px;
    background: var(--global-text-color);
    color: var(--global-bg-color);
    font-size: 0.74rem;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s ease, transform 0.15s ease;
  }
  .svc-cell[data-tip]:hover::after { opacity: 1; transform: translate(-50%, 0); }
  @keyframes svc-pop {
    from { scale: 0.3; }
    to { scale: 1; }
  }
  .svc-js .svc-mx:not(.is-in) .svc-cell { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) { .svc-cell { animation: none; } }

  /* legend hover: spotlight one role */
  .svc-mx:has(.svc-lg[data-l="1"]:hover) .svc-cell:not(.l1),
  .svc-mx:has(.svc-lg[data-l="2"]:hover) .svc-cell:not(.l2),
  .svc-mx:has(.svc-lg[data-l="3"]:hover) .svc-cell:not(.l3),
  .svc-mx:has(.svc-lg[data-l="4"]:hover) .svc-cell:not(.l4) { opacity: 0.18; }

  /* per-year activity histogram */
  .svc-hist-bar {
    align-self: end;
    height: 46px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    gap: 3px;
    margin-top: 0.9rem;
  }
  .svc-hist-bar i {
    display: block;
    width: 100%;
    flex: none;
    min-height: 2px;
    border-radius: 3px 3px 1px 1px;
    background: var(--c);
    opacity: 0.35;
  }
  .svc-hist-bar span {
    font-family: var(--svc-serif);
    font-size: 0.7rem;
    color: var(--global-text-color-light);
    font-variant-numeric: tabular-nums lining-nums;
  }
  .svc-hist-label {
    align-self: end;
    font-size: 0.68rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--global-text-color-light);
    line-height: 1.25;
  }
  @media (max-width: 640px) {
    .svc-mx { padding: 1rem 0.85rem 0.9rem; }
    .svc-grid { grid-template-columns: 58px repeat(var(--svc-n), minmax(0, 1fr)) 30px; gap: 3px; }
    .svc-vn { font-size: 0.76rem; }
    .svc-cell { height: 18px; border-radius: 4px; }
    .svc-yr:nth-child(odd) { visibility: hidden; }
    .svc-hist-bar span { display: none; }
  }

  /* ---------- ascent staircase ---------- */
  .svc-asc-label { align-self: center; color: var(--global-text-color-light); font-weight: 400; font-size: 0.74rem; letter-spacing: 0.06em; text-transform: uppercase; }
  .svc-asc { position: relative; height: 112px; margin: 0.2rem 0 0.4rem; }
  .svc-asc svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .svc-asc .guide { stroke: var(--global-divider-color); stroke-width: 1; stroke-dasharray: 2 4; vector-effect: non-scaling-stroke; }
  .svc-asc .line { fill: none; stroke: var(--c); stroke-width: 1.8; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  .svc-asc .area { fill: url(#svcAscFill); }
  .svc-asc-draw { position: absolute; inset: 0; clip-path: inset(0 0 0 0); transition: clip-path 1.6s cubic-bezier(0.65, 0, 0.35, 1); }
  .svc-js .svc-mx:not(.is-in) .svc-asc-draw { clip-path: inset(0 100% 0 0); }
  .svc-ms {
    position: absolute;
    width: 9px; height: 9px;
    margin: -4.5px 0 0 -4.5px;
    border-radius: 50%;
    background: var(--svc-surface);
    border: 2px solid var(--c);
    z-index: 2;
    transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    transition-delay: calc(var(--d) * 1.6s);
  }
  .svc-ms.top { background: var(--c); box-shadow: 0 0 0 4px var(--svc-badge-bg), 0 0 14px var(--c); }
  .svc-ms-label {
    position: absolute;
    bottom: calc(100% + 7px);
    right: -2px;
    white-space: nowrap;
    font-size: 0.72rem;
    line-height: 1.2;
    color: var(--global-text-color-light);
    text-align: right;
  }
  .svc-ms.anchor-left .svc-ms-label { right: auto; left: -2px; text-align: left; }
  .svc-ms-label b { color: var(--global-text-color); font-weight: 600; margin-right: 4px; }
  .svc-ms-label em { font-family: var(--svc-serif); font-style: italic; margin-right: 4px; }
  .svc-js .svc-mx:not(.is-in) .svc-ms { opacity: 0; transform: scale(0.3); }
  .svc-asc-scale { position: relative; height: 112px; }
  .svc-asc-scale i {
    position: absolute; left: 0; right: 0;
    transform: translateY(-50%);
    font-style: normal; font-size: 0.62rem; font-weight: 600; letter-spacing: 0.04em;
    text-align: center; color: var(--global-text-color-light); opacity: 0.75;
  }
  @media (max-width: 640px) {
    .svc-ms-label span { display: none; }
    .svc-asc-label { font-size: 0.62rem; }
  }

  /* ---------- cross-page venue tracing ---------- */
  button.svc-vn {
    background: none; border: 0; padding: 0; text-align: left; cursor: pointer;
    font-family: inherit;
  }
  button.svc-vn:focus-visible { outline: 2px solid var(--c); outline-offset: 2px; border-radius: 3px; }
  .svc-r .svc-cell, .svc-r .svc-vn, .svc-r .svc-peak, .svc-row { transition: opacity 0.3s ease, background-color 0.2s ease, box-shadow 0.2s ease, color 0.15s ease; }
  .svc-page.has-focus .svc-r:not(.is-lit) .svc-cell,
  .svc-page.has-focus .svc-r:not(.is-lit) .svc-vn,
  .svc-page.has-focus .svc-r:not(.is-lit) .svc-peak { opacity: 0.18; }
  .svc-page.has-focus .svc-r.is-lit .svc-vn { color: var(--global-theme-color); }
  .svc-page.has-org-match .svc-row:not(.is-lit) { opacity: 0.32; }
  .svc-row.is-lit { background: var(--svc-surface-hover); box-shadow: inset 2px 0 0 var(--global-theme-color); }
  .svc-trace {
    display: none;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    font-size: 0.78rem;
    color: var(--global-theme-color);
  }
  .svc-page.is-locked .svc-trace { display: inline-flex; }
  .svc-trace button {
    border: 1px solid var(--global-divider-color); background: var(--global-bg-color);
    color: var(--global-text-color-light); border-radius: 999px; font-size: 0.72rem;
    padding: 0 8px; cursor: pointer;
  }

  /* ---------- journal reviewing ---------- */
  .svc-journals { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .svc-journal {
    font-size: 0.86rem;
    padding: 4px 12px;
    border-radius: 999px;
    border: 1px solid var(--global-divider-color);
    color: var(--global-text-color);
    background: var(--svc-surface);
  }
  .svc-journal.is-standing {
    border-color: transparent;
    background: var(--svc-badge-bg);
    color: var(--global-theme-color);
  }
  .svc-journal.is-standing small {
    font-family: var(--svc-serif);
    font-style: italic;
    font-size: 0.8rem;
    margin-left: 4px;
    opacity: 0.8;
  }
---

{% assign s = site.data.service %}
{% assign mx = s.matrix_axis %}
{% assign mx_n = mx.end | minus: mx.start | plus: 1 %}
{% assign role_names = "-,Program Committee,Senior PC,Area Chair,Senior Area Chair" | split: "," %}
{% assign role_short = "-,PC,SPC,AC,SAC" | split: "," %}
{% assign role_first = "-,First PC,First Senior PC,First Area Chair,First Senior AC" | split: "," %}
{% assign pc_count = 0 %}{% assign chair_count = 0 %}{% assign pc_first = 9999 %}
{% for g in s.matrix %}{% for v in g.venues %}
  {% if v.pc %}{% assign pc_count = pc_count | plus: 1 %}{% if v.pc[0] < pc_first %}{% assign pc_first = v.pc[0] %}{% endif %}{% endif %}
  {% if v.roles.size > 0 %}{% assign chair_count = chair_count | plus: 1 %}{% endif %}
{% endfor %}{% endfor %}

{::nomarkdown}
<div class="svc-page">

  <div class="svc-stats">
    <div class="svc-stat"><span class="svc-stat-num" data-to="{{ s.organizing.size }}">{{ s.organizing.size }}</span><span class="svc-stat-label">events organized</span></div>
    <div class="svc-stat"><span class="svc-stat-num" data-to="{{ s.editorial.size }}">{{ s.editorial.size }}</span><span class="svc-stat-label">editorial boards</span></div>
    <div class="svc-stat"><span class="svc-stat-num" data-to="{{ chair_count }}">{{ chair_count }}</span><span class="svc-stat-label">venues as AC / SPC</span></div>
    <div class="svc-stat"><span class="svc-stat-num" data-to="{{ pc_count }}">{{ pc_count }}</span><span class="svc-stat-label">venues on PC since {{ pc_first }}</span></div>
  </div>

  <div class="svc-section-label">Organizing Committee</div>
  <div class="svc-list">
    {% for o in s.organizing %}
      <a class="svc-row" data-v="{{ o.venues | join: '|' }}" href="{{ o.url }}" target="_blank" rel="noopener">
        <span class="svc-year">{{ o.year }}</span>
        <span>
          <span class="svc-row-title">{{ o.title }}</span>
          <span class="svc-row-sub">{{ o.role }} · <em>{{ o.venue }}</em></span>
        </span>
        <span class="svc-tag{% if o.role != 'Co-organizer' %} is-accent{% endif %}">{% if o.title contains 'Workshop' %}Workshop{% else %}Conference{% endif %}</span>
      </a>
    {% endfor %}
  </div>

  <div class="svc-section-label">Editorial Service</div>
  <div class="svc-cards">
    {% for e in s.editorial %}
      <div class="svc-card">
        <span class="svc-eyebrow">● {{ e.role }}</span>
        <h3 class="svc-card-title">{{ e.journal }}</h3>
        <div class="svc-card-full">{{ e.full }}</div>
      </div>
    {% endfor %}
  </div>

  {% assign cum = 0 %}{% assign steps = "" %}{% assign ms = "" %}
  {% for yr in (mx.start..mx.end) %}
    {% assign ymax = 0 %}{% assign yv = "" %}
    {% for g in s.matrix %}{% for v in g.venues %}
      {% assign lv = 0 %}
      {% if v.pc and yr >= v.pc[0] and yr <= v.pc[1] %}{% assign lv = 1 %}{% endif %}
      {% for r in v.roles %}{% if r.y == yr and r.r > lv %}{% assign lv = r.r %}{% endif %}{% endfor %}
      {% if lv > ymax %}{% assign ymax = lv %}{% assign yv = v.name %}{% elsif lv == ymax and lv > 0 %}{% assign yv = yv | append: " · " | append: v.name %}{% endif %}
    {% endfor %}{% endfor %}
    {% if ymax > cum %}{% assign cum = ymax %}{% assign ms = ms | append: forloop.index0 | append: "~" | append: cum | append: "~" | append: yv | append: "|" %}{% endif %}
    {% assign steps = steps | append: cum | append: "," %}
  {% endfor %}
  {% assign lvls = steps | split: "," %}
  {% assign path = "" %}
  {% for L in lvls %}
    {% assign Ln = L | plus: 0 %}{% assign y = Ln | times: -20 | plus: 110 %}
    {% assign x1 = forloop.index | times: 100 %}
    {% if forloop.first %}{% assign path = "M 0 " | append: y %}{% else %}{% assign path = path | append: " V " | append: y %}{% endif %}
    {% assign path = path | append: " H " | append: x1 %}
  {% endfor %}
  {% assign vbw = mx_n | times: 100 %}
  {% assign ms_list = ms | split: "|" %}
  {% assign ms_last = ms_list | last %}
  {% capture ascent_row %}
    <span class="svc-asc-label">Highest<br>role</span>
    <div class="svc-asc" style="grid-column: 2 / span {{ mx_n }};">
      <div class="svc-asc-draw">
        <svg viewBox="0 0 {{ vbw }} 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="svcAscFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--global-theme-color)" stop-opacity="0.28" />
              <stop offset="1" stop-color="var(--global-theme-color)" stop-opacity="0" />
            </linearGradient>
          </defs>
          {% for k in (1..4) %}{% assign gy = k | times: -20 | plus: 110 %}<line class="guide" x1="0" x2="{{ vbw }}" y1="{{ gy }}" y2="{{ gy }}" />{% endfor %}
          <path class="area" d="{{ path }} V 100 H 0 Z" />
          <path class="line" d="{{ path }}" />
        </svg>
      </div>
      {% for m in ms_list %}
        {% assign parts = m | split: "~" %}
        {% assign idx = parts[0] | plus: 0 %}{% assign ml = parts[1] | plus: 0 %}
        {% assign left = idx | times: 100.0 | divided_by: mx_n | round: 3 %}
        {% assign top = ml | times: -20 | plus: 110 %}
        {% assign d = idx | times: 1.0 | divided_by: mx_n | round: 3 %}
        {% assign myear = mx.start | plus: idx %}
        <span class="svc-ms{% if m == ms_last %} top{% endif %}{% if left < 30 %} anchor-left{% endif %}" style="left: {{ left }}%; top: {{ top }}%; --d: {{ d }};">
          <span class="svc-ms-label"><b>{{ role_first[ml] }}</b><em>&rsquo;{{ myear | append: "" | slice: 2, 2 }}</em><span>{{ parts[2] }}</span></span>
        </span>
      {% endfor %}
    </div>
    <span class="svc-asc-scale" aria-hidden="true">
      {% for k in (1..4) %}{% assign gy = k | times: -20 | plus: 110 %}<i style="top: {{ gy }}%;">{{ role_short[k] }}</i>{% endfor %}
    </span>
  {% endcapture %}

  {% capture mx_body %}
  {% assign c1 = 0 %}{% assign c2 = 0 %}{% assign c3 = 0 %}{% assign c4 = 0 %}
  {% assign vk = 0 %}
  {% for g in s.matrix %}
    <div class="svc-field">{{ g.field }}</div>
    {% for v in g.venues %}
      {% assign peak = 0 %}
      <div class="svc-r" data-v="{{ v.name }}">
        <button type="button" class="svc-vn" data-venue="{{ v.name }}" aria-pressed="false" title="Trace {{ v.name }} across the page">{{ v.name }}</button>
        {% for yr in (mx.start..mx.end) %}
          {% assign lv = 0 %}{% assign note = nil %}
          {% if v.pc and yr >= v.pc[0] and yr <= v.pc[1] %}{% assign lv = 1 %}{% endif %}
          {% for r in v.roles %}{% if r.y == yr and r.r > lv %}{% assign lv = r.r %}{% assign note = r.note %}{% endif %}{% endfor %}
          {% if lv > peak %}{% assign peak = lv %}{% endif %}
          {% case lv %}{% when 1 %}{% assign c1 = c1 | plus: 1 %}{% when 2 %}{% assign c2 = c2 | plus: 1 %}{% when 3 %}{% assign c3 = c3 | plus: 1 %}{% when 4 %}{% assign c4 = c4 | plus: 1 %}{% endcase %}
          <span class="svc-cell l{{ lv }}" style="--i: {{ forloop.index0 }}; --k: {{ vk }};"{% if lv > 0 %} data-tip="{{ v.name }} {{ yr }} · {{ role_names[lv] }}{% if note %} ({{ note }}){% endif %}"{% endif %}></span>
        {% endfor %}
        <span class="svc-peak p{{ peak }}">{{ role_short[peak] }}</span>
      </div>
      {% assign vk = vk | plus: 1 %}
    {% endfor %}
  {% endfor %}

  {% assign hmax = 1 %}
  {% capture hist %}
  {% for yr in (mx.start..mx.end) %}
    {% assign n = 0 %}
    {% for g in s.matrix %}{% for v in g.venues %}
      {% assign on = false %}
      {% if v.pc and yr >= v.pc[0] and yr <= v.pc[1] %}{% assign on = true %}{% endif %}
      {% for r in v.roles %}{% if r.y == yr %}{% assign on = true %}{% endif %}{% endfor %}
      {% if on %}{% assign n = n | plus: 1 %}{% endif %}
    {% endfor %}{% endfor %}
    {% if n > hmax %}{% assign hmax = n %}{% endif %}
    {{ n }},
  {% endfor %}
  {% endcapture %}
  {% assign hist_vals = hist | strip_newlines | remove: " " | split: "," %}
  <span class="svc-hist-label">Venues<br>/ year</span>
  {% for n in hist_vals %}{% if n != "" %}
    {% assign h = n | times: 34.0 | divided_by: hmax | round: 1 %}
    <span class="svc-hist-bar"><span>{{ n }}</span><i style="height: {{ h }}px;"></i></span>
  {% endif %}{% endfor %}
  <span></span>
  {% endcapture %}

  <div class="svc-section-label">Reviewing &amp; Chairing</div>
  <div class="svc-mx">
    <div class="svc-mx-head">
      <div>
        <h3 class="svc-mx-title">Conference roles <em>{{ mx.start }} – {{ mx.end }}</em></h3>
        <div class="svc-mx-hint">Each cell is one venue-year, shaded by the highest role held. Hover a role to spotlight it; click a venue to trace it across the page.</div>
        <div class="svc-trace">Tracing <strong class="svc-trace-name"></strong><button type="button">clear ✕</button></div>
      </div>
      <div class="svc-legend">
        <span class="svc-lg" data-l="1"><span class="svc-sw l1"></span>PC <b>{{ c1 }}</b></span>
        <span class="svc-lg" data-l="2"><span class="svc-sw l2"></span>Senior PC <b>{{ c2 }}</b></span>
        <span class="svc-lg" data-l="3"><span class="svc-sw l3"></span>Area Chair <b>{{ c3 }}</b></span>
        <span class="svc-lg" data-l="4"><span class="svc-sw l4"></span>Senior AC <b>{{ c4 }}</b></span>
      </div>
    </div>
    <div class="svc-grid" style="--svc-n: {{ mx_n }};">
      <span></span>
      {% for yr in (mx.start..mx.end) %}<span class="svc-yr">&rsquo;{{ yr | append: "" | slice: 2, 2 }}</span>{% endfor %}
      <span class="svc-yr">peak</span>
      {{ ascent_row }}
      {{ mx_body }}
    </div>
  </div>

  <div class="svc-section-label">Journal Reviewing</div>
  <div class="svc-journals">
    {% for j in s.journals.standing %}<span class="svc-journal is-standing">{{ j }}<small>standing reviewer</small></span>{% endfor %}
    {% for j in s.journals.others %}<span class="svc-journal">{{ j }}</span>{% endfor %}
  </div>

</div>
<script>
(function () {
  var page = document.querySelector(".svc-page");
  if (!page) return;
  page.classList.add("svc-js");
  var hasIO = "IntersectionObserver" in window;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. count-up stats */
  var nums = page.querySelectorAll(".svc-stat-num[data-to]");
  function countUp(el) {
    var to = +el.getAttribute("data-to"), t0 = null, dur = 1500;
    function tick(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (hasIO && !reduce) {
    var io1 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); io1.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { el.textContent = "0"; io1.observe(el); });
  }

  /* 2. reveal matrix + staircase when scrolled into view */
  var mxEl = page.querySelector(".svc-mx");
  if (mxEl) {
    if (hasIO && !reduce) {
      var io2 = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { mxEl.classList.add("is-in"); io2.disconnect(); }
      }, { threshold: 0.15 });
      io2.observe(mxEl);
    } else { mxEl.classList.add("is-in"); }
  }

  /* 3. cross-page venue tracing */
  var locked = null;
  var traceName = page.querySelector(".svc-trace-name");
  function apply(list) {
    var any = list && list.length;
    page.querySelectorAll("[data-v]").forEach(function (el) {
      var vs = el.getAttribute("data-v").split("|");
      el.classList.toggle("is-lit", !!any && vs.some(function (v) { return list.indexOf(v) > -1; }));
    });
    page.classList.toggle("has-focus", !!any);
    page.classList.toggle("has-org-match", !!any && !!page.querySelector(".svc-row.is-lit"));
  }
  function setLock(v) {
    locked = v;
    page.classList.toggle("is-locked", !!v);
    if (traceName) traceName.textContent = v || "";
    page.querySelectorAll("button.svc-vn").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-venue") === v ? "true" : "false");
    });
    apply(v ? [v] : null);
  }
  page.querySelectorAll("button.svc-vn").forEach(function (b) {
    b.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var v = b.getAttribute("data-venue");
      setLock(locked === v ? null : v);
    });
  });
  page.querySelectorAll(".svc-row[data-v]").forEach(function (row) {
    row.addEventListener("mouseenter", function () { if (!locked) apply(row.getAttribute("data-v").split("|")); });
    row.addEventListener("mouseleave", function () { if (!locked) apply(null); });
  });
  var clr = page.querySelector(".svc-trace button");
  if (clr) clr.addEventListener("click", function (ev) { ev.stopPropagation(); setLock(null); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && locked) setLock(null); });
  document.addEventListener("click", function (e) {
    if (locked && !e.target.closest(".svc-mx") && !e.target.closest(".svc-row")) setLock(null);
  });
})();
</script>
{:/nomarkdown}
