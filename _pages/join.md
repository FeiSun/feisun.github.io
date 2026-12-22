---
layout: page
title: Working With Me
permalink: /join/
description: Notes for prospective students and interns considering the STAR Group at ICT, CAS.
nav: false
_styles: |
  .post-header .post-description {
    color: var(--global-text-color-light);
    font-size: 0.98rem;
    margin-bottom: 2rem;
  }
---

{% assign jm = site.data.join %}
{% assign mail_addr = site.data.socials.email | encode_email %}

{::nomarkdown}
<div class="wm-page">
  <div class="wm-lead">
    {% for para in jm.lead %}
      {{ para | markdownify }}
    {% endfor %}
  </div>

  <div class="wm-label">How We Work</div>
  <ol class="wm-cadence">
    {% for item in jm.cadence %}
      <li class="wm-step">
        <span class="wm-no">{{ item.num }}</span>
        <div class="wm-step-body">
          <h2>{{ item.title }}.</h2>
          {{ item.body | markdownify }}
          {% if item.proof %}
            <div>
              <a class="wm-proof" href="{{ item.proof.url | relative_url }}">
                <svg class="wm-proof-mark" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 18.5c5.5-1.2 10.2-5.8 13.8-12.5 1.4-2.6 3.8-3 4.5-0.8 0.7 2.2-1.8 6.4-5.4 9.2 3.8-1.1 8.2-0.4 12.6 2.1" />
                  <path d="M9.5 21L13 15.5L16.5 21" stroke-width="1.4" />
                </svg>
                <span class="wm-proof-text">
                  <span class="wm-proof-title">{{ item.proof.title }}</span>
                  <span class="wm-proof-meta">— {{ item.proof.meta }}</span>
                  <span class="wm-proof-arrow" aria-hidden="true">→</span>
                </span>
              </a>
            </div>
          {% endif %}
        </div>
      </li>
    {% endfor %}
  </ol>

  <div class="wm-label">Paths &amp; Timing</div>
  <div class="wm-paths" role="table" aria-label="Admissions and internship paths">
    <div class="wm-path-head" role="row">
      <span role="columnheader">Path</span>
      <span role="columnheader">Window</span>
      <span role="columnheader">Notes</span>
    </div>
    {% for p in jm.paths %}
      <div class="wm-path-row" role="row">
        <span class="wm-path-role" role="cell">{{ p.role }}</span>
        <span class="wm-path-win" role="cell">{{ p.window }}</span>
        <div class="wm-path-desc" role="cell">{{ p.detail | markdownify }}</div>
      </div>
    {% endfor %}
  </div>

  <div class="wm-label">Writing to Me</div>
  <section class="wm-sheet" aria-label="How to write a first email">
    <div class="wm-sheet-head">
      <div class="wm-headers">
        <span class="wm-hdr-k">To</span>
        <span class="wm-hdr-v">{{ site.data.socials.email }}</span>
        <span class="wm-hdr-k">Subject</span>
        <span class="wm-hdr-v">{{ jm.letter.subject }}</span>
      </div>
      <a class="wm-compose" href="mailto:{{ mail_addr }}?subject=%5BProspective%20Student%5D%20">
        <span>Write an email</span>
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 3.5h6v6M10.5 3.5l-7 7" />
        </svg>
      </a>
    </div>

    <p class="wm-sheet-intro">{{ jm.letter.intro }}</p>

    <ol class="wm-items">
      {% for it in jm.letter.items %}
        <li>
          <span class="wm-item-n">{{ forloop.index }}.</span>
          <div class="wm-item-p">
            <strong>{{ it.title }}</strong>
            {{ it.body | markdownify | remove: '<p>' | remove: '</p>' | strip }}
          </div>
        </li>
      {% endfor %}
    </ol>
  </section>

  <p class="wm-ps">
    <b>P.S.</b> {{ jm.letter.ps | markdownify | remove: '<p>' | remove: '</p>' | strip }}
  </p>
</div>
{:/nomarkdown}
