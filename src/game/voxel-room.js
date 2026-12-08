import * as THREE from 'three';
import { blocks } from './blocks.js';
import { roomTheme } from './theme.js';

const CELL = 1;
const ATLAS_COLUMNS = 4;
const ATLAS_ROWS = 4;
const ATLAS_CELL = 32;

const FACE_DATA = [
  { neighbor: [1, 0, 0], normal: [1, 0, 0], corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { neighbor: [-1, 0, 0], normal: [-1, 0, 0], corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { neighbor: [0, 1, 0], normal: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { neighbor: [0, -1, 0], normal: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { neighbor: [0, 0, 1], normal: [0, 0, 1], corners: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
  { neighbor: [0, 0, -1], normal: [0, 0, -1], corners: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] },
];

function createAtlas(palette) {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLUMNS * ATLAS_CELL;
  canvas.height = ATLAS_ROWS * ATLAS_CELL;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the procedural block atlas.');

  const colors = [
    palette.wall,
    palette.floor,
    palette.ceiling,
    palette.glass,
    palette.trim,
    palette.portal,
    palette.wood,
    palette.accent,
    palette.feature,
  ];
  colors.forEach((color, index) => {
    const column = index % ATLAS_COLUMNS;
    const row = Math.floor(index / ATLAS_COLUMNS);
    const x = column * ATLAS_CELL;
    const y = row * ATLAS_CELL;
    context.fillStyle = color;
    context.fillRect(x, y, ATLAS_CELL, ATLAS_CELL);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestMipmapNearestFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  return texture;
}

function cellKey(x, y, z) {
  return `${x},${y},${z}`;
}

function addCell(grid, x, y, z, blockId) {
  grid.set(cellKey(x, y, z), { x, y, z, blockId });
}

function makeRoomGrid(level, { width, depth, height }) {
  const grid = new Map();

  for (let x = 0; x < width; x += 1) {
    for (let z = 0; z < depth; z += 1) {
      addCell(grid, x, -1, z, 'floor');
    }
  }

  const windowCenter = Math.floor(width / 2);
  const windowFromX = windowCenter - 2;
  const windowToX = windowCenter + 1;
  const windowFromY = Math.max(2, Math.floor(height * 0.38));
  const windowToY = Math.min(height - 2, windowFromY + 3);
  const portalFromX = windowCenter - 1;
  const portalToX = windowCenter;
  const portalHeight = Math.min(4, height - 1);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const backWindow = x >= windowFromX && x <= windowToX && y >= windowFromY && y <= windowToY;
      const frontPortal = x >= portalFromX && x <= portalToX && y < portalHeight;
      if (backWindow) {
        addCell(grid, x, y, 0, 'glass');
        if (x === windowFromX || x === windowToX || y === windowFromY || y === windowToY) {
          addCell(grid, x, y, 1, 'trim');
        }
      } else {
        addCell(grid, x, y, 0, 'feature');
      }

      addCell(grid, x, y, depth - 1, frontPortal ? 'portal' : 'wall');
    }
    for (let z = 1; z < depth - 1; z += 1) {
      addCell(grid, 0, y, z, 'wall');
      addCell(grid, width - 1, y, z, 'wall');
    }
  }

  for (let x = 0; x < width; x += 1) {
    for (let z = 0; z < depth; z += 1) addCell(grid, x, height, z, 'ceiling');
  }

  // Low voxel furniture stays against the side walls and outside the pendulum swing.
  const furnitureX = level.room.furnitureSide === 'left' ? 1 : width - 3;
  for (let x = furnitureX; x < furnitureX + 2; x += 1) {
    for (let z = 2; z < 5; z += 1) addCell(grid, x, 0, z, 'wood');
    for (let z = 2; z < 5; z += 1) addCell(grid, x, 1, z, 'accent');
  }

  return { grid, width, depth };
}

function createRoomGeometry(grid, width, depth, transparent) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  grid.forEach(({ x, y, z, blockId }) => {
    const block = blocks.get(blockId);
    if (block.transparent !== transparent) return;
    FACE_DATA.forEach(({ neighbor, normal, corners }) => {
      const adjacent = grid.get(cellKey(x + neighbor[0], y + neighbor[1], z + neighbor[2]));
      const adjacentBlock = adjacent && blocks.get(adjacent.blockId);
      if (adjacentBlock && (adjacentBlock.solid || (block.transparent && adjacentBlock.transparent))) return;

      const [atlasX, atlasY] = block.atlas;
      const u0 = (atlasX * ATLAS_CELL + 1) / (ATLAS_COLUMNS * ATLAS_CELL);
      const u1 = ((atlasX + 1) * ATLAS_CELL - 1) / (ATLAS_COLUMNS * ATLAS_CELL);
      const v0 = 1 - ((atlasY + 1) * ATLAS_CELL - 1) / (ATLAS_ROWS * ATLAS_CELL);
      const v1 = 1 - (atlasY * ATLAS_CELL + 1) / (ATLAS_ROWS * ATLAS_CELL);
      const base = positions.length / 3;

      corners.forEach(([cx, cy, cz], index) => {
        positions.push(
          (x - width / 2 + cx) * CELL,
          (y + cy) * CELL,
          (z - depth / 2 + cz) * CELL,
        );
        normals.push(...normal);
        uvs.push(index === 0 || index === 3 ? u0 : u1, index < 2 ? v0 : v1);
      });
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
  });

  const vertexCount = positions.length / 3;
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices),
  };
}

function validateRoomLevel(level) {
  const size = level.room.size;
  if (!size || !Number.isInteger(size.w) || !Number.isInteger(size.d) || !Number.isInteger(size.h)
    || size.w < 16 || size.d < 16 || size.h < 10) {
    throw new RangeError(`Level "${level.id}" must define a room size of at least 16×16×10 meters.`);
  }
  return size;
}

export function buildVoxelRoomGeometryData(level) {
  const size = validateRoomLevel(level);
  const dimensions = { width: size.w, depth: size.d, height: size.h };
  const { grid, width, depth } = makeRoomGrid(level, dimensions);
  return {
    opaque: createRoomGeometry(grid, width, depth, false),
    transparent: createRoomGeometry(grid, width, depth, true),
    blockCount: grid.size,
  };
}

function createGeometry(data) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

export function createVoxelRoomFromGeometryData(level, geometryData) {
  const size = validateRoomLevel(level);
  const width = size.w;
  const depth = size.d;
  const atlas = createAtlas(roomTheme);
  const group = new THREE.Group();
  group.position.set(level.room.centerX, level.room.floorY, 0);

  const opaqueMaterial = new THREE.MeshStandardMaterial({
    map: atlas,
    roughness: 0.88,
    metalness: 0.02,
  });
  const roomMesh = new THREE.Mesh(createGeometry(geometryData.opaque), opaqueMaterial);
  roomMesh.castShadow = true;
  roomMesh.receiveShadow = true;
  group.add(roomMesh);

  const glassMaterial = new THREE.MeshStandardMaterial({
    map: atlas,
    roughness: 0.16,
    metalness: 0,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glassMesh = new THREE.Mesh(createGeometry(geometryData.transparent), glassMaterial);
  glassMesh.renderOrder = 1;
  group.add(glassMesh);

  const lamp = new THREE.PointLight(roomTheme.light, 3.2, Math.max(size.w, size.d) * 0.8, 1.5);
  lamp.position.set(0, Math.min(size.h - 1, size.h * 0.72), -depth / 2 + 1.2);
  group.add(lamp);

  group.userData.floorY = level.room.floorY;
  group.userData.ceilingY = level.room.floorY + size.h;
  group.userData.levelId = level.id;
  group.userData.blockCount = geometryData.blockCount;
  group.userData.width = width * CELL;
  group.userData.depth = depth * CELL;
  group.userData.height = size.h * CELL;
  group.userData.size = { w: size.w, d: size.d, h: size.h };
  return group;
}

export function createVoxelRoom(level) {
  return createVoxelRoomFromGeometryData(level, buildVoxelRoomGeometryData(level));
}

let geometryWorker;
let nextRoomRequestId = 1;
const pendingRoomRequests = new Map();

function getGeometryWorker() {
  if (geometryWorker) return geometryWorker;
  geometryWorker = new Worker(new URL('./voxel-room-worker.js', import.meta.url), { type: 'module' });
  geometryWorker.addEventListener('message', ({ data }) => {
    const request = pendingRoomRequests.get(data.requestId);
    if (!request) return;
    pendingRoomRequests.delete(data.requestId);
    if (data.error) request.reject(new Error(data.error));
    else {
      try {
        request.resolve(createVoxelRoomFromGeometryData(request.level, data.geometryData));
      } catch (error) {
        request.reject(error);
      }
    }
  });
  const rejectPending = (event) => {
    const error = event.error ?? new Error(event.message || 'Voxel room worker failed.');
    pendingRoomRequests.forEach(({ reject }) => reject(error));
    pendingRoomRequests.clear();
    geometryWorker?.terminate();
    geometryWorker = null;
  };
  geometryWorker.addEventListener('error', rejectPending);
  geometryWorker.addEventListener('messageerror', rejectPending);
  return geometryWorker;
}

export function createVoxelRoomAsync(level) {
  const requestId = nextRoomRequestId;
  nextRoomRequestId += 1;
  return new Promise((resolve, reject) => {
    pendingRoomRequests.set(requestId, { resolve, reject, level });
    try {
      getGeometryWorker().postMessage({ requestId, level });
    } catch (error) {
      pendingRoomRequests.delete(requestId);
      reject(error);
    }
  });
}

export function disposeVoxelRoom(room) {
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
