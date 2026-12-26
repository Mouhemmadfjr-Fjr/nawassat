const app = document.querySelector('#app');

if (!app) throw new Error('The application root element #app is missing.');

function showLoadError(error) {
  console.error('تعذر تحميل مختبر النواسات.', error);
  const detail = error?.message ? `سبب تقني: ${error.message}` : 'تعذر بدء ملفات التطبيق أو قراءة أحد الأصول.';
  app.innerHTML = `
    <main class="site-loading" role="alert">
      <strong>تعذر تحميل المختبر</strong>
      <span>${detail}</span>
      <button type="button">إعادة المحاولة</button>
    </main>
  `;
  app.querySelector('button').addEventListener('click', () => window.location.reload());
}

function showWebGLFallback(error) {
  console.error('تعذر إنشاء مشهد WebGL؛ عُرض الملخص التعليمي البديل.', error);
  app.innerHTML = `
    <main class="site-loading webgl-fallback">
      <section class="webgl-fallback-card" role="alert" aria-labelledby="webgl-fallback-title">
        <h1 id="webgl-fallback-title">وضع العرض ثلاثي الأبعاد غير متاح</h1>
        <p>لم يتمكن هذا المتصفح أو الجهاز من تهيئة WebGL 2. يمكنك متابعة مراجعة القوانين هنا، أو تجربة تحديث المتصفح وتفعيل تسريع الرسوميات.</p>
        <h2>ملخص النواسات</h2>
        <ul>
          <li><strong>النواس المرن:</strong> <bdi dir="ltr">T₀ = 2π√(m/k)</bdi></li>
          <li><strong>نواس الفتل:</strong> <bdi dir="ltr">T₀ = 2π√(I/k)</bdi></li>
          <li><strong>النواس البسيط:</strong> <bdi dir="ltr">T₀ = 2π√(l/g)</bdi> للسعات الصغيرة.</li>
          <li><strong>النواس المركب:</strong> <bdi dir="ltr">T₀ = 2π√(I/(mgd))</bdi> للسعات الصغيرة.</li>
        </ul>
        <button type="button">إعادة المحاولة</button>
      </section>
    </main>
  `;
  app.querySelector('button').addEventListener('click', () => window.location.reload());
}

requestAnimationFrame(() => {
  import('./main.js')
    .then(() => {
      const fontStylesheet = document.createElement('link');
      fontStylesheet.rel = 'stylesheet';
      fontStylesheet.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap';
      document.head.append(fontStylesheet);
    })
    .catch((error) => {
      if (error?.name === 'WebGLUnavailableError') showWebGLFallback(error);
      else showLoadError(error);
    });
});
