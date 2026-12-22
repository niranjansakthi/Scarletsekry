import * as THREE from 'three';
import { createThemeController } from './theme.js';
import { createStudioEnvironment } from './environment.js';
import { createBackdropMaterial } from './shaders.js';
import { createBotanicalSculpture } from './sculpture.js';
import { createParticleField } from './particles.js';
import { createChoreographer } from './choreography.js';
import { createFallbackScene } from './fallback.js';

/**
 * Initializes the interactive Three.js 3D motion graphics engine inside `container`.
 *
 * @param {HTMLElement} container - Fixed or sized container element (e.g. #scene-canvas-container).
 * @param {Record<string, string>} [themeColors] - Optional Adhiamudham palette overrides.
 * @returns {{
 *   updateTheme: (themeColors: Record<string, string>) => void,
 *   setSection: (index: number) => void,
 *   setScrollProgress: (progress: number) => void,
 *   setMotionMode: (mode: 'flow' | 'vortex' | 'pulse') => void,
 *   destroy: () => void,
 * }}
 */
export function initScene(container, themeColors) {
  if (!container) {
    throw new Error('initScene requires a valid DOM container element.');
  }

  const themeCtrl = createThemeController(themeColors);
  const colors = themeCtrl.current;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return createFallbackScene(container, themeColors);
  }

  if (!renderer.getContext()) {
    renderer.dispose();
    return createFallbackScene(container, themeColors);
  }

  const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(getDpr());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const canvas = renderer.domElement;
  Object.assign(canvas.style, {
    display: 'block',
    width: '100%',
    height: '100%',
  });
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const studioEnv = createStudioEnvironment(renderer, colors);
  scene.environment = studioEnv.envMap;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.25, 6.4);

  // Physically balanced 3-point botanical studio lighting
  const ambientLight = new THREE.AmbientLight(colors.ivory.clone(), 0.55);
  const hemiLight = new THREE.HemisphereLight(
    colors.ivory.clone(),
    colors.bananaLeaf.clone(),
    0.85
  );
  const keyLight = new THREE.DirectionalLight(colors.ivory.clone(), 2.1);
  keyLight.position.set(4.5, 5.5, 4.5);

  const rimLight = new THREE.DirectionalLight(colors.turmeric.clone(), 2.4);
  rimLight.position.set(-5.0, 2.0, -3.5);

  const fillLight = new THREE.PointLight(colors.herb.clone(), 2.2, 18, 1.5);
  fillLight.position.set(3.2, -2.5, 3.0);

  scene.add(ambientLight, hemiLight, keyLight, rimLight, fillLight);

  // Full-screen atmospheric GLSL backdrop
  const backdropGeo = new THREE.PlaneGeometry(2, 2);
  const backdropMat = createBackdropMaterial(colors);
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.frustumCulled = false;
  backdropMesh.renderOrder = -100;
  scene.add(backdropMesh);

  // Centerpiece layered 3D kinetic sculpture & particle field
  const sculpture = createBotanicalSculpture(colors);
  scene.add(sculpture.root);

  const particles = createParticleField(colors, 420);
  particles.setPixelRatio(getDpr());
  scene.add(particles.points);

  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const choreographer = createChoreographer({ reducedMotion });

  const syncAllColors = () => {
    ambientLight.color.copy(colors.ivory);
    hemiLight.color.copy(colors.ivory);
    hemiLight.groundColor.copy(colors.bananaLeaf);
    keyLight.color.copy(colors.ivory);
    rimLight.color.copy(colors.turmeric);
    fillLight.color.copy(colors.herb);

    backdropMat.uniforms.uBananaLeaf.value.copy(colors.bananaLeaf);
    backdropMat.uniforms.uIvory.value.copy(colors.ivory);
    backdropMat.uniforms.uHerb.value.copy(colors.herb);
    backdropMat.uniforms.uTurmeric.value.copy(colors.turmeric);

    sculpture.syncColors(colors);
    particles.syncColors(colors);
  };

  // Responsive resize handling
  const updateSize = () => {
    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || window.innerWidth));
    const height = Math.max(1, Math.round(rect.height || window.innerHeight));
    const dpr = getDpr();

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    backdropMat.uniforms.uAspect.value = camera.aspect;
    particles.setPixelRatio(dpr);
    choreographer.setViewportSize(width);
  };

  updateSize();

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', updateSize, { passive: true });

  // Pointer parallax attached to window because container has pointer-events: none
  const onPointerMove = (event) => {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const nx = (event.clientX / w) * 2 - 1;
    const ny = -((event.clientY / h) * 2 - 1);
    choreographer.setPointer(nx, ny);
  };
  const onPointerLeave = () => {
    choreographer.setPointer(0, 0);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });

  // Animation loop with visibility pause & frame-time clamping
  let rafId = 0;
  let disposed = false;
  let lastTime = performance.now();
  let elapsed = 0;

  const tick = (now) => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(tick);

    if (document.hidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    if (themeCtrl.step(1 - Math.exp(-5.0 * dt))) {
      syncAllColors();
    }

    const frameState = choreographer.update(
      dt,
      elapsed,
      camera,
      sculpture.root
    );

    backdropMat.uniforms.uTime.value = elapsed * frameState.motionState.speedMult;
    backdropMat.uniforms.uLightMix.value = frameState.lightMix;
    backdropMat.uniforms.uFocalUv.value.copy(frameState.focalUv);
    backdropMat.uniforms.uPointer.value.copy(frameState.pointer);

    sculpture.update(elapsed, frameState.motionState);
    particles.update(
      elapsed,
      frameState.pointer,
      frameState.scrollProgress,
      frameState.lightMix,
      frameState.motionState.speedMult
    );

    renderer.render(scene, camera);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    updateTheme(nextColors) {
      if (disposed) return;
      themeCtrl.setTarget(nextColors);
    },
    setSection(index) {
      if (disposed) return;
      choreographer.setSection(index);
    },
    setScrollProgress(progress) {
      if (disposed) return;
      choreographer.setScrollProgress(progress);
    },
    setMotionMode(mode) {
      if (disposed) return;
      choreographer.setMotionMode(mode);
    },
    destroy() {
      if (disposed) return;
      disposed = true;

      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);

      backdropGeo.dispose();
      backdropMat.dispose();
      sculpture.dispose();
      particles.dispose();
      studioEnv.dispose();
      scene.clear();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    },
  };
}
