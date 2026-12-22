import * as THREE from 'three';

/**
 * Exact default palette extracted from https://www.adhiamudham.com/
 */
export const DEFAULT_THEME_HEX = Object.freeze({
  ivory: '#faf7ef',
  bananaLeaf: '#1e4a2e',
  herb: '#5a9b58',
  turmeric: '#c99a3b',
  ink: '#26301f',
  surface: '#ffffff',
});

/**
 * Parses a hex or CSS color string into a THREE.Color, falling back safely.
 * @param {string|THREE.Color|undefined} value
 * @param {string} fallbackHex
 * @returns {THREE.Color}
 */
function toSafeColor(value, fallbackHex) {
  const color = new THREE.Color();
  if (value instanceof THREE.Color) {
    return color.copy(value);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    // Handle rgba(r, g, b, a) by extracting rgb()
    const rgbaMatch = trimmed.match(
      /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i
    );
    if (rgbaMatch) {
      const r = Number(rgbaMatch[1]) / 255;
      const g = Number(rgbaMatch[2]) / 255;
      const b = Number(rgbaMatch[3]) / 255;
      return color.setRGB(r, g, b, THREE.SRGBColorSpace);
    }
    if (trimmed.length > 0) {
      try {
        color.set(trimmed);
        return color;
      } catch {
        // Fall through to fallback
      }
    }
  }
  return color.set(fallbackHex);
}

/**
 * Picks the first defined property from a list of candidate keys.
 * @param {Record<string, unknown>} source
 * @param {string[]} keys
 * @param {string} fallbackHex
 * @returns {THREE.Color}
 */
function pickColor(source, keys, fallbackHex) {
  if (!source || typeof source !== 'object') {
    return toSafeColor(undefined, fallbackHex);
  }
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
      return toSafeColor(source[key], fallbackHex);
    }
  }
  return toSafeColor(undefined, fallbackHex);
}

/**
 * Normalizes caller-provided themeColors into canonical Adhiamudham color roles.
 * @param {Record<string, string>} [themeColors]
 */
export function normalizeThemeColors(themeColors = {}) {
  return {
    ivory: pickColor(
      themeColors,
      ['ivory', 'textOnDark', 'background', 'textLight', 'bg'],
      DEFAULT_THEME_HEX.ivory
    ),
    bananaLeaf: pickColor(
      themeColors,
      ['bananaLeaf', 'heroBackground', 'primary', 'brand'],
      DEFAULT_THEME_HEX.bananaLeaf
    ),
    herb: pickColor(
      themeColors,
      ['herb', 'secondary', 'accentSecondary'],
      DEFAULT_THEME_HEX.herb
    ),
    turmeric: pickColor(
      themeColors,
      ['turmeric', 'accent', 'gold', 'highlight'],
      DEFAULT_THEME_HEX.turmeric
    ),
    ink: pickColor(
      themeColors,
      ['ink', 'textPrimary', 'foreground'],
      DEFAULT_THEME_HEX.ink
    ),
    surface: pickColor(
      themeColors,
      ['surface', 'card'],
      DEFAULT_THEME_HEX.surface
    ),
  };
}

/**
 * Creates a smoothly interpolating theme state controller so updateTheme()
 * transitions colors fluidly across frames without sudden pops.
 * @param {Record<string, string>} [initialColors]
 */
export function createThemeController(initialColors) {
  const current = normalizeThemeColors(initialColors);
  const target = normalizeThemeColors(initialColors);
  let dirty = false;

  return {
    current,
    setTarget(nextColors) {
      const normalized = normalizeThemeColors(nextColors);
      for (const key of Object.keys(target)) {
        target[key].copy(normalized[key]);
      }
      dirty = true;
    },
    /**
     * Advances smooth color interpolation; returns true if colors changed.
     * @param {number} alpha - Damping factor in [0, 1]
     */
    step(alpha) {
      if (!dirty) return false;
      let maxDelta = 0;
      for (const key of Object.keys(current)) {
        const c = current[key];
        const t = target[key];
        c.lerp(t, alpha);
        const delta =
          Math.abs(c.r - t.r) + Math.abs(c.g - t.g) + Math.abs(c.b - t.b);
        if (delta > maxDelta) maxDelta = delta;
      }
      if (maxDelta < 0.0005) {
        for (const key of Object.keys(current)) {
          current[key].copy(target[key]);
        }
        dirty = false;
      }
      return true;
    },
  };
}
