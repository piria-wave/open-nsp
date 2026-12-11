(() => {
  'use strict';
  const storageKey = 'analyticsConsentPerezagruzka14';
  const analyticsId = 'G-8K7VTNYM0Q';
  const banner = document.querySelector('[data-cookie-consent]');
  let consent = null;
  try { consent = localStorage.getItem(storageKey); } catch {}
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function loadAnalytics() {
    if (document.querySelector('[data-analytics-loader]')) return;
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', analyticsId);
    const script = document.createElement('script');
    script.async = true;
    script.dataset.analyticsLoader = 'true';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(analyticsId);
    document.head.appendChild(script);
  }
  function choose(value) {
    consent = value;
    try { localStorage.setItem(storageKey, value); } catch {}
    if (banner) banner.hidden = true;
    if (value === 'accepted') loadAnalytics();
  }
  if (consent === 'accepted') loadAnalytics();
  if (banner) banner.hidden = Boolean(consent);
  document.querySelector('[data-cookie-accept]')?.addEventListener('click', () => choose('accepted'));
  document.querySelector('[data-cookie-decline]')?.addEventListener('click', () => choose('declined'));
  document.querySelectorAll('[data-register]').forEach(link => {
    link.addEventListener('click', () => {
      if (consent !== 'accepted') return;
      window.gtag('event', 'registration_click', {
        event_category: 'cta',
        event_label: link.dataset.register,
        program: 'perezagruzka_14'
      });
    });
  });
})();
