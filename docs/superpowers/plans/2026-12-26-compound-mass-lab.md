# Compound Mass Lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** تحويل النواس المركب إلى مختبر تفاعلي من 0 إلى 4 كتل، مع سحب الكتل على الساق وحساب الفيزياء لحظيًا من توزيع الكتل.

**Architecture:** يظل النواس المركب Mesh/Group واحدًا، ويضاف مصفوفة `masses` موحدة إلى `params`. يصبح حساب كتلة الجملة ومركز الثقل وعزم العطالة والدور موحدًا في `compoundProps`; ويستعمل المشهد مصفوفة كتل ديناميكية ويحول السحب إلى تحديث موضع الكتلة فقط؛ تضيف واجهة `ui.js` حالة الاختيار 0–4 وضوابط الكتل النشطة.

**Tech Stack:** JavaScript ES Modules، Three.js، `node:test`، Vite، Raycaster/SVG DOM controls.

## Global Constraints

- الكتل النشطة هي فقط 0 إلى 4 كتل، لا أقل ولا أكثر.
- يقيد موقع الكتلة داخل طول الساق `0 <= r <= l`.
- توحيد الحسابات باستخدام `m = M + Σmi` و`d = ...` و`I = ...`.
- يبقى السحب على محور الساق ولا ينقل كتلة إلى الجانب المقابل.
- لا تغيّر الكتلة/الموقع معادلة الساق أو محور التعليق، ولا تغير المشاهد الأخرى أو الرقعة الأرضية.
- حافظ على واجهات `mp/r1/mp2/r2` القديمة كواجهة ترحيل لأجزاء الواجهة الحالية حتى اكتمال الهجرة.

---

## هيكل الملفات

- `src/physics.js`: دعم مصفوفة الكتل في حسابات النواس المركب مع الحفاظ على واجهة الإدخال القديمة.
- `src/physics.test.js`: اختبارات مركز الثقل وعزم العطالة والحركة لحالات الصفر والكتلة الواحدة والأربع كتل.
- `src/scene/compound.js`: مصفوفة meshes ديناميكية، حساب مركز الثقل البصري، وتحديث الكتل من `params.masses`.
- `src/main.js`: تمييز نقر الكتلة عن نقر الساق، وسحب كتلة من المؤشر على خط الساق الحقيقية.
- `src/ui.js` و`src/style.css`: حالات 0–4 وضوابط كتلة وموقع لكل كتلة نشطة.
- اختبارات المشهد إن كانت موجودة: التحقق من إنشاء وإخفاء meshes والحفاظ على المحور.

## Task 1: أضف اختبارات الفيزياء لمصفوفة الكتل

**Files:**
- Modify: `src/physics.test.js`
- Test: `src/physics.test.js`

**Interfaces:**
- Consumes: `compoundProps({ M, l, f, masses })`.
- Produces: نتيجتان موحدتان لكل حالة من الكتل: `m`, `d`, `I`, `omega0`, `T0`, `Leq`.

- [ ] **Step 1: أضف اختبارات للدعم الجديد بعد اختبارات الكتلة الحالية**

```js
test('compound pendulum computes one point mass from the masses array', () => {
  const props = compoundProps({
    M: 0.5,
    l: 0.8,
    f: 0.1,
    masses: [{ id: 'mass-1', m: 0.2, r: 0.7 }],
  });
  assertClose(props.m, 0.7);
  assertClose(props.d, 0.434286);
  assertClose(props.I, 0.181547);
});

test('compound pendulum computes four point masses directly', () => {
  const props = compoundProps({
    M: 0.5,
    l: 0.8,
    f: 0.1,
    masses: [
      { id: 'mass-1', m: 0.1, r: 0.2 },
      { id: 'mass-2', m: 0.2, r: 0.4 },
      { id: 'mass-3', m: 0.3, r: 0.6 },
      { id: 'mass-4', m: 0.4, r: 0.7 },
    ],
  });
  const yRod = 0.8 / 2 - 0.1 * 0.8;
  const m = 1.5;
  const d = (0.5 * yRod + 0.1 * 0.2 + 0.2 * 0.4 + 0.3 * 0.6 + 0.4 * 0.7) / m;
  const I = (0.5 * 0.8 ** 2) / 12
    + 0.5 * yRod ** 2
    + 0.1 * 0.2 ** 2
    + 0.2 * 0.4 ** 2
    + 0.3 * 0.6 ** 2
    + 0.4 * 0.7 ** 2;
  assertClose(props.m, m);
  assertClose(props.d, d);
  assertClose(props.I, I);
});

test('removing a point mass is equivalent to m equals zero', () => {
  const withFour = compoundProps({
    M: 0.5,
    l: 0.8,
    f: 0.1,
    masses: [{ id: 'mass-1', m: 0.2, r: 0.7 }],
  });
  const removed = compoundProps({
    M: 0.5,
    l: 0.8,
    f: 0.1,
    masses: [],
  });
  assert.ok(withFour.I !== removed.I);
  assertClose(removed.m, 0.5);
});
```

- [ ] **Step 2: شغّل الاختبارات قبل تنفيذ الفيزياء**

Run: `node --test src/physics.test.js`  
Expected: FAIL في اختبارات مصفوفة الكتل؛ `compoundProps` يتجاهل `masses` ويستمر في قراءة `mp/mp2` فقط.

- [ ] **Step 3: نفّذ حساب مصفوفة الكتل مع واجهة ترحيل**

```js
export function compoundProps({
  M,
  l,
  f,
  mp = 0,
  r1 = l * (1 - f),
  mp2 = 0,
  r2 = l * (0.55 - f),
  masses,
}) {
  const pointMasses = Array.isArray(masses)
    ? masses.map(({ m = 0, r = 0 }) => ({ m, r })).filter(({ m }) => m > 0)
    : [
        mp > 0 ? { m: mp, r: r1 } : null,
        mp2 > 0 ? { m: mp2, r: r2 } : null,
      ].filter(Boolean);

  const yRod = l / 2 - f * l;
  const m = M + pointMasses.reduce((sum, mass) => sum + mass.m, 0);
  const d = (M * yRod + pointMasses.reduce((sum, mass) => sum + mass.m * mass.r, 0)) / m;
  const I = rodInertiaCenter(M, l)
    + M * yRod ** 2
    + pointMasses.reduce((sum, mass) => sum + mass.m * mass.r ** 2, 0);
  const omega0 = Math.sqrt(m * G * d / I);
  const T0 = 2 * Math.PI * Math.sqrt(I / (m * G * d));
  const Leq = I / (m * d);

  return { m, d, I, omega0, T0, Leq };
}
```

- [ ] **Step 4: شغّل اختبارات الفيزياء واجعلها خضراء**

Run: `node --test src/physics.test.js`  
Expected: PASS لجميع اختبارات الفيزياء القديمة والجديدة.

## Task 2: حوّل المشهد إلى مصفوفة كتل ديناميكية

**Files:**
- Modify: `src/scene/compound.js`
- Test: اختبارات الفيزياء أولًا؛ اختبارات المشهد بعد إنشائها إن لم تكن موجودة

**Interfaces:**
- Consumes: `params.masses`، وحالة `count` ضمن واجهة النواس المركب.
- Produces: meshes كتل `0–4`، مواضع محدثة، وتسمية مركز الثقل الحالية.

- [ ] **Step 1: أضف حالة الكتل الاحتياطية واستبدل كتلتين ثابتتين بمصفوفة**

في الأعلى داخل `createCompoundPendulum`:

```js
const params = {
  ...compoundDefaults,
  masses: [
    { id: 'mass-1', m: 0.2, r: compoundDefaults.r1 },
    { id: 'mass-2', m: 0.2, r: compoundDefaults.r2 },
  ],
};
```

أنشئ مصفوفة إنشاء مساعدة في مكان كتلتين الـ endpoint/second:

```js
const massGeometries = new THREE.CylinderGeometry(0.78, 0.84, 0.72, 28);
const massObjects = [];
for (let index = 0; index < 4; index += 1) {
  const massMesh = new THREE.Mesh(
    massGeometries,
    createMetalMaterial(index % 2 ? visual.accentColor : visual.bodyColor, {
      roughness: 0.3,
      metalness: 0.28,
      clearcoat: 0.16,
      clearcoatRoughness: 0.22,
      emissive: index % 2 ? visual.accentColor : visual.bodyColor,
      emissiveIntensity: 0.32,
    }),
  );
  massMesh.visible = index < params.masses.length;
  massMesh.userData.compoundMassId = `mass-${index + 1}`;
  massMesh.castShadow = true;
  massMesh.receiveShadow = true;
  rotor.add(massMesh);
  massObjects.push(massMesh);
}
```

أزل التحديثين الخاصين بـ`endpointMass` و`secondMass` واستبدلهما بتحديث عام:

```js
for (let index = 0; index < massObjects.length; index += 1) {
  const mass = params.masses[index];
  const mesh = massObjects[index];
  mesh.visible = Boolean(mass && mass.m > 0);
  if (!mass) continue;
  const radius = 0.055 + Math.cbrt(mass.m) * 0.09;
  mesh.scale.setScalar(radius);
  mesh.position.set(0, -scale * mass.r, 0);
}
```

- [ ] **Step 2: حدث واجهة إرجاع userData لتضمّ مصفوفة الكتل**

ضمن `group.userData` وobject data:

```js
compoundMasses: massObjects,
```

أزل الاعتماد البصري في الكود القديم على `endpointMass` و`secondMass`، وأبقِ `endpointMass/secondMass` مؤقتًا فقط إذا كانت قائمة خارجية تحتاج التوافق، أو عدل قوائم الglow والmain للكتل العامة.

- [ ] **Step 3: شغّل اختبارات الفيزياء والبناء**

Run: `node --test src/physics.test.js`  
Expected: PASS.

Run: `npm run build`  
Expected: نجح بناء Vite بعد إزالة الاعتماد على كتل ثابتتين.

## Task 3: نفّذ سحب كتلة على الساق في Three.js

**Files:**
- Modify: `src/main.js`
- Test: اختبارات خاصة إن وجدت؛ على الأقل اختبارات عقد السحب وحركة المؤشر يدويًا

**Interfaces:**
- Consumes: `hit.object.userData.compoundMassId` و`pendulums.compound.params.masses` و`pendulums.compound.params.l`.
- Produces: تحديث `r` للكتلة المسحوبة فقط، وإلغاء وضع الساق الزاوي عند سحب كتلة.

- [ ] **Step 1: حدّث sceneHit للنقر على كتلة مركبة دون اعتبار الساق كاملة**

```js
if (activeMode === 'compound') {
  const massObjects = pendulums.compound.group.userData.compoundMasses;
  const hit = dragRaycaster.intersectObjects(massObjects.filter(Boolean), true)[0];
  if (hit?.object?.userData?.compoundMassId) {
    return {
      part: 'compound-mass',
      massId: hit.object.userData.compoundMassId,
    };
  }
  const { rotor } = pendulums.compound.group.userData;
  return dragRaycaster.intersectObject(rotor, true)[0]
    ? { part: 'rotor' }
    : null;
}
```

- [ ] **Step 2: أضف فرع سحب الكتلة إلى منطق start/update**

في `startSceneDrag`:

```js
if (hit.part === 'compound-mass') {
  state.part = 'compound-mass';
  state.massId = hit.massId;
  state.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  state.pivot = pendulum.group.userData.pivot.clone().add(pendulum.group.position);
}
```

في `updateSceneDrag`:

```js
if (drag.part === 'compound-mass') {
  pointerNdc(event);
  dragRaycaster.setFromCamera(dragPointer, camera);
  if (!dragRaycaster.ray.intersectPlane(drag.plane, dragWorldPoint)) return;

  const pivotWorld = drag.pivot.clone();
  const localX = dragWorldPoint.x - pivotWorld.x;
  const localY = pivotWorld.y - dragWorldPoint.y;
  let r = localY;
  r /= pendulum.motionScale;
  r = THREE.MathUtils.clamp(r, 0, pendulum.params.l);

  const mass = pendulum.params.masses.find(({ id }) => id === drag.massId);
  if (mass) mass.r = r;
  pendulum.reset();
  ui.syncControls();
  ui.refresh();
  return;
}
```

تعامل الدالة مع دوران الساق في حالة التحديث عبر تحويل نقطة المؤشر إلى نظام الساق المحلي بدلاً من إسقاطها على الإحداثيات العالمية فقط.

- [ ] **Step 3: اختبر السيناريوهات يدويًا**

افتح المشهد على الحاسوب والهاتف، وحاول سحب كتلة إلى أعلى الساق وإلى نهايتها؛ تأكد أن القيد `[0, l]` يعمل وأن النقر على الساق ما زال يسحب زاوية البدء فقط.

## Task 4: أضف حالات الكتل 0–4 وتحكم الكتلة

**Files:**
- Modify: `src/ui.js`
- Modify: `src/style.css`
- Test: اختبارات واجهة إن وجدت؛ مراجعة DOM يدويًا

**Interfaces:**
- Consumes: `pendulums.compound.params.masses` و`compoundProps`.
- Produces: قائمة 0–4، وضوابط m/r لكل كتلة نشطة، وحالة مختصرة بمركز الثقل والعزم والدور.

- [ ] **Step 1: استبدل مصفوفة الحالات الحالية بثلاث حالات بأرقام 0–4**

```js
const compoundMotionCases = [
  { id: 'bare-rod', count: 0, title: 'ساق متجانسة بلا كتل نقطية' },
  { id: 'rod-one-mass', count: 1, title: 'ساق مع كتلة نقطية واحدة' },
  { id: 'rod-two-masses', count: 2, title: 'ساق مع كتلتين نقطيتين' },
  { id: 'rod-three-masses', count: 3, title: 'ساق مع ثلاث كتل نقطية' },
  { id: 'rod-four-masses', count: 4, title: 'ساق مع أربع كتل نقطية' },
];
```

- [ ] **Step 2: طبق تغيير العدد مع حفظ إعدادات الكتل**

```js
const defaultMassPositions = [0.72, 0.55, 0.38, 0.21];
function setCompoundMassCount(count) {
  while (compound.params.masses.length < count) {
    const index = compound.params.masses.length;
    compound.params.masses.push({
      id: `mass-${index + 1}`,
      m: 0.2,
      r: compound.params.l * defaultMassPositions[index],
    });
  }
  compound.params.masses.splice(count);
  compound.reset();
  syncCompoundMassControls();
  syncControls();
  refreshValues();
}
```

عند خفض العدد لا يحذف إعدادات الكتل المخزنة نهائيًا؛ حافظ نسخة على `compound.userData.hiddenMasses` وأعدها عند زيادة العدد.

- [ ] **Step 3: اعرض ضوابط m/r لكل كتلة نشطة فقط**

أنشئ صفًا واحدًا لكل كتلة نشطة داخل لوحة التحكم؛ لكل صف:

- اسم ثابت `الكتلة 1` … `الكتلة 4`.
- مدخل كتلة بين `0.01` و`0.5 kg`.
- مدخل موقع بين `0` و`l m`.
- عند تغيير مدخل كتلة أو موقع يحدث المشهد والفويزياء فورًا ويعاد الميل وفق مركز الثقل الجديد.

- [ ] **Step 4: شغّل البناء واختبارات المشروع**

Run: `npm test`  
Expected: جميع اختبارات المشروع تنجح دون أخطاء في حساب المركب أو واجهته.

Run: `npm run build`  
Expected: نجاح Vite؛ لا أخطاء DOM أو Three.js.

## Task 5: التحقق البصري والفيزيائي النهائي

**Files:** لا يوجد تعديلات إضافية متوقعة.

**Interfaces:**
- Consumes: التطبيق المبني الكامل.
- Produces: تحقق واقعي لحالات الكتل وسحبها والحركة والإصدار النهائي.

- [ ] **Step 1: راجع الحالات 0 و1 و2 و3 و4**

- حالة 0 لا تعرض كتلة واحدة.
- حالات 1–4 تعرض العدد الصحيح بالضبط.
- كل كتلة قابلة للسحب ولا تتجاوز حدود الساق.
- الكتل محفوظة عند التبديل من 4 إلى 2 ثم إعادة 4.

- [ ] **Step 2: راجع الميل والمركز والدور**

- سحب كتلة ثقيلة إلى طرف الساق يميل الساق بصريًا نحو هذا الطرف ويظهر عدم توازن واضح.
- سحب كتلة إلى موقع مختلف يغير مركز الثقل وعزم العطالة والدور ويعيد توجيه المتوازن المتجدد فورًا.
- تبدأ الحركة حول المتوازن الجديد؛ لا تعاد الحركة إلى وضع متوازن ثابت دون أخذ الكتل الجديدة في الحسبان.
- حالة الحركات الصغيرة والكبيرة تستمر في RK4/حلويتها دون انفصال بصري عن الكتل.

- [ ] **Step 3: راجع الهاتف والحاسوب**

افتح العرضين، وراجع أن السحب باللمس والفأرة يعمل، وأن القوائم والحقول لا تغطي المشهد، وأن لا أخطاء console/network.

- [ ] **Step 4: راجع diff قبل الإكمال**

Run: `git diff --stat`  
Run: `git diff -- src/physics.js src/physics.test.js src/scene/compound.js src/main.js src/ui.js src/style.css`  
Expected: لا تظهر تغييرات غير مطلوبه خارج النواس المركب والطبقات التي تسنده.
