import * as THREE from 'three';

/**
 * Keyframes mapped to the 6 webpage sections (0..5):
 * 0: Hero (#1e4a2e forest stage -> sculpture right-of-center)
 * 1: Collections (#faf7ef ivory + #1e4a2e cards -> gentle framed wide)
 * 2: Our Story (open 3D focal stage -> rich angled hero showcase)
 * 3: Why Adhiamudham (#ffffff light stage -> crisp architectural view)
 * 4: Testimonials (#faf7ef + #c99a3b accents -> warm serene float)
 * 5: Footer (#1e4a2e deep green -> majestic return)
 */
const SECTION_POSES = [
  {
    camPos: [0.0, 0.25, 6.4],
    lookAt: [0.0, 0.0, 0.0],
    sculpturePos: [1.55, -0.05, 0.0],
    sculptureScale: 1.0,
    sculptureTilt: [0.14, 0.0, -0.1],
    lightMix: 0.0,
    focalUv: [0.68, 0.5],
  },
  {
    camPos: [-0.8, 0.55, 7.1],
    lookAt: [0.2, 0.0, 0.0],
    sculpturePos: [1.85, 0.25, -0.4],
    sculptureScale: 0.88,
    sculptureTilt: [0.24, 0.6, 0.14],
    lightMix: 1.0,
    focalUv: [0.72, 0.55],
  },
  {
    camPos: [0.45, -0.1, 5.4],
    lookAt: [0.15, 0.0, 0.0],
    sculpturePos: [1.45, 0.0, 0.25],
    sculptureScale: 1.05,
    sculptureTilt: [-0.08, 1.35, 0.08],
    lightMix: 0.85,
    focalUv: [0.68, 0.5],
  },
  {
    camPos: [0.0, 1.35, 6.8],
    lookAt: [0.0, 0.0, 0.0],
    sculpturePos: [1.65, -0.15, -0.25],
    sculptureScale: 0.92,
    sculptureTilt: [0.38, 2.1, -0.18],
    lightMix: 1.0,
    focalUv: [0.68, 0.48],
  },
  {
    camPos: [-0.45, 0.15, 6.3],
    lookAt: [0.0, 0.0, 0.0],
    sculpturePos: [1.4, 0.1, -0.15],
    sculptureScale: 0.94,
    sculptureTilt: [0.12, 2.8, 0.16],
    lightMix: 1.0,
    focalUv: [0.66, 0.52],
  },
  {
    camPos: [0.0, -0.35, 6.6],
    lookAt: [0.0, 0.0, 0.0],
    sculpturePos: [0.0, 0.15, -0.35],
    sculptureScale: 1.04,
    sculptureTilt: [0.08, 3.6, 0.0],
    lightMix: 0.0,
    focalUv: [0.5, 0.54],
  },
];

const MOTION_MODES = {
  flow: { speedMult: 1.0, waveEnergy: 1.0, pulseAmt: 0.28 },
  vortex: { speedMult: 2.05, waveEnergy: 1.65, pulseAmt: 0.45 },
  pulse: { speedMult: 0.85, waveEnergy: 1.35, pulseAmt: 1.0 },
};

/**
 * Computes frame-rate-independent damping factor.
 * @param {number} lambda
 * @param {number} dt
 */
function dampFactor(lambda, dt) {
  return 1 - Math.exp(-lambda * dt);
}

/**
 * Manages camera path, scroll/section blending, pointer parallax,
 * responsive framing, and motion modes ('flow' | 'vortex' | 'pulse').
 */
export function createChoreographer({ reducedMotion = false } = {}) {
  let targetProgress = 0;
  let currentProgress = 0;
  let lastScrollTime = -Infinity;
  let modeName = 'flow';
  let isDesktop = true;

  const targetPointer = new THREE.Vector2(0, 0);
  const currentPointer = new THREE.Vector2(0, 0);

  const currentCamPos = new THREE.Vector3(...SECTION_POSES[0].camPos);
  const currentLookAt = new THREE.Vector3(...SECTION_POSES[0].lookAt);
  const currentSculpturePos = new THREE.Vector3(...SECTION_POSES[0].sculpturePos);
  const currentFocalUv = new THREE.Vector2(...SECTION_POSES[0].focalUv);
  let currentScale = SECTION_POSES[0].sculptureScale;
  let currentLightMix = SECTION_POSES[0].lightMix;

  const currentMotion = {
    speedMult: reducedMotion ? 0.2 : MOTION_MODES.flow.speedMult,
    waveEnergy: reducedMotion ? 0.3 : MOTION_MODES.flow.waveEnergy,
    pulseAmt: reducedMotion ? 0.1 : MOTION_MODES.flow.pulseAmt,
    lightMix: 0,
  };

  const tempCam = new THREE.Vector3();
  const tempLook = new THREE.Vector3();
  const tempPos = new THREE.Vector3();
  const tempTilt = new THREE.Vector3();
  const tempScratch = new THREE.Vector3();
  const currentTilt = new THREE.Vector3(...SECTION_POSES[0].sculptureTilt);

  return {
    setViewportSize(width) {
      isDesktop = width >= 900;
    },
    setPointer(nx, ny) {
      targetPointer.set(
        Math.max(-1, Math.min(1, nx)),
        Math.max(-1, Math.min(1, ny))
      );
    },
    setSection(index) {
      // Ignore IntersectionObserver section snaps that arrive right alongside active scrolling
      if (performance.now() - lastScrollTime < 140) {
        return;
      }
      const clamped = Math.max(
        0,
        Math.min(SECTION_POSES.length - 1, Number(index) || 0)
      );
      targetProgress = clamped / (SECTION_POSES.length - 1);
    },
    setScrollProgress(progress) {
      const p = Number(progress);
      if (Number.isFinite(p)) {
        lastScrollTime = performance.now();
        targetProgress = Math.max(0, Math.min(1, p));
      }
    },
    setMotionMode(mode) {
      if (typeof mode === 'string' && MOTION_MODES[mode]) {
        modeName = mode;
      }
    },
    update(dt, elapsed, camera, sculptureRoot) {
      const kScroll = dampFactor(5.5, dt);
      const kPointer = dampFactor(6.5, dt);
      const kMotion = dampFactor(4.0, dt);

      currentProgress += (targetProgress - currentProgress) * kScroll;
      currentPointer.lerp(targetPointer, kPointer);

      // Interpolate between adjacent section poses
      const scaled = currentProgress * (SECTION_POSES.length - 1);
      const idxA = Math.floor(scaled);
      const idxB = Math.min(SECTION_POSES.length - 1, idxA + 1);
      const frac = scaled - idxA;
      // Smoothstep easing between sections
      const t = frac * frac * (3 - 2 * frac);

      const poseA = SECTION_POSES[idxA];
      const poseB = SECTION_POSES[idxB];

      tempCam.set(...poseA.camPos).lerp(tempLook.set(...poseB.camPos), t);
      // Responsive distance & horizontal framing: center sculpture on narrow viewports
      const desktopShift = isDesktop ? 1.0 : 0.0;
      const mobileScale = isDesktop ? 1.0 : 0.78;
      const mobileZBoost = isDesktop ? 0.0 : 1.3;

      tempPos
        .set(
          poseA.sculpturePos[0] * desktopShift,
          poseA.sculpturePos[1] + (isDesktop ? 0 : 0.35),
          poseA.sculpturePos[2]
        )
        .lerp(
          tempLook.set(
            poseB.sculpturePos[0] * desktopShift,
            poseB.sculpturePos[1] + (isDesktop ? 0 : 0.35),
            poseB.sculpturePos[2]
          ),
          t
        );

      tempLook.set(...poseA.lookAt).lerp(
        tempScratch.set(...poseB.lookAt),
        t
      );

      tempTilt
        .set(...poseA.sculptureTilt)
        .lerp(tempScratch.set(...poseB.sculptureTilt), t);

      const targetScale =
        THREE.MathUtils.lerp(poseA.sculptureScale, poseB.sculptureScale, t) *
        mobileScale;
      const targetLightMix = THREE.MathUtils.lerp(
        poseA.lightMix,
        poseB.lightMix,
        t
      );
      const targetFocalX = THREE.MathUtils.lerp(
        isDesktop ? poseA.focalUv[0] : 0.5,
        isDesktop ? poseB.focalUv[0] : 0.5,
        t
      );
      const targetFocalY = THREE.MathUtils.lerp(
        poseA.focalUv[1],
        poseB.focalUv[1],
        t
      );

      // Apply smooth damping + gentle breathing camera parallax
      const parallaxAmp = reducedMotion ? 0.08 : 0.42;
      tempCam.x += currentPointer.x * parallaxAmp;
      tempCam.y += currentPointer.y * (parallaxAmp * 0.65);
      tempCam.z += mobileZBoost;

      currentCamPos.lerp(tempCam, kScroll);
      currentLookAt.lerp(tempLook, kScroll);
      currentSculpturePos.lerp(tempPos, kScroll);
      currentTilt.lerp(tempTilt, kScroll);
      currentScale = THREE.MathUtils.lerp(currentScale, targetScale, kScroll);
      currentLightMix = THREE.MathUtils.lerp(
        currentLightMix,
        targetLightMix,
        kScroll
      );
      currentFocalUv.x = THREE.MathUtils.lerp(
        currentFocalUv.x,
        targetFocalX,
        kScroll
      );
      currentFocalUv.y = THREE.MathUtils.lerp(
        currentFocalUv.y,
        targetFocalY,
        kScroll
      );

      // Apply camera & sculpture transform
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      const floatY = reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.08;
      sculptureRoot.position.set(
        currentSculpturePos.x + currentPointer.x * 0.14,
        currentSculpturePos.y + floatY + currentPointer.y * 0.1,
        currentSculpturePos.z
      );
      sculptureRoot.scale.setScalar(currentScale);
      sculptureRoot.rotation.set(
        currentTilt.x - currentPointer.y * 0.16,
        currentTilt.y + currentPointer.x * 0.24,
        currentTilt.z
      );

      // Smooth motion mode transition
      const modeTarget = MOTION_MODES[modeName];
      const rmFactor = reducedMotion ? 0.22 : 1.0;
      currentMotion.speedMult = THREE.MathUtils.lerp(
        currentMotion.speedMult,
        modeTarget.speedMult * rmFactor,
        kMotion
      );
      currentMotion.waveEnergy = THREE.MathUtils.lerp(
        currentMotion.waveEnergy,
        modeTarget.waveEnergy * (reducedMotion ? 0.35 : 1.0),
        kMotion
      );
      currentMotion.pulseAmt = THREE.MathUtils.lerp(
        currentMotion.pulseAmt,
        modeTarget.pulseAmt * rmFactor,
        kMotion
      );
      currentMotion.lightMix = currentLightMix;

      return {
        pointer: currentPointer,
        scrollProgress: currentProgress,
        lightMix: currentLightMix,
        focalUv: currentFocalUv,
        motionState: currentMotion,
      };
    },
  };
}
