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
  <ul class="wm-cadence">
    {% for item in jm.cadence %}
      <li class="wm-step">
        <h2>{{ item.title }}</h2>
        {{ item.body | markdownify }}
        {% if item.proof %}
          <a class="wm-proof" href="{{ item.proof.url | relative_url }}">
            <svg class="wm-proof-mark" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 18.5c5.5-1.2 10.2-5.8 13.8-12.5 1.4-2.6 3.8-3 4.5-0.8 0.7 2.2-1.8 6.4-5.4 9.2 3.8-1.1 8.2-0.4 12.6 2.1" />
              <path d="M9.5 21L13 15.5L16.5 21" stroke-width="1.4" />
            </svg>
            <span class="wm-proof-text">
              <span class="wm-proof-title">{{ item.proof.title }}</span>
              <span class="wm-proof-meta">{{ item.proof.meta }}</span>
            </span>
          </a>
        {% endif %}
      </li>
    {% endfor %}
  </ul>

  <div class="wm-label">Writing to Me</div>
  <section class="wm-sheet" aria-label="Writing to me">
    <div class="wm-letter">
      {% for para in jm.letter.body %}
        {{ para | markdownify }}
      {% endfor %}
    </div>
    <div class="wm-side">
      <div class="wm-ways">
        <svg class="wm-cords" aria-hidden="true" focusable="false">
          <path d="M0 0L-66 33" />
          <path d="M-66 33L-66 84" />
          <path d="M0 0L66 33" />
          <path d="M66 33L66 84" />
          <circle r="2.5" />
        </svg>
        <a class="wm-way" href="{{ jm.letter.form }}" target="_blank" rel="noopener">
        <span>Fill in the form</span>
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 3.5h6v6M10.5 3.5l-7 7" />
        </svg>
      </a>
        <a class="wm-way" href="mailto:{{ mail_addr }}?subject=%5BProspective%20Student%5D%20">Write an email</a>
      </div>
      <p class="wm-ps">P.S. {{ jm.letter.ps | markdownify | remove: '<p>' | remove: '</p>' | strip }}</p>
    </div>
  </section>
</div>
<script defer src="{{ '/assets/js/join-plates.js' | relative_url | bust_file_cache }}"></script>
{:/nomarkdown}
