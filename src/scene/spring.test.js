import assert from 'node:assert/strict';
import test from 'node:test';

function installCanvasDocument() {
  const originalDocument = globalThis.document;
  globalThis.document = {
    createElement() {
      return {
        width: 0,
        height: 0,
        getContext() {
          return {
            clearRect() {},
            measureText(text) { return { width: String(text).length * 10 }; },
            strokeText() {},
            fillText() {},
            beginPath() {},
            moveTo() {},
            lineTo() {},
            stroke() {},
          };
        },
      };
    },
  };
  return () => {
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  };
}

async function createScene() {
  const restoreDocument = installCanvasDocument();
  try {
    const { createSpringPendulum } = await import('./spring.js');
    const spring = createSpringPendulum();
    spring.update(0, { play: false, detail: true, showForces: true });
    return spring;
  } finally {
    restoreDocument();
  }
}

test('spring ruler hides numeric labels while retaining amplitude labels', async () => {
  const spring = await createScene();
  const labels = (group) => group.children
    .map((child) => child.userData.labelText)
    .filter(Boolean);

  const rulerLabels = labels(spring.group.userData.ruler);
  assert.deepEqual(rulerLabels.filter((text) => /^[-+]?\d+(?:\.\d+)?$/.test(text)), []);
  assert.deepEqual(labels(spring.group.userData.amplitudeMarks).sort(), ['+Xₘₐₓ', '−Xₘₐₓ'].sort());
});

test('spring hanging mass is a dark metallic sphere', async () => {
  const spring = await createScene();
  const body = spring.group.userData.body.userData.bodyMesh;

  assert.equal(body.geometry.type, 'SphereGeometry');
  assert.equal(body.material.color.getHexString(), '111111');
  assert.equal(body.material.roughness, 0.34);
  assert.equal(body.material.metalness, 0.12);
  assert.equal(body.material.clearcoat, 0.08);
  assert.equal(body.material.emissive.getHexString(), '111111');
  assert.equal(body.material.emissiveIntensity, 0.04);
});

test('Fresnel moving mass is a matching dark metallic sphere', async () => {
  const spring = await createScene();
  const movingMass = spring.group.userData.fresnel.getObjectByName('fresnel-moving-mass');

  assert.ok(movingMass, 'Fresnel moving mass is named for scene inspection');
  assert.equal(movingMass.geometry.type, 'SphereGeometry');
  assert.equal(movingMass.material.color.getHexString(), '111111');
  assert.equal(movingMass.material.roughness, 0.34);
  assert.equal(movingMass.material.metalness, 0.12);
  assert.equal(movingMass.material.clearcoat, 0.08);
});
