import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import { createCompoundPendulum } from './scene/compound.js';
import { createSimplePendulum } from './scene/simple.js';
import { createSpringPendulum } from './scene/spring.js';
import { createTorsionPendulum } from './scene/torsion.js';
import { createContactShadow } from './scene/common.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createUI } from './ui.js';
import { gameLevels } from './game/levels.js';
import { createVoxelRoom, disposeVoxelRoom } from './game/voxel-room.js';
import { mountMobileControls } from './game/game-ui.js';
import { gsap } from 'gsap';
import { showPwaInstallNotice } from './pwa-install.js';
import './style.css';

const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .catch((error) => console.error('تعذر تسجيل Service Worker للتطبيق.', error));
  }, { once: true });
}

showPwaInstallNotice();

const pendulums = {
  spring: createSpringPendulum(-5.7),
  torsion: createTorsionPendulum(-1.9),
  simple: createSimplePendulum(1.9),
  compound: createCompoundPendulum(5.7),
};

const stage = {
  all: { x: 0, y: 0.5 },
  spring: { x: -5.7, y: 0.7 },
  torsion: { x: -1.9, y: 0.6 },
  simple: { x: 1.9, y: 0.5 },
  compound: { x: 5.7, y: 0.45 },
};
const allRoomCenters = { spring: -33, torsion: -11, simple: 11, compound: 33 };
const PENDULUM_MOUNT_TOP = 4.78;

let activeMode = 'spring';
let sceneWrap;
let scene;
let renderer;
let camera;
let orbitControls;
let showFresnel = true;
let rooms = null;
let walkMode = false;
let walkYaw = 0;
let walkPitch = 0;
let walkLookPointerId = null;
let walkLookPoint = { x: 0, y: 0 };
const movementKeys = new Set();
let realismEnabled = true;
let effectComposer = null;
let ssaoPass = null;
let bloomPass = null;
let vignettePass = null;
let dustPoints = null;
let springTrail = null;
let autoFrameRequest = 0;
let autoFrameTimeout = 0;
const cameraWallRaycaster = new THREE.Raycaster();
const springTrailPoints = [];
const SPRING_TRAIL_MAX = 70;

function cameraFov() {
  return window.matchMedia('(max-width: 820px)').matches ? 65 : 60;
}

function getCameraFit(mode) {
  const groups = mode === 'all'
    ? Object.values(pendulums).map(({ group }) => group)
    : [pendulums[mode]?.group].filter(Boolean);
  const bounds = new THREE.Box3();
  groups.forEach((group) => {
    group.updateMatrixWorld(true);
    bounds.expandByObject(group);
  });
  if (bounds.isEmpty()) bounds.setFromCenterAndSize(new THREE.Vector3(), new THREE.Vector3(1, 1, 1));
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const fovY = THREE.MathUtils.degToRad(cameraFov());
  const aspect = sceneWrap?.clientWidth / Math.max(1, sceneWrap?.clientHeight) || 1;
  const fovX = 2 * Math.atan(Math.tan(fovY / 2) * aspect);
  const size = bounds.getSize(new THREE.Vector3());
  const fitHeight = size.y / (2 * Math.tan(fovY / 2));
  const fitWidth = size.x / (2 * Math.tan(fovX / 2));
  const fitDepth = size.z / 2;
  const distance = Math.max(2, Math.max(fitHeight, fitWidth, fitDepth) * 1.15);
  return { bounds, sphere, distance };
}

function levelForCamera(level, mode) {
  if (mode === 'all') return level;
  const { bounds, distance } = getCameraFit(mode);
  const margin = 1.5;
  const requiredFootprint = Math.ceil((distance + margin) * 2);
  const requiredHeight = Math.ceil(bounds.getSize(new THREE.Vector3()).y + 3);
  const size = level.room.size;
  return {
    ...level,
    room: {
      ...level.room,
      size: {
        w: Math.max(size.w, requiredFootprint),
        d: Math.max(size.d, requiredFootprint),
        h: Math.max(size.h, requiredHeight),
      },
    },
  };
}

function tweenCamera(position, target, duration = 0.6) {
  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(orbitControls.target);
  gsap.to(camera.position, {
    x: position.x,
    y: position.y,
    z: position.z,
    duration,
    ease: 'power2.out',
  });
  gsap.to(orbitControls.target, {
    x: target.x,
    y: target.y,
    z: target.z,
    duration,
    ease: 'power2.out',
  });
}

function frontView(mode, enableFresnel = showFresnel) {
  if (!orbitControls) return;
  showFresnel = enableFresnel;
  const { sphere, distance } = getCameraFit(mode);
  const fov = cameraFov();
  camera.fov = fov;
  camera.far = Math.max(120, distance + sphere.radius + 20);
  camera.up.set(0, 1, 0);
  if (mode === 'all') {
    orbitControls.minDistance = Math.max(4, distance * 0.35);
    orbitControls.maxDistance = distance * 2.5;
  } else {
    const room = rooms?.[mode];
    const safeRadius = Math.min(room?.userData.width ?? 20, room?.userData.depth ?? 20) / 2 - 0.8;
    orbitControls.minDistance = Math.max(1.5, Math.min(distance * 0.35, safeRadius - 0.2));
    orbitControls.maxDistance = Math.max(distance + 0.2, safeRadius);
  }
  orbitControls.target.copy(sphere.center);
  const direction = new THREE.Vector3(0.24, 0.12, 1).normalize();
  const position = sphere.center.clone().addScaledVector(direction, distance);
  tweenCamera(position, sphere.center);
  camera.updateProjectionMatrix();
  orbitControls.update();
}

function setCameraPreset(mode, preset) {
  if (!orbitControls || mode === 'all') {
    frontView(mode);
    return;
  }
  const { sphere, distance } = getCameraFit(mode);
  camera.far = Math.max(120, distance + sphere.radius + 20);
  camera.up.set(0, 1, 0);
  const directions = {
    front: new THREE.Vector3(0, 0.12, 1),
    side: new THREE.Vector3(1, 0.12, 0),
    top: new THREE.Vector3(0, 1, 0.001),
  };
  const direction = directions[preset] ?? directions.front;
  if (preset === 'top') camera.up.set(0, 0, -1);
  tweenCamera(sphere.center.clone().addScaledVector(direction.normalize(), distance), sphere.center);
  camera.updateProjectionMatrix();
}

function applyRoomOpening(mode) {
  if (!rooms || !scene) return;
  const levelsToShow = mode === 'all'
    ? gameLevels
    : gameLevels.filter((level) => level.pendulumId === mode);
  const requiredModes = new Set(levelsToShow.map((level) => level.pendulumId));

  Object.entries(rooms).forEach(([key, room]) => {
    if (requiredModes.has(key)) return;
    scene.remove(room);
    disposeVoxelRoom(room);
    delete rooms[key];
  });
  levelsToShow.forEach((level) => {
    const roomLevel = levelForCamera(level, mode);
    let room = rooms[level.pendulumId];
    const sizeChanged = room && ['w', 'd', 'h'].some((key) => (
      room.userData.size[key] !== roomLevel.room.size[key]
    ));
    if (!room || sizeChanged) {
      if (room) {
        scene.remove(room);
        disposeVoxelRoom(room);
      }
      room = createVoxelRoom(roomLevel);
      rooms[level.pendulumId] = room;
      scene.add(room);
    }
    room.visible = true;
  });
}

function applySceneLayout(mode) {
  Object.entries(pendulums).forEach(([key, pendulum]) => {
    const centerX = mode === 'all' ? allRoomCenters[key] : stage[key]?.x ?? 0;
    pendulum.group.position.x = centerX;
    const room = rooms?.[key];
    if (room) {
      room.position.x = centerX;
      pendulum.group.position.y = room.userData.ceilingY - PENDULUM_MOUNT_TOP;
    }
  });
}

const ui = createUI(pendulums, {
  setMode(mode, options = {}) {
    walkMode = false;
    if (orbitControls) orbitControls.enabled = true;
    const pad = sceneWrap?.querySelector('.voxel-mobile-pad');
    if (pad) pad.hidden = true;
    movementKeys.clear();
    activeMode = mode;
    showFresnel = options.showFresnel ?? showFresnel;
    if (renderer) renderer.domElement.style.touchAction = 'none';
    Object.entries(pendulums).forEach(([key, pendulum]) => {
      pendulum.group.visible = mode === 'all' || mode === key;
    });
    applyRoomOpening(mode);
    applySceneLayout(mode);
    frontView(mode, showFresnel);
  },
  frontView(mode, enabled) {
    frontView(mode, enabled);
  },
  setCameraPreset(mode, preset) {
    setCameraPreset(mode, preset);
  },
  setWalkMode(enabled) {
    walkMode = Boolean(enabled) && activeMode !== 'all';
    const pad = sceneWrap?.querySelector('.voxel-mobile-pad');
    if (pad) pad.hidden = !walkMode;
    if (walkMode) {
      const room = rooms?.[activeMode];
      if (!room) return;
      orbitControls.enabled = false;
      const centerX = room.position.x;
      const eyeY = room.userData.floorY + 1.65;
      camera.position.set(centerX, eyeY, room.userData.depth / 2 - 2);
      walkYaw = 0;
      walkPitch = 0;
      orbitControls.target.copy(camera.position).add(new THREE.Vector3(0, 0, -1));
      camera.lookAt(orbitControls.target);
    } else {
      orbitControls.enabled = true;
      frontView(activeMode, ui.state.showFresnel);
    }
  },
  setLabelsVisible(visible) {
    Object.values(pendulums).forEach(({ group }) => {
      group.traverse((object) => {
        if (object.isSprite) object.visible = Boolean(visible);
      });
    });
  },
  reset() {
    frontView(activeMode, ui.state.showFresnel);
  },
  refresh() {
    ui?.refresh();
  },
  zoomIn() {
    if (!camera) return;
    const direction = camera.position.clone().sub(orbitControls.target);
    const distance = Math.max(direction.length() * 0.82, 2);
    camera.position.copy(orbitControls.target).add(direction.normalize().multiplyScalar(distance));
    camera.updateProjectionMatrix();
    orbitControls.update();
  },
  zoomOut() {
    if (!camera) return;
    const direction = camera.position.clone().sub(orbitControls.target);
    const distance = Math.min(direction.length() * 1.22, 50);
    camera.position.copy(orbitControls.target).add(direction.normalize().multiplyScalar(distance));
    camera.updateProjectionMatrix();
    orbitControls.update();
  },
});
sceneWrap = document.querySelector('#scene-wrap');
if (!sceneWrap) throw new Error('The scene container #scene-wrap is missing.');
mountMobileControls(sceneWrap, movementKeys);
scene = new THREE.Scene();
scene.background = new THREE.Color('#d8ddd3');
scene.fog = new THREE.Fog('#d8ddd3', 70, 150);
renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCoarsePointer ? 1 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(sceneWrap.clientWidth, sceneWrap.clientHeight);
camera = new THREE.PerspectiveCamera(
  54,
  sceneWrap.clientWidth / Math.max(1, sceneWrap.clientHeight),
  0.1,
  120,
);
camera.position.set(0, 2, 12);
const environmentGenerator = new THREE.PMREMGenerator(renderer);
const environmentScene = new RoomEnvironment();
const environmentRenderTarget = environmentGenerator.fromScene(environmentScene, 0.04);
scene.environment = environmentRenderTarget.texture;
scene.environmentIntensity = 0.3;
environmentScene.traverse((object) => {
  if (object.geometry) object.geometry.dispose();
  if (object.material) {
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
    else object.material.dispose();
  }
});
environmentGenerator.dispose();
sceneWrap.append(renderer.domElement);

orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.enableZoom = true;
orbitControls.enablePan = true;
orbitControls.enableRotate = true;
orbitControls.minPolarAngle = THREE.MathUtils.degToRad(10);
orbitControls.maxPolarAngle = THREE.MathUtils.degToRad(85);
orbitControls.target.set(0, 0.6, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.setClearColor('#d8ddd3');
scene.add(new THREE.HemisphereLight('#ffffff', '#a89a84', 0.55));
const keyLight = new THREE.DirectionalLight('#fffcf5', 0.75);
keyLight.position.set(7, 12, 10);
keyLight.castShadow = true;
const shadowMapSize = isCoarsePointer ? 1024 : 2048;
keyLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
keyLight.shadow.camera.left = -20;
keyLight.shadow.camera.right = 20;
keyLight.shadow.camera.top = 15;
keyLight.shadow.camera.bottom = -10;
keyLight.shadow.bias = -0.0001;
keyLight.shadow.radius = 4;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight('#f0f4ff', 0.25);
fillLight.position.set(-8, 5, 6);
scene.add(fillLight);
const rimLight = new THREE.DirectionalLight('#fff4e0', 0.4);
rimLight.position.set(0, 8, -8);
scene.add(rimLight);
scene.environmentIntensity = 0.85;
scene.fog = new THREE.Fog('#d8ddd3', 70, 150);
rooms = {};
applyRoomOpening(activeMode);
applySceneLayout(activeMode);
frontView(activeMode, showFresnel);

Object.values(pendulums).forEach(({ group }) => {
  scene.add(group);
  group.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });
});

const composerWidth = sceneWrap.clientWidth;
const composerHeight = sceneWrap.clientHeight;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
ssaoPass = new SSAOPass(scene, camera, composerWidth, composerHeight);
ssaoPass.kernelRadius = 0.6;
ssaoPass.minDistance = 0.004;
ssaoPass.maxDistance = 0.06;
composer.addPass(ssaoPass);
bloomPass = new UnrealBloomPass(
  new THREE.Vector2(composerWidth, composerHeight),
  0.16,
  0.28,
  0.92,
);
composer.addPass(bloomPass);
vignettePass = new ShaderPass(VignetteShader);
vignettePass.uniforms.offset.value = 0.88;
vignettePass.uniforms.darkness.value = 0.26;
composer.addPass(vignettePass);
composer.addPass(new OutputPass());
effectComposer = composer;

// No floating particles: the bright gallery reads cleaner without them.
dustPoints = null;

const trailGeometry = new THREE.BufferGeometry();
const trailPositions = new Float32Array(SPRING_TRAIL_MAX * 3);
const trailColors = new Float32Array(SPRING_TRAIL_MAX * 3);
trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
trailGeometry.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
trailGeometry.setDrawRange(0, 0);
const trailMaterial = new THREE.LineBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.9,
  depthWrite: false,
});
springTrail = new THREE.Line(trailGeometry, trailMaterial);
scene.add(springTrail);

const bobShadows = {
  simple: createContactShadow({ width: 0.55, depth: 0.55, opacity: 0.3 }),
  compound: createContactShadow({ width: 0.6, depth: 0.6, opacity: 0.3 }),
  torsion: createContactShadow({ width: 0.5, depth: 0.5, opacity: 0.3 }),
};
Object.values(bobShadows).forEach((shadow) => scene.add(shadow));

window.__lab = { pendulums, state: ui.state, scene, camera, renderer, composer: effectComposer, rooms };
ui.setLabelsVisible(ui.state.showLabels);

const dragCanvas = renderer.domElement;
const dragRaycaster = new THREE.Raycaster();
const dragPointer = new THREE.Vector2();
const dragWorldPoint = new THREE.Vector3();
let sceneDrag = null;
dragCanvas.setAttribute('aria-label', 'المشهد ثلاثي الأبعاد؛ اسحب الكتلة أو الساق لتغيير وضع البداية ثم أفلت، أو اسحب بالفأرة لتدوير الكاميرا.');

function pointerNdc(event) {
  const bounds = dragCanvas.getBoundingClientRect();
  dragPointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
  );
  return dragPointer;
}

function sceneHit(event) {
  pointerNdc(event);
  dragRaycaster.setFromCamera(dragPointer, camera);
  if (activeMode === 'spring') {
    const body = pendulums.spring.group.userData.body;
    return dragRaycaster.intersectObject(body, false)[0] ? { part: 'body' } : null;
  }
  if (activeMode === 'simple') {
    const bob = pendulums.simple.group.userData.bob;
    return dragRaycaster.intersectObject(bob, false)[0] ? { part: 'bob' } : null;
  }
  if (activeMode === 'compound') {
    const { rotor } = pendulums.compound.group.userData;
    return dragRaycaster.intersectObject(rotor, true)[0] ? { part: 'rotor' } : null;
  }
  if (activeMode === 'torsion') {
    const { rod, masses } = pendulums.torsion.group.userData;
    const hit = dragRaycaster.intersectObjects([rod, ...masses], true)[0];
    const part = hit?.object?.userData?.torsionPart;
    return part ? { part, object: hit.object } : null;
  }
  return null;
}

function springWorldPerPixel() {
  const body = pendulums.spring.group.userData.body;
  const point = body.getWorldPosition(new THREE.Vector3());
  const distance = camera.position.distanceTo(point);
  return (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance)
    / Math.max(1, dragCanvas.clientHeight);
}

function pointerAngleAt(state, event) {
  pointerNdc(event);
  dragRaycaster.setFromCamera(dragPointer, camera);
  if (!dragRaycaster.ray.intersectPlane(state.plane, dragWorldPoint)) return null;
  return Math.atan2(dragWorldPoint.x - state.pivot.x, state.pivot.y - dragWorldPoint.y);
}

function clampDragAngle(value) {
  return Math.max(-1.05, Math.min(1.05, value));
}

function startSceneDrag(event) {
  if (sceneDrag || activeMode === 'all' || event.button !== 0) return;
  const hit = sceneHit(event);
  if (!hit) {
    if (!walkMode) return;
    walkLookPointerId = event.pointerId;
    walkLookPoint = { x: event.clientX, y: event.clientY };
    dragCanvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
    return;
  }
  const pendulum = pendulums[activeMode];
  const state = {
    pointerId: event.pointerId,
    mode: activeMode,
    part: hit.part,
    startClientX: event.clientX,
    startClientY: event.clientY,
    moved: false,
    wasPlaying: ui.state.play,
  };
  if (activeMode === 'spring') {
    state.startX = pendulum.stats().x;
    state.worldPerPixel = springWorldPerPixel();
  } else if (activeMode === 'simple' || activeMode === 'compound') {
    state.pivot = pendulum.group.userData.pivot.clone().add(pendulum.group.position);
    state.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    state.startAngle = pendulum.stats().theta;
    state.pointerAngle = pointerAngleAt(state, event) ?? state.startAngle;
  } else if (activeMode === 'torsion') {
    state.startAngle = pendulum.stats().theta;
    state.startRadius = pendulum.params.r;
    state.massDirection = Math.sign(hit.object?.position?.x || 0) || 1;
  }
  sceneDrag = state;
  dragCanvas.setPointerCapture?.(event.pointerId);
  ui.setPlayback(false);
  orbitControls.enabled = false;
  dragCanvas.style.cursor = 'grabbing';
  event.preventDefault();
}

function updateSceneDrag(event) {
  if (!sceneDrag || event.pointerId !== sceneDrag.pointerId) return;
  const drag = sceneDrag;
  if (!drag.moved) {
    const travel = Math.hypot(event.clientX - drag.startClientX, event.clientY - drag.startClientY);
    if (travel < 3) return;
    drag.moved = true;
  }
  const pendulum = pendulums[drag.mode];
  if (drag.mode === 'spring') {
    const nextX = THREE.MathUtils.clamp(
      drag.startX - ((event.clientY - drag.startClientY) * drag.worldPerPixel) / pendulum.motionScale,
      -0.15,
      0.15,
    );
    pendulum.setInitialDisplacement(nextX);
  } else if (drag.mode === 'simple' || drag.mode === 'compound') {
    const angle = pointerAngleAt(drag, event);
    if (angle === null) return;
    pendulum.setInitialAngle(clampDragAngle(drag.startAngle + angle - drag.pointerAngle));
  } else if (drag.mode === 'torsion') {
    const deltaX = event.clientX - drag.startClientX;
    if (drag.part === 'rod') {
      pendulum.setInitialAngle(drag.startAngle + deltaX * 0.005);
    } else {
      const maximumRadius = Math.min(0.5, pendulum.params.L / 2);
      pendulum.params.r = Math.max(
        0.02,
        Math.min(maximumRadius, drag.startRadius + drag.massDirection * deltaX * 0.0025),
      );
      pendulum.setInitialAngle(drag.startAngle);
    }
  }
  ui.syncControls();
  event.preventDefault();
}

function finishSceneDrag(event) {
  if (walkLookPointerId === event.pointerId) {
    walkLookPointerId = null;
    if (dragCanvas.hasPointerCapture?.(event.pointerId)) dragCanvas.releasePointerCapture(event.pointerId);
    return;
  }
  if (!sceneDrag || event.pointerId !== sceneDrag.pointerId) return;
  const drag = sceneDrag;
  sceneDrag = null;
  orbitControls.enabled = !walkMode;
  if (dragCanvas.hasPointerCapture?.(event.pointerId)) {
    dragCanvas.releasePointerCapture(event.pointerId);
  }
  if (drag.moved) {
    ui.clearActiveCaseSelection?.();
    ui.syncControls();
    ui.refresh();
  }
  ui.setPlayback(drag.moved || drag.wasPlaying);
  dragCanvas.style.cursor = '';
}

dragCanvas.addEventListener('pointerdown', startSceneDrag);
dragCanvas.addEventListener('pointermove', (event) => {
if (walkMode && walkLookPointerId === event.pointerId) {
  const deltaX = event.clientX - walkLookPoint.x;
  const deltaY = event.clientY - walkLookPoint.y;
  walkLookPoint = { x: event.clientX, y: event.clientY };
  walkYaw -= deltaX * 0.0035;
  walkPitch = THREE.MathUtils.clamp(walkPitch - deltaY * 0.0035, -0.85, 0.85);
  const horizontal = Math.cos(walkPitch);
  const direction = new THREE.Vector3(
    -Math.sin(walkYaw) * horizontal,
    Math.sin(walkPitch),
    -Math.cos(walkYaw) * horizontal,
  );
  orbitControls.target.copy(camera.position).add(direction);
  camera.lookAt(orbitControls.target);
  event.preventDefault();
  return;
}
  if (!sceneDrag) {
    dragCanvas.style.cursor = activeMode !== 'all' && sceneHit(event) ? 'grab' : '';
    return;
  }
  updateSceneDrag(event);
});
dragCanvas.addEventListener('pointerup', finishSceneDrag);
dragCanvas.addEventListener('pointercancel', finishSceneDrag);
// Fallback in case pointer capture is unavailable on some browsers.
window.addEventListener('pointerup', finishSceneDrag);
window.addEventListener('pointercancel', finishSceneDrag);
dragCanvas.addEventListener('dblclick', () => {
  ui.stopWalkMode();
  frontView(activeMode, ui.state.showFresnel);
});

const clock = new THREE.Clock();
let refreshElapsed = 0;
let readoutElapsed = 0;
const modeLabels = {
  spring: 'النواس المرن',
  torsion: 'نواس الفتل',
  simple: 'النواس البسيط',
  compound: 'النواس المركب',
};

function updateSceneReadouts() {
  const container = document.querySelector('#scene-readouts');
  if (!container) return;
  const modes = activeMode === 'all' ? Object.keys(pendulums) : [activeMode];
  const cards = modes.map((mode) => {
    const pendulum = pendulums[mode];
    const stats = pendulum.stats();
    const time = Number(pendulum.time ?? 0);
    const period = Number(stats.T0 ?? stats.period);
    const displacement = mode === 'spring' ? Number(stats.x) : Number(stats.theta);
    const displacementLabel = mode === 'spring' ? 'الإزاحة' : 'الإزاحة الزاوية';
    const displacementUnit = mode === 'spring' ? 'm' : 'rad';
    const values = [
      ['الزمن', time, 's'],
      ['الدور', period, 's'],
      [displacementLabel, displacement, displacementUnit],
    ].filter(([, value]) => Number.isFinite(value));
    const card = document.createElement('section');
    card.className = 'scene-readout-card';
    const heading = document.createElement('strong');
    heading.textContent = modeLabels[mode];
    card.append(heading);
    values.forEach(([label, value, unit]) => {
      const row = document.createElement('span');
      const name = document.createElement('span');
      const reading = document.createElement('bdi');
      name.textContent = label;
      reading.dir = 'ltr';
      reading.textContent = `${Number(value).toLocaleString('ar', { maximumFractionDigits: 2 })} ${unit}`;
      row.append(name, reading);
      card.append(row);
    });
    return card;
  });
  container.replaceChildren(...cards);
}

function moveFirstPerson(delta) {
  if (!camera || !orbitControls || !walkMode || activeMode === 'all' || movementKeys.size === 0) return;
  const roomCenter = stage[activeMode]?.x ?? 0;
  const forward = orbitControls.target.clone().sub(camera.position);
  forward.y = 0;
  if (forward.lengthSq() < 0.001) forward.set(0, 0, 1);
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const movement = new THREE.Vector3();
  if (movementKeys.has('w')) movement.add(forward);
  if (movementKeys.has('s')) movement.sub(forward);
  if (movementKeys.has('d')) movement.add(right);
  if (movementKeys.has('a')) movement.sub(right);
  if (movement.lengthSq() === 0) return;
  movement.normalize().multiplyScalar(1.9 * delta);

  const nextCamera = camera.position.clone().add(movement);
  const nextTarget = orbitControls.target.clone().add(movement);
  const localNextX = nextCamera.x - roomCenter;
  const localNextZ = nextCamera.z;
  const room = rooms?.[activeMode];
  const halfWidth = (room?.userData.width ?? 8) / 2;
  const halfDepth = (room?.userData.depth ?? 8) / 2;
  if (Math.abs(localNextX) <= halfWidth - 0.7 && Math.abs(localNextZ) <= halfDepth - 0.7) {
    camera.position.copy(nextCamera);
    orbitControls.target.copy(nextTarget);
  }
}

function updateBobShadows() {
  const specs = {
    simple: { object: pendulums.simple.group.userData.bob, room: 'simple' },
    compound: { object: pendulums.compound.group.userData.centre, room: 'compound' },
    torsion: { object: pendulums.torsion.group.userData.masses[0], room: 'torsion' },
  };
  Object.entries(specs).forEach(([key, { object, room }]) => {
    const shadow = bobShadows[key];
    if (!shadow) return;
    const roomData = rooms?.[room];
    const floorY = roomData?.userData.floorY ?? -2.18;
    const world = object.getWorldPosition(new THREE.Vector3());
    shadow.position.set(world.x, floorY + 0.012, world.z);
    const height = Math.max(0, world.y - floorY);
    const scale = THREE.MathUtils.clamp(0.45 + height * 0.15, 0.45, 1.4);
    shadow.scale.setScalar(scale);
    shadow.material.opacity = THREE.MathUtils.clamp(0.32 - height * 0.04, 0.12, 0.32);
    shadow.visible = activeMode === 'all' || activeMode === key;
  });
}
function constrainCameraToRoom(delta) {
  if (activeMode === 'all') return;
  const room = rooms?.[activeMode];
  if (!room) return;
  const roomCenterX = room.position.x;
  const margin = 0.65;
  const bounds = {
    minX: roomCenterX - room.userData.width / 2 + margin,
    maxX: roomCenterX + room.userData.width / 2 - margin,
    minY: room.userData.floorY + (walkMode ? 1.65 : margin),
    maxY: room.userData.ceilingY - 0.55,
    minZ: -room.userData.depth / 2 + margin,
    maxZ: room.userData.depth / 2 - margin,
  };

  if (walkMode) {
    const constrainedPosition = camera.position.clone();
    constrainedPosition.x = THREE.MathUtils.clamp(constrainedPosition.x, bounds.minX, bounds.maxX);
    constrainedPosition.y = THREE.MathUtils.clamp(constrainedPosition.y, bounds.minY, bounds.maxY);
    constrainedPosition.z = THREE.MathUtils.clamp(constrainedPosition.z, bounds.minZ, bounds.maxZ);
    const correction = constrainedPosition.sub(camera.position);
    if (correction.lengthSq() === 0) return;
    camera.position.add(correction);
    orbitControls.target.add(correction);
    return;
  }

  const boundedTarget = orbitControls.target.clone();
  boundedTarget.x = THREE.MathUtils.clamp(boundedTarget.x, bounds.minX, bounds.maxX);
  boundedTarget.y = THREE.MathUtils.clamp(boundedTarget.y, bounds.minY, bounds.maxY);
  boundedTarget.z = THREE.MathUtils.clamp(boundedTarget.z, bounds.minZ, bounds.maxZ);
  const panCorrection = boundedTarget.sub(orbitControls.target);
  if (panCorrection.lengthSq() > 0) {
    orbitControls.target.add(panCorrection);
    camera.position.add(panCorrection);
  }

  const offset = camera.position.clone().sub(orbitControls.target);
  const distance = offset.length();
  if (distance < 0.1) return;
  cameraWallRaycaster.set(orbitControls.target, offset.normalize());
  cameraWallRaycaster.far = distance;
  const wallHit = cameraWallRaycaster.intersectObject(room, true)
    .find((hit) => hit.distance > 0.2 && hit.distance < distance - 0.15);
  if (!wallHit) return;
  const safeDistance = Math.max(0.8, wallHit.distance - 0.25);
  const safePosition = orbitControls.target.clone().addScaledVector(cameraWallRaycaster.ray.direction, safeDistance);
  camera.position.lerp(safePosition, 1 - Math.exp(-Math.max(0, delta) * 12));
}

function updateSpringTrail() {
  if (!springTrail || activeMode !== 'spring' || !ui.state.play) return;
  const body = pendulums.spring.group.userData.body;
  const world = body.getWorldPosition(new THREE.Vector3());
  springTrailPoints.unshift({ x: world.x, y: world.y, z: world.z });
  if (springTrailPoints.length > SPRING_TRAIL_MAX) springTrailPoints.pop();
  const positions = springTrail.geometry.attributes.position.array;
  const colors = springTrail.geometry.attributes.color.array;
  const count = springTrailPoints.length;
  for (let index = 0; index < count; index += 1) {
    const point = springTrailPoints[index];
    positions[index * 3] = point.x;
    positions[index * 3 + 1] = point.y;
    positions[index * 3 + 2] = point.z;
    const fade = 1 - index / Math.max(1, count - 1);
    colors[index * 3] = 0.12 + 0.25 * fade;
    colors[index * 3 + 1] = 0.35 + 0.5 * fade;
    colors[index * 3 + 2] = 0.85 + 0.15 * fade;
  }
  springTrail.geometry.setDrawRange(0, count);
  springTrail.geometry.attributes.position.needsUpdate = true;
  springTrail.geometry.attributes.color.needsUpdate = true;
}

let lastAnimationFrameTime = -1000 / 30;

function animate(frameTime = 0) {
  requestAnimationFrame(animate);
  if (isCoarsePointer && frameTime - lastAnimationFrameTime < 1000 / 30) return;
  lastAnimationFrameTime = frameTime;
  const dt = clock.getDelta() * (ui.state.playbackSpeed ?? 1);
  moveFirstPerson(dt);
  const flags = {
    play: ui.state.play,
    showForces: ui.state.showForces,
    showLabels: ui.state.showLabels,
    detail: activeMode !== 'all',
    showFresnel: ui.state.showFresnel,
  };
  Object.values(pendulums).forEach((pendulum) => pendulum.update(dt, flags));
  updateBobShadows();
  updateSpringTrail();
  realismEnabled = Boolean(ui.state.realismEnabled);
  if (dustPoints) dustPoints.visible = realismEnabled;
  if (springTrail) springTrail.visible = realismEnabled && activeMode === 'spring';
  if (ssaoPass) ssaoPass.enabled = realismEnabled;
  if (bloomPass) bloomPass.enabled = realismEnabled;
  if (vignettePass) vignettePass.enabled = realismEnabled;
  refreshElapsed += dt;
  readoutElapsed += dt;
  if (refreshElapsed >= 1 / 30) {
    refreshElapsed = 0;
    ui.refresh();
  }
  if (readoutElapsed >= 0.25) {
    readoutElapsed = 0;
    updateSceneReadouts();
  }
  orbitControls.update();
  constrainCameraToRoom(dt);
  if (realismEnabled && effectComposer) {
    effectComposer.render();
  } else {
    renderer.render(scene, camera);
  }
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'r' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target?.tagName)) {
    ui.stopWalkMode();
    frontView(activeMode, ui.state.showFresnel);
    return;
  }
  if (!['w', 'a', 's', 'd'].includes(key)) return;
  if (activeMode === 'all') return;
  if (event.target instanceof HTMLElement && event.target.isContentEditable) return;
  if (event.target instanceof HTMLInputElement
    || event.target instanceof HTMLTextAreaElement
    || event.target instanceof HTMLSelectElement) return;
  movementKeys.add(key);
  event.preventDefault();
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (!['w', 'a', 's', 'd'].includes(key)) return;
  movementKeys.delete(key);
});
window.addEventListener('blur', () => movementKeys.clear());

function resize() {
  const width = sceneWrap.clientWidth;
  const height = sceneWrap.clientHeight;
  if (width < 1 || height < 1) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  if (effectComposer) effectComposer.setSize(width, height);
  if (!walkMode) {
    applyRoomOpening(activeMode);
    applySceneLayout(activeMode);
    frontView(activeMode, ui.state.showFresnel);
  }
}

window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(sceneWrap);

function scheduleAutoFrame() {
  if (walkMode) return;
  window.clearTimeout(autoFrameTimeout);
  autoFrameTimeout = window.setTimeout(() => {
    autoFrameRequest = window.requestAnimationFrame(() => {
      autoFrameRequest = 0;
      if (activeMode !== 'all') {
        applyRoomOpening(activeMode);
        applySceneLayout(activeMode);
      }
      if (!walkMode) frontView(activeMode, ui.state.showFresnel);
    });
  }, 160);
}

document.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement && event.target.closest('.control')) scheduleAutoFrame();
});
frontView(activeMode);
animate();
