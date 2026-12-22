import * as THREE from 'three';
import { createRibbonMaterial } from './shaders.js';

/**
 * Builds a smooth botanical seed / oil-drop profile for LatheGeometry.
 * @param {number} height
 * @param {number} maxRadius
 * @param {number} segments
 * @returns {THREE.LatheGeometry}
 */
function createDropLatheGeometry(height, maxRadius, segments = 48) {
  const points = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = bottom, 1 = tip
    const y = (t - 0.44) * height;
    // Asymmetric organic teardrop curve: fuller base, graceful tapered apex
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const taper = 1.0 - 0.25 * Math.pow(t, 2.0);
    const r = Math.max(0.0005, maxRadius * envelope * taper);
    points.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(points, segments);
}

/**
 * Builds a 3D helical parametric tube curve wrapping around the central core.
 * @param {number} radius
 * @param {number} turns
 * @param {number} heightSpan
 * @param {number} phaseOffset
 * @returns {THREE.TubeGeometry}
 */
function createHelixRibbonGeometry(radius, turns, heightSpan, phaseOffset) {
  const pts = [];
  const count = 90;
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const angle = u * Math.PI * 2 * turns + phaseOffset;
    const radialEnvelope = Math.sin(u * Math.PI);
    const r = radius * (0.68 + 0.38 * radialEnvelope);
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const y = (u - 0.5) * heightSpan + Math.sin(angle * 2.0) * 0.16;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 110, 0.026, 8, false);
}

/**
 * Creates the multi-layered kinetic 3D botanical & cold-pressed oil sculpture.
 * @param {{ ivory: THREE.Color, bananaLeaf: THREE.Color, herb: THREE.Color, turmeric: THREE.Color }} colors
 */
export function createBotanicalSculpture(colors) {
  const root = new THREE.Group();
  const disposables = [];

  // 1. Central Sculpted Botanical Vessel & Radiant Golden Kernel
  const coreGroup = new THREE.Group();
  root.add(coreGroup);

  const vesselGeo = createDropLatheGeometry(1.95, 0.84, 64);
  const vesselMat = new THREE.MeshPhysicalMaterial({
    color: colors.bananaLeaf.clone(),
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    sheen: 0.75,
    sheenRoughness: 0.3,
    sheenColor: colors.turmeric.clone(),
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const vesselMesh = new THREE.Mesh(vesselGeo, vesselMat);
  coreGroup.add(vesselMesh);

  const kernelGeo = new THREE.IcosahedronGeometry(0.42, 2);
  const kernelMat = new THREE.MeshPhysicalMaterial({
    color: colors.turmeric.clone(),
    emissive: colors.turmeric.clone(),
    emissiveIntensity: 0.28,
    metalness: 0.78,
    roughness: 0.18,
    clearcoat: 0.9,
  });
  const kernelMesh = new THREE.Mesh(kernelGeo, kernelMat);
  coreGroup.add(kernelMesh);

  const innerCageBase = new THREE.IcosahedronGeometry(0.62, 1);
  const innerCageGeo = new THREE.EdgesGeometry(innerCageBase);
  innerCageBase.dispose();
  const innerCageMat = new THREE.LineBasicMaterial({
    color: colors.herb.clone(),
    transparent: true,
    opacity: 0.55,
  });
  const innerCage = new THREE.LineSegments(innerCageGeo, innerCageMat);
  coreGroup.add(innerCage);

  disposables.push(vesselGeo, vesselMat, kernelGeo, kernelMat, innerCageGeo, innerCageMat);

  // 2. Concentric Kinetic Press Rings + Cardinal Golden Nodes
  const ringsGroup = new THREE.Group();
  root.add(ringsGroup);

  const ringSpecs = [
    {
      radius: 2.02,
      tube: 0.024,
      color: colors.turmeric,
      metalness: 0.86,
      roughness: 0.2,
      clearcoat: 0.65,
      tilt: [0.68, 0.25, -0.35],
      speed: [0.16, 0.32, 0.08],
      withNodes: true,
    },
    {
      radius: 1.62,
      tube: 0.032,
      color: colors.herb,
      metalness: 0.32,
      roughness: 0.24,
      clearcoat: 0.85,
      tilt: [-0.82, 0.45, 0.52],
      speed: [-0.22, -0.18, 0.14],
      withNodes: false,
    },
    {
      radius: 1.24,
      tube: 0.018,
      color: colors.ivory,
      metalness: 0.14,
      roughness: 0.18,
      clearcoat: 1.0,
      tilt: [0.32, -0.78, 0.92],
      speed: [0.28, -0.26, -0.12],
      withNodes: false,
    },
  ];

  const nodeGeo = new THREE.OctahedronGeometry(0.068, 1);
  disposables.push(nodeGeo);

  const ringEntries = ringSpecs.map((spec) => {
    const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 24, 128);
    const mat = new THREE.MeshPhysicalMaterial({
      color: spec.color.clone(),
      metalness: spec.metalness,
      roughness: spec.roughness,
      clearcoat: spec.clearcoat,
      clearcoatRoughness: 0.12,
    });
    const pivot = new THREE.Group();
    pivot.rotation.set(...spec.tilt);
    const mesh = new THREE.Mesh(geo, mat);
    pivot.add(mesh);

    if (spec.withNodes) {
      for (let i = 0; i < 4; i++) {
        const theta = (i / 4) * Math.PI * 2;
        const node = new THREE.Mesh(nodeGeo, kernelMat);
        node.position.set(
          Math.cos(theta) * spec.radius,
          Math.sin(theta) * spec.radius,
          0
        );
        pivot.add(node);
      }
    }

    ringsGroup.add(pivot);
    disposables.push(geo, mat);
    return { pivot, baseTilt: spec.tilt, speed: spec.speed };
  });

  // 3. Flowing Helical Oil & Leaf Ribbons (Custom GLSL Fresnel/Wave Shader)
  const ribbonsGroup = new THREE.Group();
  root.add(ribbonsGroup);

  const ribbonSpecs = [
    {
      radius: 1.44,
      turns: 1.8,
      height: 2.5,
      phase: 0,
      base: colors.turmeric,
      rim: colors.ivory,
      opacity: 0.88,
    },
    {
      radius: 1.76,
      turns: 1.5,
      height: 2.9,
      phase: 2.1,
      base: colors.herb,
      rim: colors.turmeric,
      opacity: 0.78,
    },
    {
      radius: 2.08,
      turns: 1.35,
      height: 2.7,
      phase: 4.2,
      base: colors.turmeric,
      rim: colors.herb,
      opacity: 0.72,
    },
  ];

  const ribbonMaterials = ribbonSpecs.map((spec) => {
    const geo = createHelixRibbonGeometry(
      spec.radius,
      spec.turns,
      spec.height,
      spec.phase
    );
    const mat = createRibbonMaterial(spec.base, spec.rim, {
      phase: spec.phase,
      opacity: spec.opacity,
      waveAmp: 0.075,
    });
    const mesh = new THREE.Mesh(geo, mat);
    ribbonsGroup.add(mesh);
    disposables.push(geo, mat);
    return mat;
  });

  // 4. Botanical Diamond / Lotus Wireframe Lattice
  const latticeGroup = new THREE.Group();
  root.add(latticeGroup);

  const outerOctBase = new THREE.OctahedronGeometry(2.48, 1);
  const outerOctGeo = new THREE.EdgesGeometry(outerOctBase);
  outerOctBase.dispose();
  const outerOctMat = new THREE.LineBasicMaterial({
    color: colors.turmeric.clone(),
    transparent: true,
    opacity: 0.24,
  });
  const outerLattice = new THREE.LineSegments(outerOctGeo, outerOctMat);
  latticeGroup.add(outerLattice);

  const innerOctBase = new THREE.OctahedronGeometry(1.92, 0);
  const innerOctGeo = new THREE.EdgesGeometry(innerOctBase);
  innerOctBase.dispose();
  const innerOctMat = new THREE.LineBasicMaterial({
    color: colors.herb.clone(),
    transparent: true,
    opacity: 0.3,
  });
  const innerLattice = new THREE.LineSegments(innerOctGeo, innerOctMat);
  latticeGroup.add(innerLattice);

  disposables.push(outerOctGeo, outerOctMat, innerOctGeo, innerOctMat);

  // 5. Orbiting Golden Honey & Oil Droplets
  const satellitesGroup = new THREE.Group();
  root.add(satellitesGroup);

  const dropletGeo = createDropLatheGeometry(0.16, 0.056, 20);
  const goldDropletMat = new THREE.MeshPhysicalMaterial({
    color: colors.turmeric.clone(),
    emissive: colors.turmeric.clone(),
    emissiveIntensity: 0.16,
    metalness: 0.65,
    roughness: 0.16,
    clearcoat: 1.0,
  });
  const herbDropletMat = new THREE.MeshPhysicalMaterial({
    color: colors.herb.clone(),
    metalness: 0.22,
    roughness: 0.2,
    clearcoat: 0.95,
  });
  disposables.push(dropletGeo, goldDropletMat, herbDropletMat);

  const satellites = [];
  const dropletCount = 16;
  for (let i = 0; i < dropletCount; i++) {
    const isGold = i % 3 !== 1;
    const mesh = new THREE.Mesh(
      dropletGeo,
      isGold ? goldDropletMat : herbDropletMat
    );
    const orbitRadius = 1.45 + (i % 5) * 0.28;
    const angle = (i / dropletCount) * Math.PI * 2;
    const inclination = ((i % 4) - 1.5) * 0.42;
    const speed = (0.28 + (i % 3) * 0.12) * (i % 2 === 0 ? 1 : -1);
    const scale = 0.72 + (i % 4) * 0.24;
    mesh.scale.setScalar(scale);
    satellitesGroup.add(mesh);
    satellites.push({
      mesh,
      orbitRadius,
      baseAngle: angle,
      inclination,
      speed,
      bobPhase: i * 0.85,
    });
  }

  return {
    root,
    syncColors(nextColors) {
      vesselMat.color.copy(nextColors.bananaLeaf);
      vesselMat.sheenColor.copy(nextColors.turmeric);
      kernelMat.color.copy(nextColors.turmeric);
      kernelMat.emissive.copy(nextColors.turmeric);
      innerCageMat.color.copy(nextColors.herb);

      ringEntries[0].pivot.children[0].material.color.copy(nextColors.turmeric);
      ringEntries[1].pivot.children[0].material.color.copy(nextColors.herb);
      ringEntries[2].pivot.children[0].material.color.copy(nextColors.ivory);

      ribbonMaterials[0].uniforms.uBaseColor.value.copy(nextColors.turmeric);
      ribbonMaterials[0].uniforms.uRimColor.value.copy(nextColors.ivory);
      ribbonMaterials[1].uniforms.uBaseColor.value.copy(nextColors.herb);
      ribbonMaterials[1].uniforms.uRimColor.value.copy(nextColors.turmeric);
      ribbonMaterials[2].uniforms.uBaseColor.value.copy(nextColors.turmeric);
      ribbonMaterials[2].uniforms.uRimColor.value.copy(nextColors.herb);

      outerOctMat.color.copy(nextColors.turmeric);
      innerOctMat.color.copy(nextColors.herb);
      goldDropletMat.color.copy(nextColors.turmeric);
      goldDropletMat.emissive.copy(nextColors.turmeric);
      herbDropletMat.color.copy(nextColors.herb);
    },
    update(elapsed, motionState) {
      const { speedMult, waveEnergy, pulseAmt, lightMix } = motionState;
      const t = elapsed * speedMult;

      // Breathing core & golden kernel
      const pulse = 1.0 + Math.sin(elapsed * 2.2) * (0.03 + pulseAmt * 0.085);
      coreGroup.scale.setScalar(pulse);
      coreGroup.rotation.y = t * 0.24;
      coreGroup.rotation.z = Math.sin(t * 0.5) * 0.08;
      kernelMesh.rotation.y = -t * 0.45;
      kernelMesh.rotation.x = t * 0.3;
      innerCage.rotation.y = t * 0.18;
      innerCage.rotation.x = Math.cos(t * 0.35) * 0.22;

      // Adjust vessel translucency slightly for crisp readability on light ivory bg
      vesselMat.opacity = 0.46 + lightMix * 0.16;
      outerOctMat.opacity = 0.24 + lightMix * 0.1;

      // Concentric halo rings
      for (let i = 0; i < ringEntries.length; i++) {
        const entry = ringEntries[i];
        entry.pivot.rotation.x = entry.baseTilt[0] + Math.sin(t * 0.45 + i) * 0.14 + t * entry.speed[0] * 0.35;
        entry.pivot.rotation.y = entry.baseTilt[1] + t * entry.speed[1];
        entry.pivot.rotation.z = entry.baseTilt[2] + t * entry.speed[2];
        const ringPulse = 1.0 + Math.sin(elapsed * 2.2 - i * 0.7) * pulseAmt * 0.06;
        entry.pivot.scale.setScalar(ringPulse);
      }

      // Helical ribbons shader & slow precession
      ribbonsGroup.rotation.y = t * 0.18;
      ribbonsGroup.rotation.x = Math.sin(t * 0.3) * 0.1;
      for (const mat of ribbonMaterials) {
        mat.uniforms.uTime.value = t;
        mat.uniforms.uEnergy.value = waveEnergy;
      }

      // Wireframe botanical lotus lattice
      latticeGroup.rotation.y = -t * 0.12;
      latticeGroup.rotation.z = Math.sin(t * 0.24) * 0.16;
      const latticeScale = 1.0 + Math.sin(elapsed * 1.8) * pulseAmt * 0.05;
      latticeGroup.scale.setScalar(latticeScale);

      // Orbiting honey & oil droplets
      for (const sat of satellites) {
        const a = sat.baseAngle + t * sat.speed;
        const r = sat.orbitRadius * (1.0 + Math.sin(elapsed * 2.0 + sat.bobPhase) * pulseAmt * 0.06);
        const y = Math.sin(a) * Math.sin(sat.inclination) * r + Math.sin(t * 1.2 + sat.bobPhase) * 0.18;
        sat.mesh.position.set(
          Math.cos(a) * r,
          y,
          Math.sin(a) * Math.cos(sat.inclination) * r
        );
        sat.mesh.rotation.y = -a;
        sat.mesh.rotation.z = Math.sin(t + sat.bobPhase) * 0.25;
      }
    },
    dispose() {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
