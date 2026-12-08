import { buildVoxelRoomGeometryData } from './voxel-room.js';

self.addEventListener('message', ({ data }) => {
  const { requestId, level } = data;
  try {
    const geometryData = buildVoxelRoomGeometryData(level);
    const transfer = [
      geometryData.opaque.positions.buffer,
      geometryData.opaque.normals.buffer,
      geometryData.opaque.uvs.buffer,
      geometryData.opaque.indices.buffer,
      geometryData.transparent.positions.buffer,
      geometryData.transparent.normals.buffer,
      geometryData.transparent.uvs.buffer,
      geometryData.transparent.indices.buffer,
    ];
    self.postMessage({ requestId, geometryData }, transfer);
  } catch (error) {
    self.postMessage({
      requestId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});
