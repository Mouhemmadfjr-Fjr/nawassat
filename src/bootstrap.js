const app = document.querySelector('#app');

if (!app) throw new Error('The application root element #app is missing.');

function showLoadError(error) {
  console.error('تعذر تحميل مختبر النواسات.', error);
  app.innerHTML = `
    <main class="site-loading" role="alert">
      <strong>تعذر تحميل المختبر</strong>
      <span>تحقق من اتصال الإنترنت ثم أعد المحاولة.</span>
      <button type="button">إعادة المحاولة</button>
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
    .catch(showLoadError);
});
