---
layout: page
title: Annotated Drafts · styles
permalink: /misc/drafts-styles/
sitemap: false
noindex: true
---

{% comment %} Both styles of the Misc card, for comparing. The live one is set in _data/misc.yml. {% endcomment %}
{% assign misc = site.pages | where: 'permalink', '/misc/' | first %}

{::nomarkdown}
<style>
  {{ misc._styles }}
</style>
<div class="misc-page">
  {% include annotated_drafts_entry.liquid style='fold' %}
  {% include annotated_drafts_entry.liquid style='clip' %}
</div>
{:/nomarkdown}
