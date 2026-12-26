# Curved Earth Floor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** تكبير رقعة الأرض إلى `10.8 × 8.4` وإضافة انحناء هندسي لطيف مع إبقائها أسفل النواس.

**Architecture:** يضيف `createStudioFloor` خيار `curvature` اختياريًا، مع إبقاء القيمة الافتراضية مسطحة. عند القيمة الموجبة تنشئ الدالة شبكة PlaneGeometry مقسمة، وتهبط رؤوس الزوايا عن الوسط بمقدار القيمة، مع الإبقاء على UV والخامة والتحويلات كما هي. يمرر `main.js` الأبعاد والانحناء المطلوبين، وتتحقق اختبارات الوحدة من هندسة السطح قبل مراجعة بناء التطبيق.

**Tech Stack:** JavaScript modules، Three.js `0.170.x`، `node:test`، Vite.

## Global Constraints

- احتفظ بمركز الرقعة عند `STUDIO_FLOOR_Y - 4`.
- استخدم الأبعاد `10.8 × 8.4` والانحناء `0.5` وحدة مشهدية عند الأركان.
- أبقِ صورة `/earth-atmosphere.jpg` وUV واتجاهها وبقية الواجهة وعناصر النواس دون تغيير.
- اجعل عدم تمرير `curvature` متوافقًا مع الأرضيات المسطحة الحالية.
- لا تضف تبعيات جديدة ولا تخلط تغييرات سابقة غير متعلقة بالميزة في أي commit.

---

## هيكل الملفات

- `src/scene/common.js`: إنشاء أرضية مسطحة أو هندسة رقعة منحنية، مع الإبقاء على خصائص المادة والظلال الحالية.
- `src/scene/common.test.js`: اختبارات `node:test` للسلوك الافتراضي ومقدار الانحناء وخصائص الأرضية.
- `src/main.js`: تمرير أبعاد الرقعة والانحناء؛ تبقى عملية تحميل نسيج الأرض وتخطيط موضعها كما هما.

## Task 1: أضف اختبارًا هندسيًا أحمر للانحناء

**Files:**
- Modify: `src/scene/common.test.js`

**Interfaces:**
- Consumes: `createStudioFloor({ color, width, depth, curvature })` و`STUDIO_FLOOR_Y` من `./common.js`.
- Produces: اختبارات تثبت أن قيمة الانحناء الموجبة تخفض الأركان، وتبقي المركز والموضع والخصائص الحالية سليمة.

- [ ] **Step 1: ثبّت سلوك الأرضية المسطحة وأضف اختبار السطح المنحني**

داخل اختبار `studio floor is a matte shadow-receiving plane rather than a room shell` الموجود، أضف فحص أن كل الرؤوس تبقى مستوية عند حذف `curvature`:

```js
const flatPositions = floor.geometry.getAttribute('position');
for (let index = 0; index < flatPositions.count; index += 1) {
  assert.equal(flatPositions.getZ(index), 0);
}
```

ثم أضف الاختبار المنحني بعد الاختبار الحالي:

```js
test('curved studio floor lowers its corners while keeping its center level', () => {
  const curvature = 0.5;
  const floor = createStudioFloor({ width: 10.8, depth: 8.4, curvature });
  const positions = floor.geometry.getAttribute('position');
  const rowLength = 33;
  const centerIndex = 12 * rowLength + 16;
  const cornerIndices = [0, 32, 24 * rowLength, 24 * rowLength + 32];

  assert.equal(positions.count, rowLength * 25);
  assert.ok(Math.abs(positions.getZ(centerIndex)) < 1e-10);
  for (const index of cornerIndices) {
    assert.ok(Math.abs(positions.getZ(index) + curvature) < 1e-10);
  }
  assert.equal(floor.geometry.parameters.width, 10.8);
  assert.equal(floor.geometry.parameters.height, 8.4);
  assert.equal(floor.position.y, STUDIO_FLOOR_Y);
  assert.equal(floor.receiveShadow, true);
  assert.equal(floor.castShadow, false);

  floor.geometry.dispose();
  floor.material.dispose();
});
```

- [ ] **Step 2: شغّل الاختبار للتأكد من فشله قبل التنفيذ**

Run: `node --test src/scene/common.test.js`  
Expected: FAIL في اختبار السطح المنحني لأن `createStudioFloor` الحالية لا تقبل `curvature` ولا تنشئ شبكة `32 × 24`.

## Task 2: نفّذ هندسة السطح المنحني بأقل تغيير

**Files:**
- Modify: `src/scene/common.js`
- Test: `src/scene/common.test.js`

**Interfaces:**
- Consumes: الاختبار الأحمر من Task 1.
- Produces: `createStudioFloor({ color = '#e6e4dd', width = 140, depth = 60, curvature = 0 } = {})`؛ تحافظ `curvature: 0` على PlaneGeometry مسطحة، والقيمة الموجبة تهبط بالزوايا بمقدارها.

- [ ] **Step 1: وسّع توقيع المنشئ وأنشئ شبكة مقسّمة فقط عند الحاجة للانحناء**

```js
export function createStudioFloor({ color = '#e6e4dd', width = 140, depth = 60, curvature = 0 } = {}) {
  const curved = curvature > 0;
  const geometry = new THREE.PlaneGeometry(
    width,
    depth,
    curved ? 32 : 1,
    curved ? 24 : 1,
  );

  if (curved) {
    const positions = geometry.getAttribute('position');
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index) / halfWidth;
      const z = positions.getY(index) / halfDepth;
      positions.setZ(index, -curvature * (x * x + z * z) / 2);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  const floor = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0 }),
  );
  floor.name = 'studio-floor';
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = STUDIO_FLOOR_Y;
  floor.receiveShadow = true;
  floor.castShadow = false;
  return floor;
}
```

- [ ] **Step 2: شغّل اختبارات أرضية المشهد**

Run: `node --test src/scene/common.test.js`  
Expected: PASS، مع ثبات اختبار الأرضية المسطحة الحالي ونجاح اختبار مركز/أركان السطح المنحني.

## Task 3: اربط أبعاد الرقعة وانحناءها في المشهد

**Files:**
- Modify: `src/main.js`

**Interfaces:**
- Consumes: خيار `curvature` الجديد في `createStudioFloor`.
- Produces: رقعة المشهد بأبعاد `10.8 × 8.4` وانحناء `0.5`؛ يبقى مركزها عند `STUDIO_FLOOR_Y - 4` وتبقى خريطة الأرض محملة محليًا.

- [ ] **Step 1: مرّر الخيارات الجديدة إلى إنشاء الرقعة**

```js
studioFloor = createStudioFloor({
  color: '#1E5AA8',
  width: 10.8,
  depth: 8.4,
  curvature: 0.5,
});
```

لا تغيّر `TextureLoader`، أو `studioFloor.material.map`، أو موضعها الرأسي في `applySceneLayout` ومستمع `appearancechange`.

- [ ] **Step 2: شغّل اختبارات المشروع والبناء**

Run: `npm test`  
Expected: جميع اختبارات Node تنجح.

Run: `npm run build`  
Expected: يكتمل بناء Vite دون أخطاء.

## Task 4: تحقق بصريًا من القبول

**Files:** لا تغييرات إضافية متوقعة.

**Interfaces:**
- Consumes: المشهد المبني والرقعة المنحنية من Task 3.
- Produces: تحقق بصري من نسخة الهاتف والحاسوب دون تغيير نطاق الميزة.

- [ ] **Step 1: افتح التطبيق على عرض الحاسوب والهاتف**

تأكد من أن خريطة الأرض لا تزال ظاهرة وباتجاهها الصحيح، وأن انحناء الأطراف ناعم، وأن الحافة لا تقترب من النواس أو أسهمه. تأكد كذلك من بقاء الخلفية السوداء والنجوم والواجهة وعناصر النواس كما كانت.

- [ ] **Step 2: راجع التغييرات قبل إعلان الاكتمال**

Run: `git diff -- src/scene/common.js src/scene/common.test.js src/main.js`  
Expected: تظهر فقط تغييرات هندسة الرقعة وأبعادها واختباراتها، ولا تظهر تغييرات العرض غير المطلوبة.

لا تنشئ commit لملفات التطبيق في هذا التنفيذ؛ ملفات المصدر ذات الصلة تحتوي بالفعل على تعديلات سابقة للمستخدم، ويجب ألا تُضمّن أو تُنسب إلى هذه الميزة.
