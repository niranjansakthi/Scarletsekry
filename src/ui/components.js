import {
  COLLECTIONS,
  SECTIONS_META,
  STORY_ORIGINS,
  TESTIMONIALS,
  TRUST_STRIP_ITEMS,
  WHY_PILLARS,
} from './data.js';

const ICONS = {
  leaf: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  sprout: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
  droplet: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
  shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
  sun: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  hexagon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  grain: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/></svg>`,
  star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
};

export function renderAppMarkup() {
  const defaultCollection = COLLECTIONS[0];
  const defaultStory = STORY_ORIGINS[0];
  const defaultTestimonial = TESTIMONIALS[0];

  return `
    <div class="announcement-bar ui-dimmable">
      Free delivery on orders above ₹999 · Fresh Harvest Dispatched Weekly From Tamil Nadu
    </div>

    <header class="site-header ui-dimmable">
      <div class="container nav-inner">
        <a href="#hero" class="brand-link" data-nav-section="0">
          <span class="brand-mark">${ICONS.leaf}</span>
          <span>
            Adhiamudham
            <span class="brand-sub">Natural Staples</span>
          </span>
        </a>

        <nav aria-label="Primary navigation">
          <ul class="nav-links">
            <li><a href="#hero" class="is-active" data-nav-section="0">Home</a></li>
            <li><a href="#collections" data-nav-section="1">Collections</a></li>
            <li><a href="#story" data-nav-section="2">Our Story</a></li>
            <li><a href="#why-pure" data-nav-section="3">Why Pure</a></li>
            <li><a href="#voices" data-nav-section="4">Voices</a></li>
          </ul>
        </nav>

        <div class="nav-actions">
          <button type="button" class="nav-pill-btn" id="nav-immersive-btn" aria-pressed="false">
            3D Stage
          </button>
          <a href="#collections" class="nav-cta-btn" data-nav-section="1">
            Shop Harvest ${ICONS.arrowRight}
          </a>
          <button
            type="button"
            class="mobile-menu-btn"
            id="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
          >
            ${ICONS.menu}
          </button>
        </div>
      </div>

      <div class="mobile-drawer" id="mobile-drawer">
        <a href="#hero" data-nav-section="0">Home</a>
        <a href="#collections" data-nav-section="1">Collections</a>
        <a href="#story" data-nav-section="2">Our Story</a>
        <a href="#why-pure" data-nav-section="3">Why Pure</a>
        <a href="#voices" data-nav-section="4">Voices</a>
      </div>
    </header>

    <main>
      <!-- Section 0: Hero -->
      <section id="hero" class="hero-section ui-dimmable" data-section="0">
        <div class="container hero-grid">
          <div class="hero-content">
            <div class="hero-badges-row">
              <div class="hero-cert-pill">
                <span class="hero-cert-dot" aria-hidden="true"></span>
                <span>FSSAI: 22420301000104 · GST: 33dfups5325n1zm</span>
              </div>
              <div class="iso-badge-card">
                <span class="iso-badge-icon">${ICONS.shield}</span>
                <div>
                  <span class="iso-badge-title">ISO 9001:2015</span>
                  <span class="iso-badge-sub">CERTIFIED</span>
                </div>
              </div>
            </div>

            <p class="eyebrow">FARM-SOURCED · MINIMALLY PROCESSED</p>
            <h1 class="hero-title">
              Fresh From Farmers.
              <span class="hero-title-accent">Live the Natural Life.</span>
            </h1>

            <p class="hero-subtitle">
              Cold-pressed oils, raw forest honey, heirloom millets, and herbal powders —
              sourced directly from Tamil Nadu farmers, delivered to your kitchen.
            </p>

            <div class="hero-cta-row">
              <a href="#collections" class="btn-primary-herb" data-nav-section="1">
                Explore Bestsellers ${ICONS.arrowRight}
              </a>
              <button type="button" class="btn-ghost-light" id="hero-3d-focus-btn">
                Inspect 3D Sculpture
              </button>
            </div>
          </div>

          <div class="hero-visual-stage">
            <div class="hero-stage-caption">
              <strong>Live 3D Harvest Motion</strong>
              Move your pointer or scroll to glide through botanical forms &amp; golden droplets.
            </div>
          </div>
        </div>
        <div class="hero-bottom-fade" aria-hidden="true"></div>
      </section>

      <!-- Trust Strip -->
      <div class="trust-strip ui-dimmable">
        <div class="container trust-grid">
          ${TRUST_STRIP_ITEMS.map(
            (item) => `
            <div class="trust-item">
              <span class="trust-icon">${ICONS[item.icon]}</span>
              <div>
                <div class="trust-label">${item.label}</div>
                <div class="trust-desc">${item.desc}</div>
              </div>
            </div>`
          ).join('')}
        </div>
      </div>

      <!-- Section 1: Collections -->
      <section id="collections" class="section-ivory ui-dimmable" data-section="1">
        <div class="container">
          <div class="section-header">
            <div>
              <p class="eyebrow">CURATED PANTRY STAPLES</p>
              <h2 class="section-title">Harvested Pure, Pressed With Care</h2>
            </div>
            <p class="section-lead">
              Select any staple category to inspect harvest origins and shift the live 3D motion field.
            </p>
          </div>

          <div class="collections-grid" id="collections-grid">
            ${COLLECTIONS.map(
              (col, idx) => `
              <article
                class="collection-card ${idx === 0 ? 'is-selected' : ''}"
                data-collection-index="${idx}"
                tabindex="0"
                role="button"
                aria-pressed="${idx === 0 ? 'true' : 'false'}"
              >
                <div>
                  <div class="collection-icon-well">${ICONS[col.icon]}</div>
                  <div class="collection-tag">${col.tag}</div>
                  <h3 class="collection-title">${col.title}</h3>
                  <p class="collection-desc">${col.desc}</p>
                </div>
                <span class="collection-btn">
                  Explore ${col.title.split(' ')[0]} ${ICONS.arrowRight}
                </span>
              </article>`
            ).join('')}
          </div>

          <div class="collection-spotlight" id="collection-spotlight" aria-live="polite">
            <div>
              <p class="eyebrow" style="margin-bottom:4px;">SELECTED COLLECTION · ${defaultCollection.origin.toUpperCase()}</p>
              <h3 style="margin:0;color:var(--color-banana-leaf);font-size:1.2rem;">${defaultCollection.title}</h3>
            </div>
            <div class="spotlight-meta">
              ${defaultCollection.highlights.map((h) => `<span class="spotlight-chip">${h}</span>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Our Story (with Open Interactive 3D Frame) -->
      <section id="story" class="story-section ui-dimmable" data-section="2">
        <div class="container story-grid">
          <div>
            <p class="eyebrow">ROOTED IN TAMIL NADU</p>
            <h2 class="section-title">From Soil to Kitchen Without Shortcuts</h2>
            <p class="section-lead" style="margin-top:12px;">
              Adhiamudham bridges traditional agrarian craft with modern purity verification—bringing
              unrefined oils, forest honey, and stone-milled grains directly to everyday tables.
            </p>

            <div class="story-tabs" role="tablist" aria-label="Our Story pillars">
              ${STORY_ORIGINS.map(
                (item, idx) => `
                <button
                  type="button"
                  role="tab"
                  class="story-tab-btn ${idx === 0 ? 'is-active' : ''}"
                  data-story-index="${idx}"
                  aria-selected="${idx === 0 ? 'true' : 'false'}"
                >
                  ${item.tab}
                </button>`
              ).join('')}
            </div>

            <div class="story-detail-box" id="story-detail-box">
              <h3>${defaultStory.title}</h3>
              <p>${defaultStory.body}</p>
            </div>
          </div>

          <div class="story-3d-frame">
            <div class="story-3d-top">
              <span class="story-3d-badge">Interactive 3D Botanical Stage</span>
              <button type="button" class="nav-pill-btn" id="story-focus-3d-btn">
                Expand 3D View
              </button>
            </div>

            <div class="story-3d-stats">
              <div class="story-stat-card">
                <span class="story-stat-value">40+</span>
                <span class="story-stat-label">Partner Farms</span>
              </div>
              <div class="story-stat-card">
                <span class="story-stat-value">&lt;42°C</span>
                <span class="story-stat-label">Cold-Press Temp</span>
              </div>
              <div class="story-stat-card">
                <span class="story-stat-value">100%</span>
                <span class="story-stat-label">Unrefined Lots</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: Why Adhiamudham -->
      <section id="why-pure" class="section-white ui-dimmable" data-section="3">
        <div class="container">
          <div class="section-header">
            <div>
              <p class="eyebrow">WHY ADHIAMUDHAM</p>
              <h2 class="section-title">Four Pillars of Honest Nutrition</h2>
            </div>
            <p class="section-lead">
              Every harvest follows transparent sourcing, gentle processing, and verified laboratory quality.
            </p>
          </div>

          <div class="pillars-grid">
            ${WHY_PILLARS.map(
              (pillar) => `
              <article class="pillar-card">
                <span class="pillar-num">${pillar.num}</span>
                <h3>${pillar.title}</h3>
                <p>${pillar.desc}</p>
              </article>`
            ).join('')}
          </div>
        </div>
      </section>

      <!-- Section 4: Customer Voices & Newsletter -->
      <section id="voices" class="section-ivory ui-dimmable" data-section="4">
        <div class="container">
          <div class="section-header">
            <div>
              <p class="eyebrow">KITCHEN TESTIMONIALS</p>
              <h2 class="section-title">Trusted Across Homes</h2>
            </div>
            <p class="section-lead">
              Real feedback from families cooking with our wood-pressed oils, raw honey, and millets.
            </p>
          </div>

          <div class="testimonial-wrap">
            <div class="testimonial-card" id="testimonial-card" aria-live="polite">
              <div>
                <div class="stars-row" aria-label="5 out of 5 stars">
                  ${ICONS.star.repeat(5)}
                </div>
                <blockquote class="testimonial-quote" id="testimonial-quote" style="margin-top:16px;">
                  “${defaultTestimonial.quote}”
                </blockquote>
              </div>

              <div class="testimonial-footer">
                <div>
                  <div class="testimonial-author" id="testimonial-author">${defaultTestimonial.author}</div>
                  <div class="testimonial-location" id="testimonial-meta">
                    ${defaultTestimonial.location} · ${defaultTestimonial.product}
                  </div>
                </div>

                <div class="carousel-controls">
                  <button type="button" class="carousel-btn" id="prev-testimonial" aria-label="Previous testimonial">‹</button>
                  <div class="carousel-dots" id="testimonial-dots">
                    ${TESTIMONIALS.map(
                      (_, idx) => `
                      <button
                        type="button"
                        class="carousel-dot ${idx === 0 ? 'is-active' : ''}"
                        data-testimonial-dot="${idx}"
                        aria-label="Show testimonial ${idx + 1}"
                      ></button>`
                    ).join('')}
                  </div>
                  <button type="button" class="carousel-btn" id="next-testimonial" aria-label="Next testimonial">›</button>
                </div>
              </div>
            </div>

            <aside class="quality-summary-card">
              <div>
                <p class="eyebrow" style="color:var(--color-turmeric);">VERIFIED PURITY</p>
                <div class="big-rating">4.9 / 5</div>
                <p style="margin:10px 0 0;color:var(--text-light-90);font-size:0.9375rem;">
                  Average kitchen satisfaction rating across cold-pressed oils, forest honey, and heirloom millets.
                </p>
              </div>
              <div style="font-size:0.8125rem;color:var(--text-light-75);">
                ISO 9001:2015 · FSSAI #22420301000104
              </div>
            </aside>
          </div>

          <div class="newsletter-box" style="margin-top:44px;">
            <div>
              <p class="eyebrow" style="margin-bottom:4px;">HARVEST DISPATCH NOTES</p>
              <h3 style="margin:0 0 6px;font-size:1.35rem;color:var(--color-banana-leaf);">
                Get Fresh Pressing Alerts &amp; Seasonal Offers
              </h3>
              <p style="margin:0;font-size:0.9rem;color:var(--text-dark-secondary);">
                Weekly updates when new wood-pressed sesame &amp; wildflower honey batches are bottled.
              </p>
            </div>

            <form class="newsletter-form" id="newsletter-form">
              <label for="newsletter-email" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                class="newsletter-input"
                placeholder="you@example.com"
                required
              />
              <button type="submit" class="newsletter-submit">Join Harvest List</button>
              <p class="newsletter-status" id="newsletter-status" role="status"></p>
            </form>
          </div>
        </div>
      </section>
    </main>

    <!-- Section 5: Footer -->
    <footer id="connect" class="site-footer ui-dimmable" data-section="5">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="#hero" class="brand-link" style="color:var(--text-light-ivory);margin-bottom:14px;" data-nav-section="0">
              <span class="brand-mark">${ICONS.leaf}</span>
              <span>Adhiamudham</span>
            </a>
            <p style="margin:0;color:var(--text-light-75);font-size:0.9rem;max-width:300px;">
              Fresh From Farmers. Live the Natural Life. Authentic Tamil Nadu cold-pressed oils,
              raw honey, millets, and herbal wellness staples.
            </p>
          </div>

          <div>
            <h3 class="footer-heading">Collections</h3>
            <ul class="footer-links">
              <li><a href="#collections" data-nav-section="1">Cold-Pressed Oils</a></li>
              <li><a href="#collections" data-nav-section="1">Raw Forest Honey</a></li>
              <li><a href="#collections" data-nav-section="1">Heirloom Millets</a></li>
              <li><a href="#collections" data-nav-section="1">Herbal Powders</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading">Standards</h3>
            <ul class="footer-links">
              <li><a href="#story" data-nav-section="2">Our Farmer Network</a></li>
              <li><a href="#why-pure" data-nav-section="3">ISO 9001:2015 Process</a></li>
              <li><a href="#voices" data-nav-section="4">Customer Stories</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading">Certifications</h3>
            <ul class="footer-links">
              <li><span style="color:var(--text-light-75);font-size:0.875rem;">FSSAI: 22420301000104</span></li>
              <li><span style="color:var(--text-light-75);font-size:0.875rem;">GST: 33dfups5325n1zm</span></li>
              <li><span style="color:var(--color-turmeric);font-size:0.875rem;font-weight:700;">Tamil Nadu, India</span></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Adhiamudham Natural Staples. All rights reserved.</span>
        </div>
      </div>
    </footer>

    <!-- Floating 3D Motion Controls HUD (never dimmed in 3D Stage mode) -->
    <aside class="motion-hud" aria-label="3D Motion Controls">
      <div class="hud-group" role="group" aria-label="Scene Sections">
        ${SECTIONS_META.map(
          (sec, idx) => `
          <button
            type="button"
            class="hud-section-dot ${idx === 0 ? 'is-active' : ''}"
            data-hud-section="${idx}"
            title="Jump to ${sec.label}"
            aria-label="Jump to ${sec.label}"
          ></button>`
        ).join('')}
      </div>

      <span class="hud-divider" aria-hidden="true"></span>

      <div class="hud-group" role="group" aria-label="3D Motion Mode">
        <button type="button" class="hud-btn is-active" data-motion-mode="flow">Flow</button>
        <button type="button" class="hud-btn" data-motion-mode="vortex">Vortex</button>
        <button type="button" class="hud-btn" data-motion-mode="pulse">Pulse</button>
      </div>

      <span class="hud-divider" aria-hidden="true"></span>

      <button type="button" class="hud-btn hud-btn-gold" id="hud-immersive-toggle" aria-pressed="false">
        Focus 3D
      </button>
    </aside>
  `;
}
