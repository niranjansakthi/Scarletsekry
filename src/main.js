import './styles/theme.css';
import { ADHIAMUDHAM_THEME, COLLECTIONS, STORY_ORIGINS, TESTIMONIALS } from './ui/data.js';
import { renderAppMarkup } from './ui/components.js';
import { initScene } from './scene/index.js';

function mountApp() {
  const appEl = document.getElementById('app');
  const canvasContainer = document.getElementById('scene-canvas-container');

  if (!appEl || !canvasContainer) {
    return;
  }

  appEl.innerHTML = renderAppMarkup();

  // Initialize Three.js 3D motion graphics engine with graceful WebGL fallback
  let sceneApi = null;
  try {
    sceneApi = initScene(canvasContainer, ADHIAMUDHAM_THEME);
  } catch (err) {
    console.warn('3D scene fallback engaged:', err);
    const note = document.createElement('div');
    note.className = 'webgl-fallback-note';
    note.textContent = '2D theme mode active (WebGL unavailable in this environment).';
    document.body.appendChild(note);
  }

  // Section tracking via IntersectionObserver + continuous scroll progress
  const sectionEls = Array.from(document.querySelectorAll('[data-section]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[data-nav-section]'));
  const hudDots = Array.from(document.querySelectorAll('.hud-section-dot[data-hud-section]'));
  let activeSection = 0;

  function applyActiveSection(index) {
    if (index === activeSection && index !== 0) {
      return;
    }
    activeSection = index;
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', Number(link.dataset.navSection) === index);
    });
    hudDots.forEach((dot) => {
      dot.classList.toggle('is-active', Number(dot.dataset.hudSection) === index);
    });
    if (sceneApi && typeof sceneApi.setSection === 'function') {
      sceneApi.setSection(index);
    }
  }

  if ('IntersectionObserver' in window && sectionEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry) {
          const idx = Number(bestEntry.target.getAttribute('data-section'));
          if (!Number.isNaN(idx)) {
            applyActiveSection(idx);
          }
        }
      },
      {
        threshold: [0.2, 0.45, 0.7],
        rootMargin: '-12% 0px -18% 0px',
      }
    );
    sectionEls.forEach((el) => observer.observe(el));
  }

  let scrollRaf = null;
  function handleScroll() {
    if (scrollRaf !== null) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = null;
      if (!sceneApi || typeof sceneApi.setScrollProgress !== 'function') return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      sceneApi.setScrollProgress(progress);
    });
  }
  window.addEventListener('scroll', handleScroll, { passive: true });

  // Navigation smooth scroll + mobile menu drawer
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function scrollToSection(index) {
    const target = sectionEls.find((el) => Number(el.dataset.section) === index);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      applyActiveSection(index);
    }
    if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      mobileDrawer.classList.remove('is-open');
      mobileToggle?.setAttribute('aria-expanded', 'false');
    }
  }

  document.querySelectorAll('[data-nav-section]').forEach((el) => {
    el.addEventListener('click', (event) => {
      const idx = Number(el.getAttribute('data-nav-section'));
      if (!Number.isNaN(idx)) {
        event.preventDefault();
        scrollToSection(idx);
      }
    });
  });

  hudDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-hud-section'));
      if (!Number.isNaN(idx)) {
        scrollToSection(idx);
      }
    });
  });

  mobileToggle?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Collection cards interactive spotlight
  const collectionCards = Array.from(document.querySelectorAll('[data-collection-index]'));
  const spotlightEl = document.getElementById('collection-spotlight');

  function selectCollection(idx) {
    const col = COLLECTIONS[idx];
    if (!col || !spotlightEl) return;

    collectionCards.forEach((card, i) => {
      const selected = i === idx;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    spotlightEl.innerHTML = `
      <div>
        <p class="eyebrow" style="margin-bottom:4px;">SELECTED COLLECTION · ${col.origin.toUpperCase()}</p>
        <h3 style="margin:0;color:var(--color-banana-leaf);font-size:1.2rem;">${col.title}</h3>
      </div>
      <div class="spotlight-meta">
        ${col.highlights.map((h) => `<span class="spotlight-chip">${h}</span>`).join('')}
      </div>
    `;

    // Subtle motion accent response when switching collection
    const modes = ['flow', 'vortex', 'pulse', 'flow'];
    const targetMode = modes[idx % modes.length];
    document.querySelectorAll('[data-motion-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-motion-mode') === targetMode);
    });
    if (sceneApi && typeof sceneApi.setMotionMode === 'function') {
      sceneApi.setMotionMode(targetMode);
    }
  }

  collectionCards.forEach((card) => {
    const idx = Number(card.getAttribute('data-collection-index'));
    card.addEventListener('click', () => selectCollection(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCollection(idx);
      }
    });
  });

  // Our Story interactive origin tabs
  const storyTabs = Array.from(document.querySelectorAll('[data-story-index]'));
  const storyBox = document.getElementById('story-detail-box');

  storyTabs.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const idx = Number(tabBtn.getAttribute('data-story-index'));
      const item = STORY_ORIGINS[idx];
      if (!item || !storyBox) return;

      storyTabs.forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      storyBox.innerHTML = `
        <h3>${item.title}</h3>
        <p>${item.body}</p>
      `;
    });
  });

  // Testimonials carousel
  let testimonialIndex = 0;
  const quoteEl = document.getElementById('testimonial-quote');
  const authorEl = document.getElementById('testimonial-author');
  const metaEl = document.getElementById('testimonial-meta');
  const dotEls = Array.from(document.querySelectorAll('[data-testimonial-dot]'));

  function showTestimonial(nextIdx) {
    testimonialIndex = (nextIdx + TESTIMONIALS.length) % TESTIMONIALS.length;
    const item = TESTIMONIALS[testimonialIndex];
    if (quoteEl) quoteEl.textContent = `“${item.quote}”`;
    if (authorEl) authorEl.textContent = item.author;
    if (metaEl) metaEl.textContent = `${item.location} · ${item.product}`;
    dotEls.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === testimonialIndex);
    });
  }

  document.getElementById('prev-testimonial')?.addEventListener('click', () => {
    showTestimonial(testimonialIndex - 1);
  });
  document.getElementById('next-testimonial')?.addEventListener('click', () => {
    showTestimonial(testimonialIndex + 1);
  });
  dotEls.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-testimonial-dot'));
      if (!Number.isNaN(idx)) showTestimonial(idx);
    });
  });

  // Newsletter form interactive feedback
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterStatus = document.getElementById('newsletter-status');

  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterEmail?.value?.trim();
    if (!email) return;
    if (newsletterStatus) {
      newsletterStatus.textContent = `Subscribed ${email} to weekly Tamil Nadu harvest pressing alerts.`;
    }
    if (newsletterEmail) {
      newsletterEmail.value = '';
    }
  });

  // 3D Motion Mode controls + Immersive Focus 3D toggle
  const motionModeBtns = Array.from(document.querySelectorAll('[data-motion-mode]'));
  motionModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-motion-mode');
      motionModeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (sceneApi && typeof sceneApi.setMotionMode === 'function' && mode) {
        sceneApi.setMotionMode(mode);
      }
    });
  });

  const navImmersiveBtn = document.getElementById('nav-immersive-btn');
  const heroImmersiveBtn = document.getElementById('hero-3d-focus-btn');
  const storyImmersiveBtn = document.getElementById('story-focus-3d-btn');
  const hudImmersiveBtn = document.getElementById('hud-immersive-toggle');

  function setImmersiveMode(enabled) {
    document.body.classList.toggle('immersive-3d', enabled);
    [navImmersiveBtn, hudImmersiveBtn].forEach((btn) => {
      if (!btn) return;
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.classList.toggle('is-active', enabled);
    });
    if (hudImmersiveBtn) {
      hudImmersiveBtn.textContent = enabled ? 'Exit 3D Focus' : 'Focus 3D';
    }
  }

  function toggleImmersiveMode() {
    setImmersiveMode(!document.body.classList.contains('immersive-3d'));
  }

  navImmersiveBtn?.addEventListener('click', toggleImmersiveMode);
  heroImmersiveBtn?.addEventListener('click', () => setImmersiveMode(true));
  storyImmersiveBtn?.addEventListener('click', () => setImmersiveMode(true));
  hudImmersiveBtn?.addEventListener('click', toggleImmersiveMode);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('immersive-3d')) {
      setImmersiveMode(false);
    }
  });

  window.addEventListener('beforeunload', () => {
    window.removeEventListener('scroll', handleScroll);
    if (sceneApi && typeof sceneApi.destroy === 'function') {
      sceneApi.destroy();
    }
  });
}

mountApp();
