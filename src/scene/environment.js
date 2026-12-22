import * as THREE from 'three';

/**
 * Generates a lightweight procedural studio PMREM environment texture using
 * the Adhiamudham botanical & warm gold palette. Avoids external HDR fetches
 * while giving physical materials rich specular highlights.
 *
 * @param {THREE.WebGLRenderer} renderer
 * @param {{ ivory: THREE.Color, bananaLeaf: THREE.Color, herb: THREE.Color, turmeric: THREE.Color }} colors
 * @returns {{ envMap: THREE.Texture, dispose: () => void }}
 */
export function createStudioEnvironment(renderer, colors) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = colors.bananaLeaf.clone().multiplyScalar(0.55);

  const panelGeo = new THREE.PlaneGeometry(10, 6);
  const disposables = [panelGeo];

  const addPanel = (color, intensity, position, lookAt) => {
    const mat = new THREE.MeshBasicMaterial({
      color: color.clone().multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...position);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
    disposables.push(mat);
  };

  // Overhead warm ivory softbox
  addPanel(colors.ivory, 2.2, [0, 6, 0], [0, 0, 0]);
  // Right-side golden turmeric key rim
  addPanel(colors.turmeric, 2.6, [6, 2.5, 3], [0, 0, 0]);
  // Left-side fresh herb botanical fill
  addPanel(colors.herb, 1.7, [-6, 1.5, 2.5], [0, 0, 0]);
  // Back warm ivory rim
  addPanel(colors.ivory, 1.4, [0, 2, -6], [0, 0, 0]);
  // Subtle deep botanical ground bounce
  addPanel(colors.bananaLeaf, 0.8, [0, -6, 0], [0, 0, 0]);

  const renderTarget = pmrem.fromScene(envScene, 0.04);

  // Clean up temporary geometry/materials immediately; keep renderTarget texture
  for (const item of disposables) {
    item.dispose();
  }
  pmrem.dispose();

  return {
    envMap: renderTarget.texture,
    dispose() {
      renderTarget.dispose();
    },
  };
}
