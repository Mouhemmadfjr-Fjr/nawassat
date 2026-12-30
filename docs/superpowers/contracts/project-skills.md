# مهارات المشروع المختارة

**التاريخ:** 2026-12-26
**الميزة:** مختبر النواس المركب متعدد الكتل من 0 إلى 4

## مهارات إلزامية نشطة

`brainstorming`، `fullstack-testing`، `verification-before-completion`، `systematic-debugging`، `dispatching-parallel-agents`، `receiving-code-review`، `md-project-updater`، `superpowers`.

## الطبقة 1 — الفيزياء والحساب

الملفات: `src/physics.js`، `src/physics.test.js`

- `test-driven-development` — اختارها المستخدم؛ اختبار حساب الكتلة ومركز الثقل وعزم العطالة والحركة قبل تنفيذ مصفوفة الكتل.
- `systematic-debugging` و`verification-before-completion` — للتحقق عند اختلاف حساب الفيزياء أو فشل اختبارات الحركة.

## الطبقة 2 — مشهد النواس والسحب

الملفات: `src/scene/compound.js`، `src/main.js`، واختبارات المشهد إن كانت متاحة

- `threejs-interaction` — اختارها المستخدم؛ بحث وتصحيح وتجربة سحب الكتل على الساق بواسطة المؤشر واللمس.
- `threejs-fundamentals` — اختارها المستخدم؛ تحديث دوران الساق والمجموعة ومركز الثقل والظلال والتحويلات.
- `threejs-geometry` — اختارها المستخدم؛ إنشاء/إخفاء/تحديث meshes الديناميكية للكتل.
- `systematic-debugging` و`verification-before-completion` — فحص موقع السحب والمحيط البصري والحركة.

## الطبقة 3 — واجهة الحالات والتحكم

الملفات: `src/ui.js`، `src/style.css`

- `ux-ui-engine` — اختارها المستخدم؛ قائمة حالات 0–4 وضوابط الكتل والمنحى البصري للمستخدم.
- `test-driven-development` — فحص حفظ إعدادات الكتل عند تبديل عددها وعرض الضوابط فقط للكتل النشطة.
- `verification-before-completion` — مراجعة الهاتف والحاسوب والاستجابة وجودة العرض.

## ميزة 2026-12-27 — دائرة نواس الفتل المثلثية

### الطبقة 1 — واجهة الزر وإدارة الحالة
الملفات: `src/ui.js`، `src/style.css`، `src/main.js`، واختبارات واجهة المصدر.
- `ux-ui-engine` — الزر العائم أعلى يمين المشهد، ومراعاة التصميم المتجاوب.
- `accessibility` — تسمية الزر وتحديث `aria-pressed` وحصر ظهوره في وضع الفتل.
- `playwright-cli` — اختبار بصري/تفاعلي إن أمكن تشغيل التطبيق عبر المتصفح.
- `test-driven-development`، `verification-before-completion`.

### الطبقة 2 — هندسة مشهد الفتل
الملفات: `src/scene/torsion.js`، ووحدة هندسة دائرة مثلثية واختبارها.
- `threejs-geometry` — حلقة سلكية ديناميكية بقطر مساوٍ لطول الساق.
- `test-driven-development` — اختبار نصف القطر وتحديثه قبل تنفيذ الوحدة.
- `systematic-debugging`، `verification-before-completion`.

### ميزة 2026-12-27 — صف سحب دليل الرموز

طبقة واحدة — الواجهة (`src/style.css`، والتحقق من `src/ui.js` دون تغييرها):
- `ui-ux-pro-max` — موضع صف السحب وخلفيته وحدوده، بما يطابق RTL والمجموعات.

