---
layout: page
title: Reading
permalink: /reading/
description: Ten papers by others—some foundational, some recent—worth reading slowly before starting a project here.
nav: false
_styles: |
  .post-header .post-description {
    color: var(--global-text-color-light);
    font-size: 0.98rem;
    margin-bottom: 1.9rem;
  }
---

{% assign rd = site.data.reading %}

{::nomarkdown}
<div class="rd-page">
  <div class="rd-intro">
    {{ rd.intro | markdownify }}
  </div>

  <figure class="rd-fig">
    <div class="rd-plot" id="rd-plot" role="group" aria-label="Ten papers plotted by thread and publication year, 1954 to 2023">
      {% for t in rd.threads %}
        <div class="rd-lane-row" data-lane="{{ t.id }}" style="--tc: {{ t.color }}; --tc-dark: {{ t.color_dark }}">
          <button type="button" class="rd-lane-btn" data-filter="{{ t.id }}" aria-pressed="false">
            <i class="rd-swatch" aria-hidden="true"></i>
            <span class="rd-roman">{{ t.roman }}.</span>
            <span>{{ t.title }}</span>
          </button>
          <div class="rd-track">
            <svg class="rd-break" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" aria-hidden="true">
              <path d="M4.5 2L1.5 10M10.5 2L7.5 10" />
            </svg>
            {% for p in rd.papers %}
              {% if p.thread == t.id %}
                {% if p.year <= 1980 %}
                  {% assign rx = p.year | minus: 1950 | times: 175 | divided_by: 250.0 | plus: 4.0 %}
                {% else %}
                  {% assign rx = p.year | minus: 2012 | times: 660 | divided_by: 120.0 | plus: 30.0 %}
                {% endif %}
                <a
                  class="rd-pin"
                  href="#rd-{{ p.num }}"
                  data-ref="rd-{{ p.num }}"
                  style="left: {{ rx }}%"
                  title="[{{ p.num }}] {{ p.title }} ({{ p.year }})"
                  aria-label="[{{ p.num }}] {{ p.title }}, {{ p.year }}"
                >{{ p.num }}</a>
              {% endif %}
            {% endfor %}
          </div>
        </div>
      {% endfor %}

      <div class="rd-axis" aria-hidden="true">
        <span></span>
        <div class="rd-ticks">
          <span class="rd-tick" style="left: 6.8%">1954</span>
          <span class="rd-tick rd-tick--minor" style="left: 18.0%">1970</span>
          <svg class="rd-axis-break" viewBox="0 0 12 10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
            <path d="M4.5 1L1.5 9M10.5 1L7.5 9" />
          </svg>
          <span class="rd-tick" style="left: 35.5%">2013</span>
          <span class="rd-tick rd-tick--minor" style="left: 52.0%">2016</span>
          <span class="rd-tick" style="left: 68.5%">2019</span>
          <span class="rd-tick" style="left: 90.5%">2023</span>
        </div>
      </div>
    </div>

    <figcaption class="rd-cap">
      <span><b>Figure 1.</b> Lineage of questions across four threads, 1954–2023 (scale broken between 1975 and 2012). Select a thread to filter.</span>
      <button type="button" class="rd-reset" id="rd-reset" hidden>Show all ten →</button>
    </figcaption>
  </figure>

  {% for t in rd.threads %}
    <section class="rd-sec" data-sec="{{ t.id }}" style="--tc: {{ t.color }}; --tc-dark: {{ t.color_dark }}">
      <header class="rd-sec-head">
        <h2 class="rd-sec-title">
          <i class="rd-swatch" aria-hidden="true"></i>
          <span class="rd-sec-roman">{{ t.roman }}.</span>
          <span>{{ t.title }}</span>
        </h2>
        <p class="rd-sec-q">{{ t.question }}</p>
      </header>

      <ol class="rd-list">
        {% for p in rd.papers %}
          {% if p.thread == t.id %}
            <li class="rd-item" id="rd-{{ p.num }}" data-ref="rd-{{ p.num }}">
              <div class="rd-meta-col">
                <span class="rd-num">[{{ p.num }}]</span>
                <span class="rd-year">{{ p.year }}</span>
              </div>
              <div class="rd-body-col">
                <a class="rd-title" href="{{ p.url }}">{{ p.title }}</a>
                <p class="rd-byline">{{ p.authors }} &nbsp;·&nbsp; <em>{{ p.venue }}</em></p>
                <div class="rd-note">
                  {{ p.note | markdownify }}
                  {% if p.echo %}
                    <span class="rd-echo">↳ echoes in <a href="{{ p.echo.url | relative_url }}">{{ p.echo.label }}</a></span>
                  {% endif %}
                </div>
              </div>
            </li>
          {% endif %}
        {% endfor %}
      </ol>
    </section>
  {% endfor %}

  <footer class="rd-colophon">
    {{ rd.colophon | markdownify }}
  </footer>
</div>

<script>
  (() => {
    const plot = document.getElementById("rd-plot");
    if (!plot) return;
    const btns = [...plot.querySelectorAll(".rd-lane-btn")];
    const lanes = [...plot.querySelectorAll(".rd-lane-row")];
    const secs = [...document.querySelectorAll(".rd-sec")];
    const reset = document.getElementById("rd-reset");
    let active = null;

    function applyFilter(next) {
      active = active === next ? null : next;
      plot.classList.toggle("is-filtered", Boolean(active));
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === active)));
      lanes.forEach((l) => l.classList.toggle("is-dim", Boolean(active && l.dataset.lane !== active)));
      secs.forEach((s) => { s.hidden = Boolean(active && s.dataset.sec !== active); });
      if (reset) reset.hidden = !active;
    }

    btns.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));
    if (reset) reset.addEventListener("click", () => applyFilter(null));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && active) applyFilter(null);
    });

    // Cross-highlight between Figure 1 pins and bibliography items below
    const pins = new Map([...plot.querySelectorAll(".rd-pin")].map((el) => [el.dataset.ref, el]));
    const items = new Map([...document.querySelectorAll(".rd-item")].map((el) => [el.dataset.ref, el]));

    function setOn(id, on) {
      const p = pins.get(id), it = items.get(id);
      if (p) p.classList.toggle("is-on", on);
      if (it) it.classList.toggle("is-on", on);
    }

    pins.forEach((el, id) => {
      el.addEventListener("pointerenter", () => setOn(id, true));
      el.addEventListener("pointerleave", () => setOn(id, false));
      el.addEventListener("focus", () => setOn(id, true));
      el.addEventListener("blur", () => setOn(id, false));
      el.addEventListener("click", () => {
        const sec = items.get(id)?.closest(".rd-sec");
        if (sec && sec.hidden) applyFilter(null);
      });
    });

    items.forEach((el, id) => {
      el.addEventListener("pointerenter", () => setOn(id, true));
      el.addEventListener("pointerleave", () => setOn(id, false));
    });
  })();
</script>
{:/nomarkdown}
