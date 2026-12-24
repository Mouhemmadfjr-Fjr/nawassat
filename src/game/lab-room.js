import * as THREE from 'three';

const MINIMUM_ROOM_SIZE = Object.freeze({ width: 16, depth: 16, height: 10 });
const ROOM_COLORS = Object.freeze({
  wall: '#f4f5f1',
  floor: '#deded8',
  ceiling: '#fcfcf9',
  trim: '#718087',
  window: '#b3ccd1',
  panel: '#e8ecea',
  light: '#fff2d6',
});
const PENDULUM_ACCENTS = Object.freeze({
  spring: '#397f87',
  torsion: '#a77b45',
  simple: '#527f98',
  compound: '#607d68',
});
const ROOM_FEATURES = Object.freeze({
  spring: 'extension-scale',
  torsion: 'torsion-dial',
  simple: 'angle-scale',
  compound: 'pivot-rail',
});
function validateLabRoomLevel(level) {
  const size = level?.room?.size;
  if (!level || !level.room || !size
    || !Number.isInteger(size.w) || !Number.isInteger(size.d) || !Number.isInteger(size.h)
    || size.w < MINIMUM_ROOM_SIZE.width
    || size.d < MINIMUM_ROOM_SIZE.depth
    || size.h < MINIMUM_ROOM_SIZE.height) {
    throw new RangeError('A modern lab room must be at least 16×16×10 meters.');
  }
  if (!Object.hasOwn(ROOM_FEATURES, level.pendulumId)) {
    throw new RangeError(`No modern lab feature is registered for "${level.pendulumId}".`);
  }
  return size;
}

function addMesh(parent, name, geometry, material, position, rotation = null) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.copy(position);
  if (rotation) mesh.rotation.copy(rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, name, dimensions, material, position) {
  return addMesh(
    parent,
    name,
    new THREE.BoxGeometry(...dimensions),
    material,
    new THREE.Vector3(...position),
  );
}

function createFeature(level, materials, dimensions) {
  const { width, height, depth } = dimensions;
  const feature = new THREE.Group();
  const featureId = ROOM_FEATURES[level.pendulumId];
  feature.name = `feature-${featureId}`;
  const accent = materials.accent;
  const trim = materials.trim;
  const panelZ = -depth / 2 + 0.19;
  const scaleX = -Math.min(1.65, width * 0.1);
  const centerY = height * 0.59;
  const instrumentPanel = addBox(
    feature,
    'instrument-panel',
    [Math.min(5.4, width * 0.34), 3.8, 0.12],
    materials.panel,
    [0, centerY, panelZ],
  );
  instrumentPanel.castShadow = false;

  if (level.pendulumId === 'spring') {
    addBox(feature, 'extension-scale-rail', [0.07, 2.45, 0.08], trim, [scaleX, centerY, panelZ + 0.1]);
    for (let index = 0; index <= 10; index += 1) {
      const major = index % 2 === 0;
      addBox(
        feature,
        `extension-scale-mark-${index}`,
        [major ? 0.25 : 0.13, 0.025, 0.035],
        accent,
        [scaleX + (major ? 0.11 : 0.07), centerY - 1.12 + index * 0.225, panelZ + 0.15],
      );
    }
  } else if (level.pendulumId === 'torsion') {
    const dial = addMesh(
      feature,
      'torsion-dial-ring',
      new THREE.TorusGeometry(1.05, 0.025, 8, 64),
      accent,
      new THREE.Vector3(0, centerY, panelZ + 0.12),
    );
    dial.castShadow = false;
    for (let index = 0; index <= 12; index += 1) {
      const angle = Math.PI * 2 * index / 12;
      const mark = addBox(
        feature,
        `torsion-dial-mark-${index}`,
        [0.025, index % 3 === 0 ? 0.22 : 0.13, 0.035],
        trim,
        [Math.sin(angle) * 0.9, centerY + Math.cos(angle) * 0.9, panelZ + 0.15],
      );
      mark.rotation.z = -angle;
      mark.castShadow = false;
    }
  } else if (level.pendulumId === 'simple') {
    const arc = addMesh(
      feature,
      'angle-scale-arc',
      new THREE.TorusGeometry(1.08, 0.025, 8, 48, Math.PI),
      accent,
      new THREE.Vector3(0, centerY - 0.2, panelZ + 0.12),
    );
    arc.castShadow = false;
    addBox(feature, 'angle-scale-pivot', [0.11, 0.11, 0.07], trim, [0, centerY - 0.2, panelZ + 0.16]);
    for (let index = 0; index <= 8; index += 1) {
      const angle = Math.PI * index / 8;
      const mark = addBox(
        feature,
        `angle-scale-mark-${index}`,
        [0.022, index % 2 === 0 ? 0.18 : 0.1, 0.03],
        trim,
        [Math.cos(angle) * 1.02, centerY - 0.2 + Math.sin(angle) * 1.02, panelZ + 0.15],
      );
      mark.rotation.z = -angle;
      mark.castShadow = false;
    }
  } else {
    addBox(feature, 'pivot-rail-body', [0.12, 2.5, 0.08], trim, [0, centerY, panelZ + 0.1]);
    for (let index = 0; index <= 6; index += 1) {
      const y = centerY - 1.05 + index * 0.35;
      const marker = addMesh(
        feature,
        `pivot-rail-marker-${index}`,
        new THREE.SphereGeometry(index === 3 ? 0.09 : 0.055, 12, 8),
        index === 3 ? accent : materials.window,
        new THREE.Vector3(0, y, panelZ + 0.18),
      );
      marker.castShadow = false;
    }
  }

  feature.userData.featureId = featureId;
  return feature;
}

function createRoomMaterials() {
  return {
    wall: new THREE.MeshStandardMaterial({ color: ROOM_COLORS.wall, roughness: 0.92, metalness: 0 }),
    floor: new THREE.MeshStandardMaterial({ color: ROOM_COLORS.floor, roughness: 0.84, metalness: 0.02 }),
    ceiling: new THREE.MeshStandardMaterial({ color: ROOM_COLORS.ceiling, roughness: 0.9, metalness: 0 }),
    trim: new THREE.MeshStandardMaterial({ color: ROOM_COLORS.trim, roughness: 0.42, metalness: 0.48 }),
    window: new THREE.MeshStandardMaterial({
      color: ROOM_COLORS.window,
      roughness: 0.28,
      metalness: 0.04,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    panel: new THREE.MeshStandardMaterial({ color: ROOM_COLORS.panel, roughness: 0.78, metalness: 0.02 }),
    accent: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.38,
      metalness: 0.22,
      vertexColors: false,
    }),
    light: new THREE.MeshStandardMaterial({
      color: ROOM_COLORS.light,
      emissive: ROOM_COLORS.light,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      metalness: 0,
    }),
  };
}

function setAccentColor(material, pendulumId) {
  material.color.set(PENDULUM_ACCENTS[pendulumId]);
}

function addDoorFrame(group, materials, width, height, depth) {
  const openingWidth = Math.min(3.2, width * 0.2);
  const openingHeight = Math.min(3.1, height * 0.28);
  const wallThickness = 0.16;
  const z = depth / 2 - wallThickness / 2;
  const segmentWidth = (width - openingWidth) / 2;
  addBox(group, 'front-wall-left', [segmentWidth, height, wallThickness], materials.wall, [-width / 2 + segmentWidth / 2, height / 2, z]);
  addBox(group, 'front-wall-right', [segmentWidth, height, wallThickness], materials.wall, [width / 2 - segmentWidth / 2, height / 2, z]);
  addBox(group, 'front-wall-header', [openingWidth, height - openingHeight, wallThickness], materials.wall, [0, openingHeight + (height - openingHeight) / 2, z]);
  addBox(group, 'door-frame-left', [0.08, openingHeight, 0.1], materials.trim, [-openingWidth / 2, openingHeight / 2, z - 0.02]);
  addBox(group, 'door-frame-right', [0.08, openingHeight, 0.1], materials.trim, [openingWidth / 2, openingHeight / 2, z - 0.02]);
  addBox(group, 'door-frame-header', [openingWidth, 0.08, 0.1], materials.trim, [0, openingHeight, z - 0.02]);
  const doorLight = addBox(group, 'door-accent', [0.08, 0.8, 0.06], materials.accent, [openingWidth / 2 - 0.18, openingHeight / 2, z - 0.06]);
  doorLight.castShadow = false;
}

function addBackWallAndWindow(group, materials, width, height, depth) {
  const wallThickness = 0.16;
  const z = -depth / 2 + wallThickness / 2;
  const windowWidth = Math.min(5.4, width * 0.34);
  const windowHeight = Math.min(3.2, height * 0.28);
  const windowY = height * 0.66;
  const leftWidth = (width - windowWidth) / 2;
  addBox(group, 'back-wall-left', [leftWidth, height, wallThickness], materials.wall, [-width / 2 + leftWidth / 2, height / 2, z]);
  addBox(group, 'back-wall-right', [leftWidth, height, wallThickness], materials.wall, [width / 2 - leftWidth / 2, height / 2, z]);
  addBox(group, 'back-wall-bottom', [windowWidth, windowY - windowHeight / 2, wallThickness], materials.wall, [0, (windowY - windowHeight / 2) / 2, z]);
  addBox(group, 'back-wall-top', [windowWidth, height - windowY - windowHeight / 2, wallThickness], materials.wall, [0, windowY + windowHeight / 2 + (height - windowY - windowHeight / 2) / 2, z]);

  const glass = addBox(
    group,
    'back-window-glass',
    [windowWidth - 0.12, windowHeight - 0.12, 0.045],
    materials.window,
    [0, windowY, z + 0.02],
  );
  glass.castShadow = false;
  addBox(group, 'window-sill', [windowWidth + 0.2, 0.09, 0.2], materials.trim, [0, windowY - windowHeight / 2, z + 0.06]);
}

export function createLabRoom(level) {
  const size = validateLabRoomLevel(level);
  const width = size.w;
  const depth = size.d;
  const height = size.h;
  const materials = createRoomMaterials();
  setAccentColor(materials.accent, level.pendulumId);

  const group = new THREE.Group();
  group.name = `modern-lab-room-${level.pendulumId}`;
  group.position.set(level.room.centerX, level.room.floorY, 0);

  addBox(group, 'lab-floor', [width, 0.12, depth], materials.floor, [0, 0.06, 0]);
  addBox(group, 'lab-ceiling', [width, 0.1, depth], materials.ceiling, [0, height - 0.05, 0]);
  addBox(group, 'side-wall-left', [0.16, height, depth], materials.wall, [-width / 2 + 0.08, height / 2, 0]);
  addBox(group, 'side-wall-right', [0.16, height, depth], materials.wall, [width / 2 - 0.08, height / 2, 0]);
  addDoorFrame(group, materials, width, height, depth);
  addBackWallAndWindow(group, materials, width, height, depth);

  const trimHeight = 0.16;
  addBox(group, 'base-trim-left', [0.2, trimHeight, depth], materials.trim, [-width / 2 + 0.16, 0.2, 0]);
  addBox(group, 'base-trim-right', [0.2, trimHeight, depth], materials.trim, [width / 2 - 0.16, 0.2, 0]);
  addBox(group, 'base-trim-back', [width, trimHeight, 0.18], materials.trim, [0, 0.2, -depth / 2 + 0.16]);

  const ceilingPanel = addBox(group, 'ceiling-light-panel', [3.2, 0.06, 1.2], materials.light, [0, height - 0.12, -0.5]);
  ceilingPanel.castShadow = false;
  const roomLight = new THREE.PointLight(ROOM_COLORS.light, 48, Math.max(width, depth) * 1.35, 2);
  roomLight.position.set(0, height * 0.72, -depth * 0.12);
  group.add(roomLight);

  const feature = createFeature(level, materials, { width, height, depth });
  group.add(feature);

  group.userData.floorY = level.room.floorY;
  group.userData.ceilingY = level.room.floorY + height;
  group.userData.levelId = level.id;
  group.userData.pendulumId = level.pendulumId;
  group.userData.roomStyle = 'modern-lab';
  group.userData.featureId = ROOM_FEATURES[level.pendulumId];
  group.userData.width = width;
  group.userData.depth = depth;
  group.userData.height = height;
  group.userData.size = { w: width, d: depth, h: height };
  return group;
}

export async function createLabRoomAsync(level) {
  return createLabRoom(level);
}

export function disposeLabRoom(room) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  room.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
    objectMaterials.filter(Boolean).forEach((material) => {
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value?.isTexture) textures.add(value);
      });
    });
  });
  geometries.forEach((geometry) => geometry.dispose());
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  room.clear();
}
