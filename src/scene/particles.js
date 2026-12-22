import * as THREE from 'three';
import { createParticleMaterial } from './shaders.js';

/**
 * Creates a single-draw-call GPU particle field evoking drifting golden pollen,
 * warm oil mist, and botanical spores.
 *
 * @param {{ turmeric: THREE.Color, herb: THREE.Color, ivory: THREE.Color }} colors
 * @param {number} [count=420]
 */
export function createParticleField(colors, count = 420) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const scales = new Float32Array(count);
  const colorMix = new Float32Array(count);

  // Deterministic pseudo-random distribution for consistent visual framing
  let seedVal = 1337;
  const nextRand = () => {
    seedVal = (seedVal * 16807) % 2147483647;
    return (seedVal - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const angle = nextRand() * Math.PI * 2;
    const radius = 1.4 + Math.pow(nextRand(), 0.7) * 6.8;
    positions[i3] = Math.cos(angle) * radius;
    positions[i3 + 1] = (nextRand() - 0.5) * 10.0;
    positions[i3 + 2] = Math.sin(angle) * radius * 0.65 - 1.5;

    seeds[i] = nextRand();
    scales[i] = 0.45 + nextRand() * 1.15;
    colorMix[i] = nextRand();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));

  const material = createParticleMaterial(colors);
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    syncColors(nextColors) {
      material.uniforms.uTurmeric.value.copy(nextColors.turmeric);
      material.uniforms.uHerb.value.copy(nextColors.herb);
      material.uniforms.uIvory.value.copy(nextColors.ivory);
    },
    setPixelRatio(dpr) {
      material.uniforms.uPixelRatio.value = dpr;
    },
    update(elapsed, pointer, scrollProgress, lightMix, speedMult) {
      material.uniforms.uTime.value = elapsed * speedMult;
      material.uniforms.uPointer.value.set(pointer.x, pointer.y);
      material.uniforms.uScrollDrift.value = scrollProgress;
      material.uniforms.uLightMix.value = lightMix;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
