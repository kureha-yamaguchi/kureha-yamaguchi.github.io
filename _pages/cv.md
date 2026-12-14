---
layout: page
permalink: /cv/
title: cv
nav: true
nav_order: 1
---

<style>
  .cv-page {
    position: relative;
    margin-bottom: 0.75rem;
  }
  .cv-page img {
    display: block;
    width: 100%;
    height: auto;
  }
  .cv-page a {
    position: absolute;
  }
  html[data-theme="dark"] .cv-page img {
    filter: invert(1) hue-rotate(180deg);
  }
</style>

CV last updated 14 December 2026 ([download PDF]({{ '/assets/pdf/KY_Dec_2026_redacted.pdf' | relative_url }}))

{% include cv_pages.liquid %}
