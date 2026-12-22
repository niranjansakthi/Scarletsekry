import { normalizeThemeColors } from './theme.js';

/**
 * Graceful non-WebGL fallback rendering layered botanical SVG/gradient motion
 * matching the exact Adhiamudham palette and honoring the full initScene API.
 *
 * @param {HTMLElement} container
 * @param {Record<string, string>} [initialThemeColors]
 */
export function createFallbackScene(container, initialThemeColors) {
  let theme = normalizeThemeColors(initialThemeColors);
  let sectionIndex = 0;
  let scrollProgress = 0;

  const wrapper = document.createElement('div');
  wrapper.className = 'adhiamudham-scene-fallback';
  wrapper.setAttribute('aria-hidden', 'true');
  Object.assign(wrapper.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    pointerEvents: 'none',
    transition: 'background 600ms ease',
  });

  const glowOrb = document.createElement('div');
  Object.assign(glowOrb.style, {
    position: 'absolute',
    width: '54vmax',
    height: '54vmax',
    right: '-10vmax',
    top: '10%',
    borderRadius: '50%',
    filter: 'blur(64px)',
    opacity: '0.45',
    transition: 'transform 500ms ease, background 600ms ease',
  });

  const ring = document.createElement('div');
  Object.assign(ring.style, {
    position: 'absolute',
    width: '36vmax',
    height: '36vmax',
    right: '6vw',
    top: '22%',
    borderRadius: '50%',
    border: '1.5px solid rgba(201, 154, 59, 0.35)',
    boxShadow: 'inset 0 0 48px rgba(90, 155, 88, 0.2)',
    transition: 'transform 600ms ease',
  });

  wrapper.appendChild(glowOrb);
  wrapper.appendChild(ring);
  container.appendChild(wrapper);

  const applyVisuals = () => {
    const isLightSection = scrollProgress > 0.14 && scrollProgress < 0.86;
    const baseHex = isLightSection
      ? `#${theme.ivory.getHexString()}`
      : `#${theme.bananaLeaf.getHexString()}`;
    const herbHex = `#${theme.herb.getHexString()}`;
    const turmericHex = `#${theme.turmeric.getHexString()}`;

    wrapper.style.background = `radial-gradient(circle at 72% 45%, ${herbHex}33 0%, ${baseHex} 68%)`;
    glowOrb.style.background = `radial-gradient(circle, ${turmericHex}88 0%, ${herbHex}44 45%, transparent 72%)`;
    const offsetY = (sectionIndex % 4) * 14;
    glowOrb.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    ring.style.transform = `rotate(${sectionIndex * 24}deg) scale(${1 + (scrollProgress % 0.2)})`;
  };

  applyVisuals();

  return {
    updateTheme(nextColors) {
      theme = normalizeThemeColors(nextColors);
      applyVisuals();
    },
    setSection(index) {
      sectionIndex = Number.isFinite(index) ? index : 0;
      applyVisuals();
    },
    setScrollProgress(progress) {
      scrollProgress = Math.max(0, Math.min(1, Number(progress) || 0));
      applyVisuals();
    },
    setMotionMode() {},
    destroy() {
      if (wrapper.parentNode === container) {
        container.removeChild(wrapper);
      }
    },
  };
}
