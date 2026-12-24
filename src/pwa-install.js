const NOTICE_DURATION_MS = 60_000;
const INSTALLED_STORAGE_KEY = 'nwassat-pwa-installed';

function wasInstalled() {
  try {
    return window.localStorage.getItem(INSTALLED_STORAGE_KEY) === 'true';
  } catch (error) {
    console.error('تعذر قراءة حالة تثبيت التطبيق.', error);
    return false;
  }
}

function rememberInstalled() {
  try {
    window.localStorage.setItem(INSTALLED_STORAGE_KEY, 'true');
  } catch (error) {
    console.error('تعذر حفظ حالة تثبيت التطبيق.', error);
  }
}

export function showPwaInstallNotice() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (isStandalone) return;
  let installed = wasInstalled();

  const notice = document.createElement('aside');
  notice.className = 'pwa-install-notice';
  notice.setAttribute('role', 'region');
  notice.setAttribute('aria-labelledby', 'pwa-install-title');
  notice.setAttribute('aria-live', 'polite');
  notice.innerHTML = `
    <div class="pwa-install-copy">
      <button class="pwa-install-close" type="button" aria-label="إغلاق إشعار التثبيت" title="إغلاق">&times;</button>
      <span class="pwa-install-kicker">مختبر النواسات الأربع</span>
      <h2 id="pwa-install-title">مختبرك أقرب إليك</h2>
      <p>ثبّت المختبر للوصول السريع إلى المحاكاة والدروس.</p>
      <ul class="pwa-install-features">
        <li>واجهة مستقلة من الشاشة الرئيسية</li>
        <li>محاكاة ثلاثية الأبعاد ومقارنة النواسات</li>
        <li>عودة إلى المحتوى الذي فتحته عند انقطاع الاتصال</li>
      </ul>
      <p class="pwa-install-status" hidden><span aria-hidden="true">✓</span> التطبيق مثبّت</p>
      <p class="pwa-install-help" hidden>إذا لم تظهر نافذة التثبيت، افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
      <button class="pwa-install-action" type="button">طريقة التثبيت</button>
    </div>
  `;
  document.body.append(notice);

  const installButton = notice.querySelector('.pwa-install-action');
  const closeButton = notice.querySelector('.pwa-install-close');
  const help = notice.querySelector('.pwa-install-help');
  const status = notice.querySelector('.pwa-install-status');
  const appStartUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
  let deferredPrompt = null;
  let timer;

  const showInstalledState = () => {
    installed = true;
    rememberInstalled();
    status.hidden = false;
    help.hidden = true;
    installButton.disabled = false;
    installButton.textContent = 'فتح';
  };

  const dismiss = () => {
    clearTimeout(timer);
    notice.remove();
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  };

  const handleBeforeInstallPrompt = (event) => {
    if (installed) return;
    event.preventDefault();
    deferredPrompt = event;
    installButton.textContent = 'تثبيت التطبيق';
    help.hidden = true;
  };

  closeButton.addEventListener('click', dismiss);

  window.addEventListener('appinstalled', showInstalledState, { once: true });
  if (installed) {
    showInstalledState();
  } else {
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }

  installButton.addEventListener('click', async () => {
    if (installed) {
      window.location.assign(appStartUrl);
      return;
    }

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
        showInstalledState();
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
