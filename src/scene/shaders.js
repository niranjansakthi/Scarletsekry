import * as THREE from 'three';

/**
 * Custom GLSL atmospheric backdrop shader.
 * Smoothly blends between deep botanical banana-leaf (#1e4a2e) and warm sunlit
 * ivory (#faf7ef) across sections, layered with flowing silk/leaf wave currents
 * in herb (#5a9b58) and subtle turmeric (#c99a3b) warmth.
 */
export function createBackdropMaterial(colors) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uLightMix: { value: 0 }, // 0 = deep banana-leaf hero/footer, 1 = sunlit ivory
      uFocalUv: { value: new THREE.Vector2(0.68, 0.5) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBananaLeaf: { value: colors.bananaLeaf.clone() },
      uIvory: { value: colors.ivory.clone() },
      uHerb: { value: colors.herb.clone() },
      uTurmeric: { value: colors.turmeric.clone() },
      uAspect: { value: 1.6 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uLightMix;
      uniform vec2 uFocalUv;
      uniform vec2 uPointer;
      uniform vec3 uBananaLeaf;
      uniform vec3 uIvory;
      uniform vec3 uHerb;
      uniform vec3 uTurmeric;
      uniform float uAspect;

      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      void main() {
        vec2 uv = vUv;
        vec2 aspectUv = vec2((uv.x - 0.5) * uAspect, uv.y - 0.5);
        vec2 focal = vec2((uFocalUv.x - 0.5) * uAspect, uFocalUv.y - 0.5);

        // Organic silk-like flowing botanical waves
        float t = uTime * 0.18;
        float waveA = sin(aspectUv.x * 2.3 + aspectUv.y * 1.4 + t + uPointer.x * 0.25);
        float waveB = cos(aspectUv.y * 2.9 - aspectUv.x * 1.6 - t * 0.85 + uPointer.y * 0.2);
        float organic = valueNoise(aspectUv * 1.9 + vec2(t * 0.35, -t * 0.22));
        float flow = clamp(0.5 + 0.26 * waveA + 0.18 * waveB + 0.16 * (organic - 0.5), 0.0, 1.0);

        // Dark mode base (#1e4a2e) with subtle herb glow around sculpture
        float distFocal = length(aspectUv - focal);
        float focalGlow = exp(-distFocal * distFocal * 1.65);

        vec3 deepTone = mix(uBananaLeaf * 0.88, uBananaLeaf * 1.06, flow * 0.65);
        deepTone = mix(deepTone, uHerb, focalGlow * 0.22);
        deepTone += uTurmeric * (focalGlow * 0.045 * (0.6 + 0.4 * sin(t * 1.4 + waveA)));

        // Subtle dark corner vignette for hero text contrast on left
        float leftCalm = smoothstep(0.55, 0.05, uv.x);
        deepTone = mix(deepTone, uBananaLeaf * 0.96, leftCalm * 0.38);

        // Light mode base (#faf7ef) with soft herb & turmeric sunlit mist
        vec3 lightTone = mix(uIvory, mix(uIvory, uHerb, 0.09), flow * 0.7);
        lightTone = mix(lightTone, mix(uIvory, uTurmeric, 0.08), focalGlow * 0.35);

        vec3 col = mix(deepTone, lightTone, clamp(uLightMix, 0.0, 1.0));

        // Ultra-subtle grain to prevent 8-bit gradient banding
        float dither = (hash21(uv * 1024.0 + fract(uTime)) - 0.5) / 255.0;
        col = max(col + dither, vec3(0.0));

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });
}

/**
 * Custom GLSL kinetic botanical / golden-oil ribbon shader with smooth
 * traveling wave displacement and Fresnel rim illumination.
 */
export function createRibbonMaterial(baseColor, rimColor, options = {}) {
  const { phase = 0, opacity = 0.86, waveAmp = 0.085 } = options;
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uEnergy: { value: 1.0 },
      uPhase: { value: phase },
      uWaveAmp: { value: waveAmp },
      uOpacity: { value: opacity },
      uBaseColor: { value: baseColor.clone() },
      uRimColor: { value: rimColor.clone() },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uEnergy;
      uniform float uPhase;
      uniform float uWaveAmp;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        float t = uTime * 1.15 + uPhase;
        float wave = sin(uv.x * 18.84955 + t) * 0.65 + cos(uv.x * 12.56637 - t * 0.8) * 0.35;
        vec3 displaced = position + normal * (wave * uWaveAmp * uEnergy);

        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);

        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      uniform float uOpacity;
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = abs(dot(N, V));
        float fresnel = pow(1.0 - ndotv, 2.2);

        // Traveling luminous pulse along the ribbon
        float pulse = 0.5 + 0.5 * sin(vUv.x * 12.56637 - uTime * 1.6 + uPhase);
        vec3 col = mix(uBaseColor * 0.85, uRimColor * 1.18, clamp(fresnel * 0.85 + pulse * 0.25, 0.0, 1.0));

        // Soft tapered ends for seamless ribbon motion
        float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        float alpha = uOpacity * edgeFade * (0.65 + 0.35 * fresnel);

        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

/**
 * Custom GLSL instanced-like GPU particle field shader for floating golden
 * pollen, oil mist, and botanical highlights.
 */
export function createParticleMaterial(colors) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScrollDrift: { value: 0 },
      uTurmeric: { value: colors.turmeric.clone() },
      uHerb: { value: colors.herb.clone() },
      uIvory: { value: colors.ivory.clone() },
      uLightMix: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aScale;
      attribute float aColorMix;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec2 uPointer;
      uniform float uScrollDrift;

      varying float vAlpha;
      varying float vColorMix;

      void main() {
        vec3 pos = position;
        float t = uTime * (0.28 + aSeed * 0.22);

        // Upward organic drift wrapped in vertical loop
        float span = 10.0;
        pos.y = mod(pos.y + t + uScrollDrift * 1.6 + 5.0, span) - 5.0;
        pos.x += sin(t * 1.4 + aSeed * 6.2831) * 0.32;
        pos.z += cos(t * 1.1 + aSeed * 6.2831) * 0.28;

        // Gentle pointer parallax attraction
        pos.x += uPointer.x * (0.35 + aSeed * 0.35);
        pos.y += uPointer.y * (0.25 + aSeed * 0.25);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        // Soft twinkle
        float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aSeed * 19.0);
        vAlpha = twinkle * smoothstep(14.0, 3.0, dist);
        vColorMix = aColorMix;

        gl_PointSize = clamp((34.0 * aScale * uPixelRatio) / dist, 2.0, 28.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTurmeric;
      uniform vec3 uHerb;
      uniform vec3 uIvory;
      uniform float uLightMix;

      varying float vAlpha;
      varying float vColorMix;

      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float r = length(c);
        if (r > 0.5) discard;

        float soft = smoothstep(0.5, 0.06, r);
        float core = smoothstep(0.24, 0.0, r);

        vec3 warmOrHerb = mix(uTurmeric, uHerb, smoothstep(0.15, 0.72, vColorMix));
        // On light ivory sections, deepen particles slightly so golden/herb bokeh remains visible
        vec3 ivoryOrDeep = mix(uIvory, uTurmeric * 0.9, uLightMix * 0.75);
        vec3 col = mix(warmOrHerb, ivoryOrDeep, smoothstep(0.72, 1.0, vColorMix));
        col += vec3(0.18) * core * (1.0 - uLightMix * 0.6);

        float alpha = soft * vAlpha * mix(0.72, 0.58, uLightMix);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}
