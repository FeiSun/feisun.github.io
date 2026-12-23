---
layout: page
title: Projects
permalink: /projects/
description: Research projects and selected papers.
og_image: /assets/img/share/projects.jpg
nav: true
nav_order: 4
_styles: |
  .post-header .post-description {
    color: var(--global-text-color-light);
    font-size: 0.98rem;
    margin-bottom: 2.1rem;
  }
---

{% include model-editing/project-covers.liquid %}

{% comment %} Not public yet: _plugins/hide-knowledge-boundaries.rb {% endcomment %}
{% if site.data.knowledge_boundaries %}
{% include knowledge-boundaries/project-entry.liquid %}
{% endif %}

{% comment %} Hidden for now (owner, 2026-12-01); remove this comment to bring them back.
<link rel="stylesheet" href="{{ '/assets/css/personalization.css' | relative_url | bust_file_cache }}">
<section class="pers-entry" markdown="0" aria-labelledby="pers-entry-title">
  <h2 id="pers-entry-title"><a href="{{ '/projects/personalization/' | relative_url }}">On <em>repeat.</em></a></h2>
  <p>What does personalization leave out? Two studies of shopping feeds and AI memory.</p>
  <span>SIGIR 2020 &nbsp;·&nbsp; MemBubble 2026</span>
</section>

<link rel="stylesheet" href="{{ '/assets/css/forget-me.css' | relative_url | bust_file_cache }}">
<section class="fm-project-entry" markdown="0" aria-labelledby="fm-entry-title">
  <h2 id="fm-entry-title"><a href="{{ '/projects/forget-me/' | relative_url }}">Forget <em>me.</em></a></h2>
  <p>How can people keep control of their data after a model learns from it? Five studies connect sharing choices, privacy exposure, and selective unlearning.</p>
  <span>5 papers · 2022–2026</span>
</section>
{% endcomment %}

{% if site.projects.size > 0 %}
<details class="me-archive">
  <summary>Project archive</summary>
  <ul>
    {% assign archive_projects = site.projects | sort: 'importance' %}
    {% for project in archive_projects %}
      <li><a href="{{ project.url | relative_url }}">{{ project.title }}</a></li>
    {% endfor %}
  </ul>
</details>
{% endif %}
