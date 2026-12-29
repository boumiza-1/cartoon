import * as THREE from 'three';

// Geometry prototypes are created once, then reused by the procedural builders.
// Geometries returned by this cache are immutable: placement belongs to the mesh.
const prototypes = new Map();
export function sharedGeometry(kind, parameters, factory) {
  const key = JSON.stringify([kind, ...parameters]);
  if (!prototypes.has(key)) prototypes.set(key, factory());
  return prototypes.get(key);
}
export const unitBox = () => sharedGeometry('box', [], () => new THREE.BoxGeometry(1, 1, 1));
export const cylinder = (r1, r2, h, segments) => sharedGeometry('cylinder', [r1, r2, h, segments], () => new THREE.CylinderGeometry(r1, r2, h, segments));
export const sphereGeometry = (w, h) => sharedGeometry('sphere', [w, h], () => new THREE.SphereGeometry(1, w, h));

// Opaque standard materials that differ only in diffuse color can live in the
// same GPU batch. Textures, transparency, emissive/dynamic materials are kept
// independent, as are actor rigs, interactive helpers and invisible subtrees.
function materialSignature(material) {
  if (!material?.isMeshStandardMaterial || material.isMeshPhysicalMaterial ||
      material.transparent || material.opacity !== 1 || material.vertexColors ||
      material.emissive.getHex() !== 0 || material.clippingPlanes?.length ||
      Object.values(material).some(v => v?.isTexture)) return null;
  const json = material.toJSON();
  delete json.uuid; delete json.metadata; delete json.name; delete json.color;
  return JSON.stringify(json);
}
function meshCount(root) {
  let n = 0;
  root.traverse(o => { if (o.isMesh) n++; });
  return n;
}
function collect(root, exterior, mutable) {
  const buckets = new Map(), signatures = new WeakMap();
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  function walk(node) {
    if (node !== root && (!node.visible || exterior.has(node))) return;
    if (node.isMesh && !node.isInstancedMesh && !node.isSkinnedMesh &&
        !node.morphTargetInfluences && !Array.isArray(node.material) &&
        !mutable.has(node.material) && !node.children.length &&
        !node.customDepthMaterial && !node.customDistanceMaterial &&
        node.matrixWorld.determinant() > 0) {
      if (!signatures.has(node.material)) signatures.set(node.material, materialSignature(node.material));
      const signature = signatures.get(node.material);
      if (signature) {
        const key = JSON.stringify([node.geometry.uuid, signature, node.castShadow,
          node.receiveShadow, node.layers.mask, node.renderOrder, node.frustumCulled]);
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ mesh: node, matrix: new THREE.Matrix4().multiplyMatrices(inverse, node.matrixWorld) });
      }
    }
    for (const child of node.children) walk(child);
  }
  walk(root);
  let batches = 0, instances = 0;
  for (const group of buckets.values()) {
    if (group.length < 2) continue;
    const source = group[0].mesh;
    const material = source.material.clone();
    material.color.set(0xffffff);
    const batch = new THREE.InstancedMesh(source.geometry, material, group.length);
    batch.name = 'instances_' + (source.geometry.type || 'geometry') + '_' + batches;
    batch.castShadow = source.castShadow;
    batch.receiveShadow = source.receiveShadow;
    batch.layers.mask = source.layers.mask;
    batch.renderOrder = source.renderOrder;
    batch.frustumCulled = source.frustumCulled;
    batch.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    group.forEach(({ mesh, matrix }, i) => {
      batch.setMatrixAt(i, matrix);
      batch.setColorAt(i, mesh.material.color);
    });
    batch.instanceMatrix.needsUpdate = true;
    batch.instanceColor.needsUpdate = true;
    batch.computeBoundingBox();
    batch.computeBoundingSphere();
    root.add(batch);
    for (const {mesh} of group) mesh.removeFromParent();
    batches++;
    instances += group.length;
  }
  return {batches, instances};
}

// Compile static content into GPU instances. Animated subtrees are compiled in
// their own local space, so a plant's sway moves its own instance batches.
export function compileInstances(root, {animated = [], excluded = [], mutableMaterials = [], enabled = true} = {}) {
  const before = meshCount(root);
  let batches = 0, instances = 0;
  if (enabled) {
    const exterior = new Set([...animated, ...excluded]);
    const mutable = new Set(mutableMaterials);
    const totals = collect(root, exterior, mutable);
    batches += totals.batches; instances += totals.instances;
    for (const group of animated) {
      const totals = collect(group, new Set(excluded), mutable);
      batches += totals.batches; instances += totals.instances;
    }
  }
  const after = meshCount(root);
  return {before, after, batches, instances, reduction: before ? 1 - after / before : 0};
}
