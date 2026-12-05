const NOTICE_DURATION_MS = 60_000;

export function showPwaInstallNotice() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (isStandalone) return;

  const notice = document.createElement('aside');
  notice.className = 'pwa-install-notice';
  notice.setAttribute('role', 'region');
  notice.setAttribute('aria-labelledby', 'pwa-install-title');
  notice.setAttribute('aria-live', 'polite');
  notice.innerHTML = `
    <div class="pwa-install-copy">
      <span class="pwa-install-kicker">مختبر النواسات الأربع</span>
      <h2 id="pwa-install-title">مختبرك أقرب إليك</h2>
      <p>ثبّت المختبر للوصول السريع إلى المحاكاة والدروس.</p>
      <ul class="pwa-install-features">
        <li>واجهة مستقلة من الشاشة الرئيسية</li>
        <li>محاكاة ثلاثية الأبعاد ومقارنة النواسات</li>
        <li>عودة إلى المحتوى الذي فتحته عند انقطاع الاتصال</li>
      </ul>
      <p class="pwa-install-help" hidden>إذا لم تظهر نافذة التثبيت، افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
      <button class="pwa-install-action" type="button">طريقة التثبيت</button>
    </div>
  `;
  document.body.append(notice);

  const installButton = notice.querySelector('.pwa-install-action');
  const help = notice.querySelector('.pwa-install-help');
  let deferredPrompt = null;
  let timer;

  const dismiss = () => {
    clearTimeout(timer);
    notice.remove();
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.removeEventListener('appinstalled', dismiss);
  };

  const handleBeforeInstallPrompt = (event) => {
    event.preventDefault();
    deferredPrompt = event;
    installButton.textContent = 'تثبيت التطبيق';
    help.hidden = true;
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', dismiss);

  installButton.addEventListener('click', async () => {
    if (!deferredPrompt) {
      help.hidden = !help.hidden;
      return;
    }

    const installPrompt = deferredPrompt;
    deferredPrompt = null;
    installButton.disabled = true;
    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        dismiss();
      } else {
        installButton.disabled = false;
        installButton.textContent = 'طريقة التثبيت';
        help.hidden = false;
      }
    } catch (error) {
      console.error('تعذر فتح نافذة تثبيت التطبيق.', error);
      installButton.disabled = false;
      installButton.textContent = 'طريقة التثبيت';
      help.hidden = false;
    }
  });

  timer = window.setTimeout(dismiss, NOTICE_DURATION_MS);
}
