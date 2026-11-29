---
layout: page
title: Projects
permalink: /projects/
description: Research projects and selected papers.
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
