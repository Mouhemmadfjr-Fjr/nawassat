import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import { COSMIC_VISUAL_THEME, createCosmicBackground, applyCosmicLighting } from './cosmic-visual-theme.js';
import { createGlowSprite, createMotionTrail, isObjectEffectivelyVisible, updateGlowSprite, updateMotionTrail, disposeMotionTrail } from './motion-visual-effects.js';
import { createCompoundPendulum } from './scene/compound.js';
import { createSimplePendulum } from './scene/simple.js';
import { createSpringPendulum } from './scene/spring.js';
import { createTorsionPendulum } from './scene/torsion.js';
import { torsionMassDragTarget, torsionMassSliderTarget } from './scene/torsion/mass-drag.js';
import { createContactShadow, createStudioFloor, STUDIO_FLOOR_Y } from './scene/common.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createUI } from './ui.js';
import { getPlaybackSpeedForMode, isAnimationPlaying } from './torsion-motion-controls.js';
import { gameLevels } from './game/levels.js';
import { createLabRoomAsync, disposeLabRoom } from './game/lab-room.js';
import { mountMobileControls } from './game/game-ui.js';
import { cameraActionFromKeyboard, clampCameraDistance } from './scene-camera.js';
import { togglePanMode, getTwoFingerPanDelta } from './camera-pan.js';
import { gsap } from 'gsap';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { showPwaInstallNotice } from './pwa-install.js';
import {
  applyAppearance,
  getAppearanceSceneColors,
  readSessionPreferences,
} from './session-preferences.js';
import './style.css';

const sessionPreferences = readSessionPreferences();
applyAppearance(sessionPreferences.appearance);
const qualityOptions = {
  high: { pixelRatio: 3, mobilePixelRatio: 2, shadowMapSize: 2048 },
  medium: { pixelRatio: 1.5, mobilePixelRatio: 1.25, shadowMapSize: 1024 },
  low: { pixelRatio: 1, shadowMapSize: 512 },
};
const isMobileViewport = () => navigator.maxTouchPoints > 0
  || window.matchMedia('(max-width: 600px)').matches;
const pixelRatioForQuality = (quality) => Math.min(
  2,
  isMobileViewport()
    ? qualityOptions[quality].mobilePixelRatio ?? qualityOptions[quality].pixelRatio
    : qualityOptions[quality].pixelRatio,
);
const hasLowResources = (navigator.hardwareConcurrency || 8) <= 4
  || (navigator.deviceMemory || 8) <= 4
  || Boolean(navigator.connection?.saveData)
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || document.documentElement.classList.contains('lite');
const shouldStartLow = Boolean(navigator.connection?.saveData)
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let qualityLevel = shouldStartLow ? 'low' : hasLowResources ? 'medium' : 'high';
let lightPerformanceMode = qualityLevel === 'low';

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
const modeLabels = {
  spring: 'النواس المرن',
  torsion: 'نواس الفتل',
  simple: 'النواس البسيط',
  compound: 'النواس المركب',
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
let activeVisibleModes = Object.keys(pendulums);
let sceneWrap;
let scene;
let studioFloor;
let cosmicGrid = null;
let renderer;
let camera;
let orbitControls;
let showFresnel = true;
let rooms = null;
let sceneRuntimeNotice = null;
const roomLevels = {};
const roomLoads = new Map();
let walkMode = false;
let panModeEnabled = false;
let temporaryPanFromDoubleClick = false;
let panPointerId = null;
let panMousePoint = null;
let twoFingerTouches = null;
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
const SPRING_TRAIL_MAX = 70;
const springTrailPoints = Array.from({ length: SPRING_TRAIL_MAX }, () => new THREE.Vector3());
let springTrailPointCount = 0;
const cameraConstraintPosition = new THREE.Vector3();
const cameraConstraintTarget = new THREE.Vector3();
const cameraConstraintOffset = new THREE.Vector3();
const cameraConstraintCorrection = new THREE.Vector3();
const cameraConstraintSafePosition = new THREE.Vector3();
const walkForward = new THREE.Vector3();
const walkRight = new THREE.Vector3();
const walkMovement = new THREE.Vector3();
const walkNextCamera = new THREE.Vector3();
const walkNextTarget = new THREE.Vector3();
const worldUp = new THREE.Vector3(0, 1, 0);

function cameraFov() {
  return window.matchMedia('(max-width: 820px)').matches ? 68 : 58;
}

function getCameraFit(mode) {
  const groups = mode === 'all'
    ? activeVisibleModes.map((key) => pendulums[key]?.group).filter(Boolean)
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
    onUpdate: requestSceneRender,
  });
  gsap.to(orbitControls.target, {
    x: target.x,
    y: target.y,
    z: target.z,
    duration,
    ease: 'power2.out',
    onUpdate: requestSceneRender,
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
  const isCompactViewport = window.matchMedia('(max-width: 820px)').matches;
  const direction = isCompactViewport
    ? new THREE.Vector3(0.12, 0.18, 1).normalize()
    : new THREE.Vector3(0.18, 0.15, 1).normalize();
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
  if (!walkMode) {
    gameLevels.forEach((level) => {
      const room = rooms[level.pendulumId];
      if (room) {
        scene.remove(room);
        disposeLabRoom(room);
        delete rooms[level.pendulumId];
      }
    });
    return;
  }
  gameLevels.forEach((level) => {
    const key = level.pendulumId;
    const selected = mode === 'all' ? activeVisibleModes.includes(key) : mode === key;
    const shouldShow = walkMode && selected;
    const room = rooms[key];
    if (!shouldShow) {
      if (room) {
        scene.remove(room);
        disposeLabRoom(room);
        delete rooms[key];
      }
      return;
    }
    if (room) room.visible = true;
    else ensureRoom(level);
  });
}

function roomIsNeeded(key) {
  return walkMode && (activeMode === 'all'
    ? activeVisibleModes.includes(key)
    : activeMode === key);
}

function dismissSceneRuntimeNotice(reason) {
  if (reason && sceneRuntimeNotice?.dataset.reason !== reason) return;
  sceneRuntimeNotice?.remove();
  sceneRuntimeNotice = null;
}

function showSceneRuntimeNotice(title, message, actionLabel, onAction, reason) {
  if (!sceneWrap) return;
  dismissSceneRuntimeNotice();
  const notice = document.createElement('aside');
  notice.className = 'scene-runtime-notice';
  if (reason) notice.dataset.reason = reason;
  notice.setAttribute('role', 'alert');
  const heading = document.createElement('strong');
  heading.textContent = title;
  const description = document.createElement('p');
  description.textContent = message;
  notice.append(heading, description);
  if (actionLabel && onAction) {
    const action = document.createElement('button');
    action.type = 'button';
    action.textContent = actionLabel;
    action.addEventListener('click', () => {
      dismissSceneRuntimeNotice();
      onAction();
    });
    notice.append(action);
  }
  sceneWrap.append(notice);
  sceneRuntimeNotice = notice;
}

function ensureRoom(level) {
  const key = level.pendulumId;
  if (rooms?.[key] || roomLoads.has(key)) return;
  const roomLevel = levelForCamera(level, key);
  roomLevels[key] = roomLevel;
  const loading = createLabRoomAsync(roomLevel)
    .then((room) => {
      if (!roomIsNeeded(key)) {
        disposeLabRoom(room);
        return null;
      }
      rooms[key] = room;
      room.visible = true;
      scene.add(room);
      dismissSceneRuntimeNotice('room');
      applySceneLayout(activeMode);
      if (walkMode && activeMode === key) enterWalkMode(room);
      if (typeof renderer.compileAsync === 'function') {
        const wasVisible = room.visible;
        room.visible = true;
        const compilation = renderer.compileAsync(scene, camera);
        room.visible = wasVisible;
        compilation.catch((error) => console.error(`تعذر تجهيز مظللات غرفة ${key}.`, error));
      }
      requestSceneRender();
      return room;
    })
    .finally(() => roomLoads.delete(key));
  roomLoads.set(key, loading);
  loading.catch((error) => {
    console.error(`تعذر تحميل غرفة ${key}.`, error);
    showSceneRuntimeNotice(
      `تعذر تحميل غرفة ${modeLabels[key] ?? 'النواس'}`,
      'يمكن متابعة حركة النواس وقياساته في العرض المبسط، أو إعادة محاولة تحميل الغرفة.',
      'إعادة المحاولة',
      () => ensureRoom(level),
      'room',
    );
  });
}

function applySceneLayout(mode) {
  let floorCenterX = 0;
  Object.entries(pendulums).forEach(([key, pendulum]) => {
    const centerX = mode === 'all' ? allRoomCenters[key] : stage[key]?.x ?? 0;
    pendulum.group.position.x = centerX;
    const room = walkMode ? rooms?.[key] : null;
    if (room) {
      room.position.x = centerX;
      pendulum.group.position.y = room.userData.ceilingY - PENDULUM_MOUNT_TOP;
    } else {
      pendulum.group.position.y = stage[key]?.y ?? 0;
    }
    if (mode === key) floorCenterX = centerX;
  });
  if (studioFloor) {
    studioFloor.position.x = mode === 'all' ? 0 : floorCenterX;
    studioFloor.position.y = STUDIO_FLOOR_Y - 4;
    studioFloor.position.z = mode === 'all' ? 1.25 : 1.55;
  }
  if (cosmicGrid) cosmicGrid.position.x = mode === 'all' ? 0 : floorCenterX;
}

function enterWalkMode(room) {
  orbitControls.enabled = false;
  const centerX = room.position.x;
  const eyeY = room.userData.floorY + 1.65;
  camera.position.set(centerX, eyeY, room.userData.depth / 2 - 2);
  walkYaw = 0;
  walkPitch = 0;
  orbitControls.target.copy(camera.position).add(new THREE.Vector3(0, 0, -1));
  camera.lookAt(orbitControls.target);
}

const ui = createUI(pendulums, {
  setMode(mode, options = {}) {
    walkMode = false;
    if (studioFloor) studioFloor.visible = true;
    if (orbitControls) orbitControls.enabled = true;
    const pad = sceneWrap?.querySelector('.voxel-mobile-pad');
    if (pad) pad.hidden = true;
    movementKeys.clear();
    activeMode = mode;
    activeVisibleModes = mode === 'all'
      ? options.visibleModes ?? Object.keys(pendulums)
      : [mode];
    showFresnel = options.showFresnel ?? showFresnel;
    if (renderer) renderer.domElement.style.touchAction = 'none';
    Object.entries(pendulums).forEach(([key, pendulum]) => {
      pendulum.group.visible = activeVisibleModes.includes(key);
    });
    applyRoomOpening(mode);
    applySceneLayout(mode);
    frontView(mode, showFresnel);
  },
  frontView(mode, enabled) {
    frontView(mode, enabled);
  },
  setWalkMode(enabled) {
    walkMode = Boolean(enabled) && activeMode !== 'all';
    const pad = sceneWrap?.querySelector('.voxel-mobile-pad');
    if (pad) pad.hidden = !walkMode;
    if (studioFloor) studioFloor.visible = !walkMode;
    if (walkMode) {
      applyRoomOpening(activeMode);
      const room = rooms?.[activeMode];
      if (room) enterWalkMode(room);
      else if (orbitControls) orbitControls.enabled = false;
    } else {
      movementKeys.clear();
      applyRoomOpening(activeMode);
      applySceneLayout(activeMode);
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
    if (!camera || !orbitControls) return;
    const direction = camera.position.clone().sub(orbitControls.target);
    const minimum = orbitControls.minDistance || 2;
    const maximum = orbitControls.maxDistance || 50;
    const distance = clampCameraDistance(direction.length() * 0.82, minimum, maximum);
    camera.position.copy(orbitControls.target).add(direction.normalize().multiplyScalar(distance));
    camera.updateProjectionMatrix();
    orbitControls.update();
  },
  zoomOut() {
    if (!camera || !orbitControls) return;
    const direction = camera.position.clone().sub(orbitControls.target);
    const minimum = orbitControls.minDistance || 2;
    const maximum = orbitControls.maxDistance || 50;
    const distance = clampCameraDistance(direction.length() * 1.22, minimum, maximum);
    camera.position.copy(orbitControls.target).add(direction.normalize().multiplyScalar(distance));
    camera.updateProjectionMatrix();
    orbitControls.update();
  },
}, sessionPreferences);
sceneWrap = document.querySelector('#scene-wrap');
if (!sceneWrap) throw new Error('The scene container #scene-wrap is missing.');
mountMobileControls(sceneWrap, movementKeys);
scene = new THREE.Scene();
const sceneAppearanceColors = getAppearanceSceneColors(sessionPreferences.appearance);
scene.background = new THREE.Color(COSMIC_VISUAL_THEME.background.center);
scene.fog = null;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
} catch (error) {
  const unavailableError = new Error('WebGL 2 renderer initialization failed.', { cause: error });
  unavailableError.name = 'WebGLUnavailableError';
  throw unavailableError;
}
renderer.setPixelRatio(Math.min(
  window.devicePixelRatio || 1,
  pixelRatioForQuality(qualityLevel),
));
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
renderer.domElement.addEventListener('webglcontextlost', () => {
  showSceneRuntimeNotice(
    'انقطع اتصال الرسوميات',
    'يحاول المتصفح استعادة WebGL. إذا لم يعد المشهد، أعد تحميل التطبيق.',
    'إعادة تحميل التطبيق',
    () => window.location.reload(),
    'webgl',
  );
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  dismissSceneRuntimeNotice('webgl');
  requestSceneRender();
});

orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.enableZoom = true;
orbitControls.enablePan = true;
orbitControls.enableRotate = true;
orbitControls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
orbitControls.mouseButtons.RIGHT = THREE.MOUSE.PAN;
orbitControls.mouseButtons.MIDDLE = THREE.MOUSE.DOLLY;
orbitControls.touches.ONE = THREE.TOUCH.ROTATE;
orbitControls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
orbitControls.minPolarAngle = THREE.MathUtils.degToRad(10);
orbitControls.maxPolarAngle = THREE.MathUtils.degToRad(85);
orbitControls.target.set(0, 0.6, 0);
renderer.shadowMap.enabled = qualityLevel !== 'low';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.setClearColor(COSMIC_VISUAL_THEME.background.center);
const cosmicLighting = applyCosmicLighting(scene, qualityLevel);
const keyLight = cosmicLighting.key;
keyLight.castShadow = qualityLevel !== 'low';
const shadowMapSize = qualityOptions[qualityLevel].shadowMapSize;
keyLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
keyLight.shadow.camera.left = -20;
keyLight.shadow.camera.right = 20;
keyLight.shadow.camera.top = 15;
keyLight.shadow.camera.bottom = -10;
keyLight.shadow.bias = -0.00005;
keyLight.shadow.normalBias = 0.015;
keyLight.shadow.radius = 3;
keyLight.shadow.autoUpdate = true;
scene.add(keyLight);
// الإضاءتان الجانبية والعلوية موحّدتان الآن عبر cosmic-visual-theme.js.

scene.environmentIntensity = 0.68;
scene.fog = null;
studioFloor = createStudioFloor({
  color: '#1E5AA8',
  width: 22.68,
  depth: 17.64,
  curvature: 0.5,
});

const earthTexture = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}earth-atmosphere.jpg`);
earthTexture.colorSpace = THREE.SRGBColorSpace;
earthTexture.anisotropy = 8;
studioFloor.material.map = earthTexture;
studioFloor.material.color.set('#FFFFFF');
studioFloor.material.needsUpdate = true;
scene.add(studioFloor);

cosmicGrid = new THREE.GridHelper(4, 8, '#4A4A4A', '#202020');
cosmicGrid.name = 'fixed-cosmic-floor-grid';
cosmicGrid.position.set(0, STUDIO_FLOOR_Y - 1.25, 0);
cosmicGrid.material.transparent = true;
cosmicGrid.material.opacity = 0.18;
cosmicGrid.material.depthWrite = false;
scene.add(cosmicGrid);

window.addEventListener('appearancechange', ({ detail }) => {
  const nextSceneColors = getAppearanceSceneColors(detail?.appearance);
  scene.background.set(COSMIC_VISUAL_THEME.background.center);
  scene.fog = null;
  studioFloor.material.color.set('#FFFFFF');
  studioFloor.position.y = STUDIO_FLOOR_Y - 4;
  renderer.setClearColor(COSMIC_VISUAL_THEME.background.center);
  requestSceneRender();
});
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

function createEffectComposer() {
  if (effectComposer) return;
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
    COSMIC_VISUAL_THEME.glow.strength,
    COSMIC_VISUAL_THEME.glow.radius,
    COSMIC_VISUAL_THEME.glow.threshold,
  );
  composer.addPass(bloomPass);
  vignettePass = new ShaderPass(VignetteShader);
  vignettePass.uniforms.offset.value = 0.88;
  vignettePass.uniforms.darkness.value = 0.26;
  composer.addPass(vignettePass);
  composer.addPass(new OutputPass());
  effectComposer = composer;
}
if (qualityLevel !== 'low') createEffectComposer();

let interactionActive = false;
let interactionEndTimeout = 0;
let pixelRatioAnimation = 0;

function resizeRendererForPixelRatio(pixelRatio) {
  const nextPixelRatio = Math.min(window.devicePixelRatio || 1, pixelRatio, 2);
  if (Math.abs(renderer.getPixelRatio() - nextPixelRatio) < 0.01) return;
  renderer.setPixelRatio(nextPixelRatio);
  const width = sceneWrap.clientWidth;
  const height = sceneWrap.clientHeight;
  if (width > 0 && height > 0) {
    renderer.setSize(width, height);
    effectComposer?.setPixelRatio(nextPixelRatio);
  }
}

function targetPixelRatio(duringInteraction = interactionActive) {
  const baseRatio = Math.min(window.devicePixelRatio || 1, pixelRatioForQuality(qualityLevel));
  return duringInteraction ? Math.max(0.75, baseRatio * 0.75) : baseRatio;
}

function animatePixelRatio(target, duration = 140) {
  window.clearTimeout(pixelRatioAnimation);
  const start = renderer.getPixelRatio();
  if (Math.abs(start - target) < 0.01) {
    pixelRatioAnimation = 0;
    return;
  }
  let step = 0;
  const steps = 3;
  const update = () => {
    step += 1;
    const progress = step / steps;
    const eased = 1 - (1 - progress) ** 3;
    resizeRendererForPixelRatio(start + (target - start) * eased);
    requestSceneRender();
    if (step < steps) pixelRatioAnimation = window.setTimeout(update, duration / steps);
    else pixelRatioAnimation = 0;
  };
  pixelRatioAnimation = window.setTimeout(update, 0);
}

function beginCameraInteraction() {
  interactionActive = true;
  window.clearTimeout(interactionEndTimeout);
  window.clearTimeout(pixelRatioAnimation);
  pixelRatioAnimation = 0;
  resizeRendererForPixelRatio(targetPixelRatio(true));
  requestSceneRender();
}

function endCameraInteraction() {
  window.clearTimeout(interactionEndTimeout);
  interactionEndTimeout = window.setTimeout(() => {
    interactionActive = false;
    animatePixelRatio(targetPixelRatio(false));
  }, 190);
}

function applyQualityLevel(nextQuality) {
  if (!Object.hasOwn(qualityOptions, nextQuality)) {
    throw new Error(`Unknown scene quality: ${nextQuality}`);
  }
  qualityLevel = nextQuality;
  lightPerformanceMode = qualityLevel === 'low';
  renderer.shadowMap.enabled = qualityLevel !== 'low';
  keyLight.castShadow = qualityLevel !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.needsUpdate = true;
  scene.fog = null;
  const nextShadowMapSize = qualityOptions[qualityLevel].shadowMapSize;
  if (keyLight.shadow.mapSize.x !== nextShadowMapSize) {
    keyLight.shadow.map?.dispose();
    keyLight.shadow.map = null;
    keyLight.shadow.mapSize.set(nextShadowMapSize, nextShadowMapSize);
    keyLight.shadow.needsUpdate = true;
  }
  cosmicLighting.blue.visible = qualityLevel !== 'low';
  cosmicLighting.rim.visible = qualityLevel === 'high';
  if (qualityLevel !== 'low') createEffectComposer();
  ssaoPass && (ssaoPass.enabled = qualityLevel === 'high' && realismEnabled);
  bloomPass && (bloomPass.enabled = qualityLevel !== 'low' && realismEnabled);
  vignettePass && (vignettePass.enabled = qualityLevel !== 'low' && realismEnabled);
  animatePixelRatio(targetPixelRatio(), 180);
}

orbitControls.addEventListener('start', beginCameraInteraction);
orbitControls.addEventListener('end', endCameraInteraction);
renderer.domElement.addEventListener('wheel', beginCameraInteraction, { passive: true });
renderer.domElement.addEventListener('wheel', endCameraInteraction, { passive: true });
renderer.domElement.addEventListener('pointerup', endCameraInteraction, { passive: true });
renderer.domElement.addEventListener('pointercancel', endCameraInteraction, { passive: true });

// Cosmic reference field: one shared star field, recreated only by quality changes.
dustPoints = createCosmicBackground({ quality: qualityLevel });
scene.add(dustPoints);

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

const motionTrails = {
  spring: createMotionTrail('#73D6F4'),
  simple: createMotionTrail('#FFC96B'),
  compound: createMotionTrail('#FF8C7D'),
  torsion: createMotionTrail('#74D8C3'),
};
Object.values(motionTrails).forEach((trail) => scene.add(trail));

const glowSprites = {
  spring: [{ object: pendulums.spring.group.userData.body, sprite: createGlowSprite('#73D6F4', 1.25) }],
  simple: [{ object: pendulums.simple.group.userData.bob, sprite: createGlowSprite('#FFC96B', 0.72) }],
  compound: [
    { object: pendulums.compound.group.userData.centre, sprite: createGlowSprite('#FF8C7D', 0.72) },
    { object: pendulums.compound.group.userData.endpointMass, sprite: createGlowSprite('#FF8C7D', 1.1) },
    { object: pendulums.compound.group.userData.secondMass, sprite: createGlowSprite('#FF8C7D', 1.1) },
  ],
  torsion: pendulums.torsion.group.userData.masses.map((object) => ({
    object,
    sprite: createGlowSprite('#74D8C3', 1.1),
  })),
};
Object.values(glowSprites).flat().forEach(({ sprite }) => scene.add(sprite));

const bobShadows = {
  spring: createContactShadow({ width: 0.62, depth: 0.62, opacity: 0.28 }),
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
const dragCanvasTouches = new Map();

function latinNumericInputValue(value) {
  const normalized = String(value ?? '')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٫]/g, '.')
    .replace(/[٬]/g, '')
    .replace(/[^0-9.]/g, '');
  const [integer = '', ...decimalParts] = normalized.split('.');
  return decimalParts.length ? `${integer}.${decimalParts.join('')}` : integer;
}

const torsionMassEditor = document.createElement('aside');
torsionMassEditor.className = 'torsion-mass-editor';
torsionMassEditor.setAttribute('aria-label', 'لوحة تعديل كتلة نواس الفتل');
torsionMassEditor.hidden = true;
torsionMassEditor.innerHTML = `
  <div class="torsion-mass-editor-title"><strong data-editor-name>m1</strong><span data-editor-subtitle>كتلة مختارة</span></div>
  <div data-editor-mass-fields>
    <label><span>الوزن (kg)</span><input data-editor-weight type="text" inputmode="decimal" lang="en-US" dir="ltr" pattern="[0-9]*[.]?[0-9]*" min="0.25" max="5" step="0.25" value="0.25"></label>
    <label class="torsion-mass-radius-control">
      <span>بعد الكتلة عن مركز تعليق الجسم</span>
      <input data-editor-radius type="range" min="-0.5" max="0.5" step="0.005" value="0.25" aria-label="موقع الكتلة: سالب يسار، صفر وسط، موجب يمين">
      <span class="torsion-mass-radius-center" aria-hidden="true"></span>
      <output data-editor-radius-value></output>
    </label>
  </div>
  <div data-editor-rod-fields hidden>
    <label><span>طول الساق L (m)</span><input data-editor-length type="text" inputmode="decimal" lang="en-US" dir="ltr" pattern="[0-9]*[.]?[0-9]*" min="0.5" max="4" step="0.01" value="1"><button type="button" data-editor-reset-length title="إعادة طول الساق إلى 1 m">استعادة</button></label>
    <label><span>كتلة الساق M (kg)</span><input data-editor-rod-mass type="text" inputmode="decimal" lang="en-US" dir="ltr" pattern="[0-9]*[.]?[0-9]*" min="0" max="0.5" step="0.01" value="0"></label>
  </div>
  <button type="button" data-editor-close>تم</button>
`;
dragCanvas.parentElement?.append(torsionMassEditor);

function formatEditorNumber(value) {
  return Number(value).toFixed(3).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
}

function formatTorsionMass(value) {
  if (!Number.isFinite(value)) return '—';
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function clampTorsionMassesToRod(pendulum) {
  const maximumRadius = pendulum.params.L / 2;
  pendulum.params.masses?.forEach((item) => {
    item.r = THREE.MathUtils.clamp(Number(item.r) || 0, 0, maximumRadius);
  });
}

function syncTorsionMassEditor(force = false) {
  if (activeMode !== 'torsion') {
    torsionMassEditor.hidden = true;
    return;
  }
  const pendulum = pendulums.torsion;
  const massId = pendulum.group.userData.selectedTorsionMassId;
  const mass = pendulum.params.masses.find((item) => item.id === massId);
  const rodEditing = Boolean(pendulum.group.userData.selectedTorsionRod);
  const massEditing = Boolean(pendulum.group.userData.selectedTorsionMass && mass);
  const editing = rodEditing || massEditing;
  torsionMassEditor.hidden = !editing;
  if (!editing) return;

  const massFields = torsionMassEditor.querySelector('[data-editor-mass-fields]');
  const rodFields = torsionMassEditor.querySelector('[data-editor-rod-fields]');
  const titleName = torsionMassEditor.querySelector('[data-editor-name]');
  const subtitle = torsionMassEditor.querySelector('[data-editor-subtitle]');
  massFields.hidden = rodEditing;
  rodFields.hidden = !rodEditing;

  const syncFieldValue = (input, value) => {
    if (force || document.activeElement !== input) input.value = value;
  };

  if (rodEditing) {
    titleName.textContent = 'L';
    subtitle.textContent = 'الساق مختارة';
    syncFieldValue(torsionMassEditor.querySelector('[data-editor-length]'), formatEditorNumber(pendulum.params.L));
    syncFieldValue(torsionMassEditor.querySelector('[data-editor-rod-mass]'), formatEditorNumber(pendulum.params.M));
  } else {
    titleName.textContent = mass.id;
    subtitle.textContent = 'كتلة مختارة';
  }

  if (!massEditing) {
    returnPositionTorsionEditor(pendulum);
    return;
  }

  const weightInput = torsionMassEditor.querySelector('[data-editor-weight]');
  weightInput.value = formatTorsionMass(mass.m);
  const radiusInput = torsionMassEditor.querySelector('[data-editor-radius]');
  const maximumRadius = pendulum.params.L / 2;
  mass.r = THREE.MathUtils.clamp(Number(mass.r) || 0, 0, maximumRadius);
  radiusInput.min = String(-maximumRadius);
  radiusInput.max = String(maximumRadius);
  radiusInput.step = '0.005';
  radiusInput.value = String((mass.angle ?? 0) >= Math.PI / 2 ? -mass.r : mass.r);
  const radiusValue = torsionMassEditor.querySelector('[data-editor-radius-value]');
  if (radiusValue) {
    const normalizedRadius = maximumRadius > 0 ? mass.r / pendulum.params.L : 0;
    radiusValue.innerHTML = '';
    radiusValue.dir = 'ltr';
    radiusValue.dataset.katexRendered = '';
    katex.render(`r=${mass.r.toFixed(3)}\\,\\mathrm{m}=\\frac{${normalizedRadius.toFixed(3)}L}{1}`, radiusValue, {
      throwOnError: false,
      displayMode: false,
    });
  }

  returnPositionTorsionEditor(pendulum);
}

function returnPositionTorsionEditor(pendulum) {
  const beam = pendulum.group.userData.beam;
  if (beam) {
    const beamPosition = beam.getWorldPosition(new THREE.Vector3()).project(camera);
    const bounds = dragCanvas.getBoundingClientRect();
    const editorWidth = torsionMassEditor.offsetWidth || 196;
    const editorHeight = torsionMassEditor.offsetHeight || 150;
    const beamLeft = (beamPosition.x * 0.5 + 0.5) * bounds.width;
    const beamTop = (-beamPosition.y * 0.5 + 0.5) * bounds.height;
    const left = THREE.MathUtils.clamp(beamLeft - editorWidth / 2, 8, bounds.width - editorWidth - 8);
    const top = THREE.MathUtils.clamp(beamTop + 20, 8, bounds.height - editorHeight - 8);
    torsionMassEditor.style.left = `${left}px`;
    torsionMassEditor.style.top = `${top}px`;
  }
}

[torsionMassEditor.querySelector('[data-editor-weight]'), torsionMassEditor.querySelector('[data-editor-length]'), torsionMassEditor.querySelector('[data-editor-rod-mass]')].forEach((input) => {
  input?.addEventListener('beforeinput', (event) => {
    if (typeof event.data === 'string') {
      event.preventDefault();
      const normalized = latinNumericInputValue(event.data);
      if (!normalized) return;
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? start;
      input.value = `${input.value.slice(0, start)}${normalized}${input.value.slice(end)}`;
      const cursor = start + normalized.length;
      input.setSelectionRange(cursor, cursor);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  input?.addEventListener('paste', (event) => {
    event.preventDefault();
    const normalized = latinNumericInputValue(event.clipboardData?.getData('text') ?? '');
    if (!normalized) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.value = `${input.value.slice(0, start)}${normalized}${input.value.slice(end)}`;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

function editorNumber(input) {
  const normalized = latinNumericInputValue(input.value);
  if (normalized === '' || normalized === '.') return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

const torsionWeightInput = torsionMassEditor.querySelector('[data-editor-weight]');
const torsionRadiusInput = torsionMassEditor.querySelector('[data-editor-radius]');
torsionWeightInput.addEventListener('input', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const mass = pendulum.params.masses.find((item) => item.id === pendulum.group.userData.selectedTorsionMassId);
  if (!mass) return;
  const weight = editorNumber(torsionWeightInput);
  if (weight === null || weight < 0.25 || weight > 5) return;
  mass.m = weight;
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor();
});
torsionWeightInput.addEventListener('blur', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const mass = pendulum.params.masses.find((item) => item.id === pendulum.group.userData.selectedTorsionMassId);
  const weight = editorNumber(torsionWeightInput);
  if (mass && weight !== null) mass.m = THREE.MathUtils.clamp(weight, 0.25, 5);
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor(true);
});
const torsionLengthInput = torsionMassEditor.querySelector('[data-editor-length]');
const torsionRodMassInput = torsionMassEditor.querySelector('[data-editor-rod-mass]');
torsionLengthInput.addEventListener('input', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const length = editorNumber(torsionLengthInput);
  if (length === null || length < 0.5 || length > 4) return;
  pendulum.params.L = length;
  clampTorsionMassesToRod(pendulum);
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor();
});
torsionLengthInput.addEventListener('blur', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const length = editorNumber(torsionLengthInput);
  if (length !== null) pendulum.params.L = THREE.MathUtils.clamp(length, 0.5, 4);
  clampTorsionMassesToRod(pendulum);
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor(true);
});
torsionMassEditor.querySelector('[data-editor-reset-length]').addEventListener('click', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  pendulum.params.L = 1;
  clampTorsionMassesToRod(pendulum);
  torsionLengthInput.value = '1';
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor(true);
});
torsionRodMassInput.addEventListener('input', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const rodMass = editorNumber(torsionRodMassInput);
  if (rodMass === null || rodMass < 0 || rodMass > 0.5) return;
  pendulum.params.M = rodMass;
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor();
});
torsionRodMassInput.addEventListener('blur', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const rodMass = editorNumber(torsionRodMassInput);
  if (rodMass !== null) pendulum.params.M = THREE.MathUtils.clamp(rodMass, 0, 0.5);
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor(true);
});
torsionRadiusInput.addEventListener('input', () => {
  if (activeMode !== 'torsion') return;
  const pendulum = pendulums.torsion;
  const mass = pendulum.params.masses.find((item) => item.id === pendulum.group.userData.selectedTorsionMassId);
  if (!mass) return;
  const maximumRadius = pendulum.params.L / 2;
  const sliderTarget = torsionMassSliderTarget(Number(torsionRadiusInput.value), maximumRadius);
  mass.r = sliderTarget.r;
  mass.angle = sliderTarget.angle;
  mass.x = sliderTarget.x;
  mass.z = 0;
  pendulum.reset();
  ui.syncControls();
  syncTorsionMassEditor();
});
torsionMassEditor.querySelector('[data-editor-close]').addEventListener('click', () => {
  if (activeMode === 'torsion') {
    pendulums.torsion.group.userData.selectedTorsionMass = false;
    pendulums.torsion.group.userData.selectedTorsionMassId = null;
    pendulums.torsion.group.userData.selectedTorsionRod = false;
  }
  torsionMassEditor.hidden = true;
  ui.setPlayback(false);
  ui.state.play = false;
  ui.syncControls();
});

dragCanvas.setAttribute('aria-label', 'المشهد ثلاثي الأبعاد؛ اسحب الكتلة أو الساق لتغيير وضع البداية ثم أفلت، أو انقر مرتين بالفأرة لتفعيل الإزاحة.');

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
    return body && dragRaycaster.intersectObject(body, true)[0] ? { part: 'body' } : null;
  }
  if (activeMode === 'simple') {
    const bob = pendulums.simple.group.userData.bob;
    return bob && dragRaycaster.intersectObject(bob, true)[0] ? { part: 'bob' } : null;
  }
  if (activeMode === 'compound') {
    const { rotor } = pendulums.compound.group.userData;
    return dragRaycaster.intersectObject(rotor, true)[0] ? { part: 'rotor' } : null;
  }
  if (activeMode === 'torsion') {
    const { rod, masses } = pendulums.torsion.group.userData;
    const hit = dragRaycaster.intersectObjects([rod, ...masses], true)[0];
    const part = hit?.object?.userData?.torsionPart;
    if (part === 'mass') {
      return {
        part,
        object: hit.object,
        massId: hit.object.userData.torsionMassId,
      };
    }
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

function panCameraInScreenSpace(deltaX, deltaY) {
  if (!camera || !orbitControls) return;
  const distance = camera.position.distanceTo(orbitControls.target);
  const height = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance);
  const width = height * (dragCanvas.clientWidth / Math.max(1, dragCanvas.clientHeight));
  const panScaleX = width / Math.max(1, dragCanvas.clientWidth);
  const panScaleY = height / Math.max(1, dragCanvas.clientHeight);
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).normalize();
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
  const panOffset = right.multiplyScalar(-deltaX * panScaleX)
    .add(up.multiplyScalar(deltaY * panScaleY));
  camera.position.add(panOffset);
  orbitControls.target.add(panOffset);
  orbitControls.update();
  beginCameraInteraction();
  requestSceneRender();
}

function applyPanMode(enabled) {
  panModeEnabled = Boolean(enabled);
  orbitControls.enabled = !walkMode;
  orbitControls.enableRotate = !panModeEnabled;
  orbitControls.enablePan = panModeEnabled || true;
  orbitControls.mouseButtons.LEFT = panModeEnabled
    ? THREE.MOUSE.PAN
    : THREE.MOUSE.ROTATE;
  dragCanvas.style.cursor = panModeEnabled ? 'grabbing' : '';
  if (panModeEnabled) orbitControls.update();
}

function startSceneDrag(event) {
  if (sceneDrag || activeMode === 'all' || event.button !== 0) return;
  if (panModeEnabled) {
    dragCanvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
    return;
  }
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
  if (activeMode === 'torsion' && hit.part === 'rod') {
    pendulum.group.userData.selectedTorsionRod = true;
    pendulum.group.userData.selectedTorsionMass = false;
    pendulum.group.userData.selectedTorsionMassId = null;
    ui.syncControls();
    syncTorsionMassEditor();
  }
  if (activeMode === 'torsion' && hit.part === 'mass') {
    pendulum.group.userData.selectedTorsionRod = false;
    pendulum.group.userData.selectedTorsionMassId = hit.massId;
    pendulum.group.userData.selectedTorsionMass = true;
    ui.syncControls();
    syncTorsionMassEditor();
  }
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
    state.massId = hit.massId;
    state.pivot = pendulum.group.userData.rotor.position.clone().add(pendulum.group.position);
    state.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -state.pivot.y);
  }
  sceneDrag = state;
  dragCanvas.setPointerCapture?.(event.pointerId);
  ui.setPlayback(false);
  ui.state.play = false;
  orbitControls.enabled = false;
  dragCanvas.style.cursor = panModeEnabled ? 'grabbing' : 'grabbing';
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
    } else if (drag.part === 'mass' && drag.massId) {
      const mass = pendulum.params.masses?.find((item) => item.id === drag.massId);
      if (!mass) return;

      pointerNdc(event);
      dragRaycaster.setFromCamera(dragPointer, camera);
      if (!dragRaycaster.ray.intersectPlane(drag.plane, dragWorldPoint)) return;

      const pivotWorld = drag.pivot;
      const target = torsionMassDragTarget({
        dx: dragWorldPoint.x - pivotWorld.x,
        dz: dragWorldPoint.z - pivotWorld.z,
        theta: drag.startAngle,
        scale: Math.max(1, pendulum.group.userData.rodScale ?? 4.4),
        maxRadius: pendulum.params.L / 2,
      });
      mass.r = target.r;
      mass.angle = target.angle;
      mass.x = target.x;
      mass.z = 0;
      pendulum.setInitialAngle(drag.startAngle);
    }
  }
  ui.syncControls();
  syncTorsionMassEditor();
  requestSceneRender();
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
  if (drag.mode === 'torsion') {
    pendulums.torsion.group.userData.selectedTorsionMass = true;
  }
  syncTorsionMassEditor();
  if (dragCanvas.hasPointerCapture?.(event.pointerId)) {
    dragCanvas.releasePointerCapture(event.pointerId);
  }
  if (drag.moved) {
    ui.clearActiveCaseSelection?.();
    ui.syncControls();
    ui.refresh();
  }
  if (drag.mode === 'torsion' && (drag.part === 'mass' || drag.part === 'rod')) {
    ui.setPlayback(false);
    ui.state.play = false;
  } else {
    ui.setPlayback(drag.moved || drag.wasPlaying);
  }
  dragCanvas.style.cursor = panModeEnabled ? 'grabbing' : '';
}

dragCanvas.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' && temporaryPanFromDoubleClick && event.button === 0) {
    panPointerId = event.pointerId;
    panMousePoint = { x: event.clientX, y: event.clientY };
    temporaryPanFromDoubleClick = false;
    applyPanMode(true);
    dragCanvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }
  if (event.pointerType === 'touch') {
    const activeTouches = [...dragCanvasTouches.values()].filter((touch) => touch.pointerId !== event.pointerId);
    dragCanvasTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activeTouches.length === 0 && dragCanvasTouches.size === 1) {
      twoFingerTouches = null;
    }
  }
  if (!panModeEnabled) startSceneDrag(event);
});
dragCanvas.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse' && panModeEnabled && event.pointerId === panPointerId && panMousePoint) {
    const deltaX = event.clientX - panMousePoint.x;
    const deltaY = event.clientY - panMousePoint.y;
    panMousePoint = { x: event.clientX, y: event.clientY };
    panCameraInScreenSpace(deltaX, deltaY);
    event.preventDefault();
    return;
  }
  if (event.pointerType === 'touch' && dragCanvasTouches.has(event.pointerId)) {
    dragCanvasTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (dragCanvasTouches.size === 2) {
      const currentTouches = [...dragCanvasTouches.values()].map(({ x, y }) => ({ x, y }));
      if (!twoFingerTouches) {
        twoFingerTouches = currentTouches;
      } else {
        const delta = getTwoFingerPanDelta(twoFingerTouches, currentTouches);
        if (delta) panCameraInScreenSpace(delta.x, delta.y);
        twoFingerTouches = currentTouches;
      }
      event.preventEvent?.();
      event.preventDefault();
      return;
    }
  }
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
    dragCanvas.style.cursor = panModeEnabled
      ? 'grabbing'
      : (activeMode !== 'all' && sceneHit(event) ? 'grab' : '');
    return;
  }
  updateSceneDrag(event);
});
dragCanvas.addEventListener('pointerup', (event) => {
  dragCanvasTouches.delete(event.pointerId);
  if (dragCanvasTouches.size < 2) twoFingerTouches = null;
  if (event.pointerId === panPointerId) {
    panPointerId = null;
    panMousePoint = null;
    temporaryPanFromDoubleClick = false;
    applyPanMode(false);
  }
  finishSceneDrag(event);
});
dragCanvas.addEventListener('pointercancel', (event) => {
  dragCanvasTouches.delete(event.pointerId);
  if (dragCanvasTouches.size < 2) twoFingerTouches = null;
  if (event.pointerId === panPointerId) {
    panPointerId = null;
    panMousePoint = null;
    temporaryPanFromDoubleClick = false;
    applyPanMode(false);
  }
  finishSceneDrag(event);
});
// Fallback in case pointer capture is unavailable on some browsers.
window.addEventListener('pointerup', (event) => {
  dragCanvasTouches.delete(event.pointerId);
  if (dragCanvasTouches.size < 2) twoFingerTouches = null;
  if (event.pointerId === panPointerId) {
    panPointerId = null;
    panMousePoint = null;
    temporaryPanFromDoubleClick = false;
    applyPanMode(false);
  }
});
window.addEventListener('pointercancel', (event) => {
  dragCanvasTouches.delete(event.pointerId);
  if (dragCanvasTouches.size < 2) twoFingerTouches = null;
  if (event.pointerId === panPointerId) {
    panPointerId = null;
    panMousePoint = null;
    temporaryPanFromDoubleClick = false;
    applyPanMode(false);
  }
});
dragCanvas.addEventListener('dblclick', (event) => {
  if (event.button !== 0) return;
  panPointerId = event.pointerId || 1;
  panMousePoint = { x: event.clientX, y: event.clientY };
  temporaryPanFromDoubleClick = false;
  panModeEnabled = true;
  orbitControls.enableRotate = false;
  orbitControls.enablePan = true;
  orbitControls.mouseButtons.LEFT = THREE.MOUSE.PAN;
  dragCanvas.style.cursor = 'grabbing';
  dragCanvas.setPointerCapture?.(panPointerId);
  event.preventDefault();
});

const clock = new THREE.Clock();
let refreshElapsed = 0;
let animationFrameId = 0;
let pageVisible = !document.hidden;
let sceneVisible = typeof IntersectionObserver === 'undefined';
let frameRateStart = 0;
let frameRateCount = 0;
let lowFpsWindows = 0;
let highFpsWindows = 0;
let lastAutomaticQualityChange = 0;
let physicsAccumulator = 0;
const physicsStep = 1 / 120;
const maxPhysicsSteps = 6;
const allPendulums = Object.values(pendulums);
const animationFlags = {
  play: false,
  showForces: true,
  showTorsionCircle: false,
  showLabels: true,
  detail: true,
  showFresnel: true,
  render: true,
};
function updateActivePendulums(step) {
  if (activeMode === 'all') {
    for (let index = 0; index < allPendulums.length; index += 1) {
      if (allPendulums[index].group.visible) allPendulums[index].update(step, animationFlags);
    }
  } else {
    pendulums[activeMode].update(step, animationFlags);
  }
}
function moveFirstPerson(delta) {
  if (!camera || !orbitControls || !walkMode || activeMode === 'all' || movementKeys.size === 0) return;
  const roomCenter = stage[activeMode]?.x ?? 0;
  walkForward.copy(orbitControls.target).sub(camera.position);
  walkForward.y = 0;
  if (walkForward.lengthSq() < 0.001) walkForward.set(0, 0, 1);
  walkForward.normalize();
  walkRight.crossVectors(walkForward, worldUp).normalize();
  walkMovement.set(0, 0, 0);
  if (movementKeys.has('w')) walkMovement.add(walkForward);
  if (movementKeys.has('s')) walkMovement.sub(walkForward);
  if (movementKeys.has('d')) walkMovement.add(walkRight);
  if (movementKeys.has('a')) walkMovement.sub(walkRight);
  if (walkMovement.lengthSq() === 0) return;
  walkMovement.normalize().multiplyScalar(THREE.MathUtils.clamp(1.9 * delta, 0.0, 0.12));

  walkNextCamera.copy(camera.position).add(walkMovement);
  walkNextTarget.copy(orbitControls.target).add(walkMovement);
  const localNextX = walkNextCamera.x - roomCenter;
  const localNextZ = walkNextCamera.z;
  const room = rooms?.[activeMode];
  const halfWidth = (room?.userData.width ?? 8) / 2;
  const halfDepth = (room?.userData.depth ?? 8) / 2;
  if (Math.abs(localNextX) <= halfWidth - 0.7 && Math.abs(localNextZ) <= halfDepth - 0.7) {
    camera.position.copy(walkNextCamera);
    orbitControls.target.copy(walkNextTarget);
  }
}

const bobShadowSpecs = [
  ['spring', pendulums.spring.group.userData.body, 'spring'],
  ['simple', pendulums.simple.group.userData.bob, 'simple'],
  ['compound', pendulums.compound.group.userData.centre, 'compound'],
  ['torsion', pendulums.torsion.group.userData.masses[0], 'torsion'],
];
const bobShadowWorldPosition = new THREE.Vector3();

function updateBobShadows() {
  for (let index = 0; index < bobShadowSpecs.length; index += 1) {
    const [key, object, room] = bobShadowSpecs[index];
    const shadow = bobShadows[key];
    if (!shadow) continue;
    shadow.visible = activeMode === 'all'
      ? activeVisibleModes.includes(key)
      : activeMode === key;
    if (!shadow.visible) continue;
    const roomData = rooms?.[room];
    const floorY = roomData?.userData.floorY ?? STUDIO_FLOOR_Y;
    object.getWorldPosition(bobShadowWorldPosition);
    shadow.position.set(bobShadowWorldPosition.x, floorY + 0.012, bobShadowWorldPosition.z);
    const height = Math.max(0, bobShadowWorldPosition.y - floorY);
    const scale = THREE.MathUtils.clamp(0.45 + height * 0.15, 0.45, 1.4);
    shadow.scale.setScalar(scale);
    shadow.material.opacity = THREE.MathUtils.clamp(0.32 - height * 0.04, 0.12, 0.32);
  }
}
function constrainCameraToRoom(delta) {
  if (activeMode === 'all') return;
  const room = rooms?.[activeMode];
  if (!room) return;
  const roomCenterX = room.position.x;
  const margin = 0.65;
  const minX = roomCenterX - room.userData.width / 2 + margin;
  const maxX = roomCenterX + room.userData.width / 2 - margin;
  const minY = room.userData.floorY + (walkMode ? 1.65 : margin);
  const maxY = room.userData.ceilingY - 0.55;
  const minZ = -room.userData.depth / 2 + margin;
  const maxZ = room.userData.depth / 2 - margin;

  if (walkMode) {
    cameraConstraintPosition.copy(camera.position);
    cameraConstraintPosition.x = THREE.MathUtils.clamp(cameraConstraintPosition.x, minX, maxX);
    cameraConstraintPosition.y = THREE.MathUtils.clamp(cameraConstraintPosition.y, minY, maxY);
    cameraConstraintPosition.z = THREE.MathUtils.clamp(cameraConstraintPosition.z, minZ, maxZ);
    cameraConstraintCorrection.copy(cameraConstraintPosition).sub(camera.position);
    if (cameraConstraintCorrection.lengthSq() === 0) return;
    camera.position.add(cameraConstraintCorrection);
    orbitControls.target.add(cameraConstraintCorrection);
    return;
  }

  cameraConstraintTarget.copy(orbitControls.target);
  cameraConstraintTarget.x = THREE.MathUtils.clamp(cameraConstraintTarget.x, minX, maxX);
  cameraConstraintTarget.y = THREE.MathUtils.clamp(cameraConstraintTarget.y, minY, maxY);
  cameraConstraintTarget.z = THREE.MathUtils.clamp(cameraConstraintTarget.z, minZ, maxZ);
  cameraConstraintCorrection.copy(cameraConstraintTarget).sub(orbitControls.target);
  if (cameraConstraintCorrection.lengthSq() > 0) {
    orbitControls.target.add(cameraConstraintCorrection);
    camera.position.add(cameraConstraintCorrection);
  }

  cameraConstraintOffset.copy(camera.position).sub(orbitControls.target);
  const distance = cameraConstraintOffset.length();
  if (distance < 0.1) return;
  cameraConstraintOffset.normalize();
  // Keep the walk camera bounds test analytic instead of raycasting room meshes every frame.
  let wallDistance = distance;
  const target = orbitControls.target;
  const roomMinX = room.position.x - room.userData.width / 2;
  const roomMaxX = room.position.x + room.userData.width / 2;
  const roomMinY = room.userData.floorY - 1;
  const roomMaxY = room.userData.ceilingY;
  const roomMinZ = -room.userData.depth / 2;
  const roomMaxZ = room.userData.depth / 2;
  if (cameraConstraintOffset.x > 0.0001) wallDistance = Math.min(wallDistance, (roomMaxX - target.x) / cameraConstraintOffset.x);
  else if (cameraConstraintOffset.x < -0.0001) wallDistance = Math.min(wallDistance, (roomMinX - target.x) / cameraConstraintOffset.x);
  if (cameraConstraintOffset.y > 0.0001) wallDistance = Math.min(wallDistance, (roomMaxY - target.y) / cameraConstraintOffset.y);
  else if (cameraConstraintOffset.y < -0.0001) wallDistance = Math.min(wallDistance, (roomMinY - target.y) / cameraConstraintOffset.y);
  if (cameraConstraintOffset.z > 0.0001) wallDistance = Math.min(wallDistance, (roomMaxZ - target.z) / cameraConstraintOffset.z);
  else if (cameraConstraintOffset.z < -0.0001) wallDistance = Math.min(wallDistance, (roomMinZ - target.z) / cameraConstraintOffset.z);
  if (wallDistance >= distance - 0.15) return;
  const safeDistance = Math.max(0.8, wallDistance - 0.25);
  cameraConstraintSafePosition.copy(orbitControls.target)
    .addScaledVector(cameraConstraintOffset, safeDistance);
  camera.position.lerp(cameraConstraintSafePosition, 1 - Math.exp(-Math.max(0, delta) * 12));
}

function updateSpringTrail() {
  if (lightPerformanceMode || !springTrail || activeMode !== 'spring' || !ui.state.play) return;
  const body = pendulums.spring.group.userData.body;
  for (let index = Math.min(springTrailPointCount, SPRING_TRAIL_MAX - 1); index > 0; index -= 1) {
    springTrailPoints[index].copy(springTrailPoints[index - 1]);
  }
  body.getWorldPosition(springTrailPoints[0]);
  springTrailPointCount = Math.min(SPRING_TRAIL_MAX, springTrailPointCount + 1);
  const positions = springTrail.geometry.attributes.position.array;
  const colors = springTrail.geometry.attributes.color.array;
  const count = springTrailPointCount;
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

function updateAutomaticQuality(timestamp) {
  if (!frameRateStart) frameRateStart = timestamp;
  frameRateCount += 1;
  const elapsed = timestamp - frameRateStart;
  if (elapsed < 2000) return;
  const framesPerSecond = frameRateCount / (elapsed / 1000);
  frameRateStart = timestamp;
  frameRateCount = 0;
  lowFpsWindows = framesPerSecond < 40 ? lowFpsWindows + 1 : 0;
  highFpsWindows = framesPerSecond > 58 ? highFpsWindows + 1 : 0;
  if (timestamp - lastAutomaticQualityChange < 10000) return;

  const qualityOrder = ['low', 'medium', 'high'];
  const currentIndex = qualityOrder.indexOf(qualityLevel);
  let nextIndex = currentIndex;
  if (lowFpsWindows >= 3) nextIndex = Math.max(0, currentIndex - 1);
  else if (highFpsWindows >= 4) nextIndex = Math.min(qualityOrder.length - 1, currentIndex + 1);
  if (nextIndex === currentIndex) return;

  applyQualityLevel(qualityOrder[nextIndex]);
  lastAutomaticQualityChange = timestamp;
  lowFpsWindows = 0;
  highFpsWindows = 0;
}

function requestSceneRender() {
  if (!pageVisible || !sceneVisible || animationFrameId) return;
  animationFrameId = window.requestAnimationFrame(animate);
}

function animate(timestamp) {
  animationFrameId = 0;
  if (!pageVisible || !sceneVisible) return;
  updateAutomaticQuality(timestamp);
  const frameDelta = Math.min(clock.getDelta(), 0.05);
  const dt = Math.min(frameDelta * getPlaybackSpeedForMode(ui.state), 0.05);
  const cameraDelta = Math.min(frameDelta * (ui.state.playbackSpeed ?? 1), 0.05);
  const simulationPlaying = isAnimationPlaying(ui.state);
  moveFirstPerson(cameraDelta);
  animationFlags.play = simulationPlaying;
  animationFlags.showForces = Boolean(ui.state.showForces);
  animationFlags.showTorsionCircle = Boolean(ui.state.showTorsionCircle);
  animationFlags.showLabels = Boolean(ui.state.showLabels);
  animationFlags.detail = activeMode !== 'all';
  animationFlags.showFresnel = Boolean(ui.state.showFresnel);
  if (animationFlags.play) {
    physicsAccumulator += dt;
    let steps = 0;
    animationFlags.render = false;
    while (physicsAccumulator >= physicsStep && steps < maxPhysicsSteps) {
      updateActivePendulums(physicsStep);
      physicsAccumulator -= physicsStep;
      steps += 1;
    }
    if (steps === maxPhysicsSteps && physicsAccumulator >= physicsStep) {
      physicsAccumulator %= physicsStep;
    }
  } else {
    physicsAccumulator = 0;
  }
  animationFlags.play = false;
  animationFlags.render = true;
  updateActivePendulums(0);
  updateBobShadows();
  updateSpringTrail();

  realismEnabled = Boolean(ui.state.realismEnabled);
  const worldMotionPosition = new THREE.Vector3();
  const motionSpecs = [
    ['spring', pendulums.spring.group.userData.body],
    ['simple', pendulums.simple.group.userData.bob],
    ['compound', pendulums.compound.group.userData.centre],
    ['torsion', pendulums.torsion.group.userData.masses?.[0]],
  ];
  motionSpecs.forEach(([mode, object]) => {
    const trail = motionTrails[mode];
    if (!object || !trail) return;
    const modeVisible = activeMode === 'all'
      ? activeVisibleModes.includes(mode)
      : activeMode === mode;
    trail.visible = realismEnabled && qualityLevel !== 'low' && modeVisible;
    if (trail.visible) {
      object.getWorldPosition(worldMotionPosition);
      updateMotionTrail(trail, worldMotionPosition, simulationPlaying);
    }

    const speed = typeof pendulums[mode].stats === 'function'
      ? Math.abs(pendulums[mode].stats().omega ?? pendulums[mode].stats().v ?? 0)
      : 0;
    glowSprites[mode].forEach(({ object: target, sprite }) => {
      const visible = realismEnabled && qualityLevel !== 'low' && modeVisible
        && isObjectEffectivelyVisible(target);
      if (visible) target.getWorldPosition(worldMotionPosition);
      updateGlowSprite(sprite, worldMotionPosition, { visible, speed });
    });
  });
  if (dustPoints) dustPoints.visible = realismEnabled;
  if (springTrail) springTrail.visible = realismEnabled && qualityLevel !== 'low' && activeMode === 'spring';
  if (ssaoPass) ssaoPass.enabled = realismEnabled && qualityLevel === 'high';
  if (bloomPass) bloomPass.enabled = realismEnabled && qualityLevel !== 'low';
  if (vignettePass) vignettePass.enabled = realismEnabled && qualityLevel !== 'low';
  refreshElapsed += frameDelta;
  if (refreshElapsed >= 1 / 15) {
    refreshElapsed = 0;
    ui.refresh();
  }
  const controlsChanged = orbitControls.update();
  constrainCameraToRoom(cameraDelta);
  if (realismEnabled && qualityLevel !== 'low' && effectComposer) {
    effectComposer.render();
  } else {
    renderer.render(scene, camera);
  }
  if (simulationPlaying || (walkMode && movementKeys.size > 0) || controlsChanged) {
    requestSceneRender();
  }
}

function syncAnimationLoop() {
  if (!pageVisible || !sceneVisible) {
    if (animationFrameId) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = 0;
    }
    clock.stop();
    frameRateStart = 0;
    frameRateCount = 0;
    physicsAccumulator = 0;
    return;
  }
  if (!clock.running) clock.start();
  requestSceneRender();
}

if (typeof IntersectionObserver !== 'undefined') {
  const sceneVisibilityObserver = new IntersectionObserver(([entry]) => {
    sceneVisible = entry.isIntersecting;
    syncAnimationLoop();
  });
  sceneVisibilityObserver.observe(sceneWrap);
}

orbitControls.addEventListener('change', requestSceneRender);
document.addEventListener('input', requestSceneRender, true);
document.addEventListener('change', requestSceneRender, true);
document.addEventListener('click', requestSceneRender, true);

document.addEventListener('visibilitychange', () => {
  pageVisible = !document.hidden;
  syncAnimationLoop();
});

window.addEventListener('keydown', (event) => {
  const cameraAction = cameraActionFromKeyboard(event);
  if (cameraAction) {
    if (cameraAction === 'zoom-in') {
      event.preventDefault();
      ui.zoomIn();
    } else if (cameraAction === 'zoom-out') {
      event.preventDefault();
      ui.zoomOut();
    } else if (cameraAction === 'fit') {
      event.preventDefault();
      ui.stopWalkMode();
      frontView(activeMode, ui.state.showFresnel);
    } else if (cameraAction === 'front' || cameraAction === 'side' || cameraAction === 'top') {
      event.preventDefault();
      ui.stopWalkMode();
      setCameraPreset(activeMode, cameraAction);
    }
  }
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
  requestSceneRender();
  event.preventDefault();
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (!['w', 'a', 's', 'd'].includes(key)) return;
  movementKeys.delete(key);
  requestSceneRender();
});
window.addEventListener('blur', () => {
  movementKeys.clear();
  requestSceneRender();
});

function resize() {
  const width = sceneWrap.clientWidth;
  const height = sceneWrap.clientHeight;
  if (width < 1 || height < 1) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  if (effectComposer) effectComposer.setSize(width, height);
  animatePixelRatio(targetPixelRatio(), 180);
  if (!walkMode) {
    applyRoomOpening(activeMode);
    applySceneLayout(activeMode);
    frontView(activeMode, ui.state.showFresnel);
  }
  requestSceneRender();
}

let resizeFrame = 0;
function scheduleResize() {
  if (resizeFrame) return;
  resizeFrame = window.requestAnimationFrame(() => {
    resizeFrame = 0;
    resize();
  });
}

window.addEventListener('resize', scheduleResize, { passive: true });
new ResizeObserver(scheduleResize).observe(sceneWrap);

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
syncAnimationLoop();
