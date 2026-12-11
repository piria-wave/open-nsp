(() => {
  'use strict';

  const dialog = document.querySelector('.payment-dialog');
  const options = document.querySelector('.payment-options');
  const notice = document.querySelector('.payment-notice');
  const config = window.bookPayments || {};
  const params = new URLSearchParams(window.location.search);
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const methods = [
    { id: 'monecle', label: 'Для России', hosts: ['monecle.com', 'www.monecle.com'] },
    { id: 'paypal', label: 'Для Европы и Украины', hosts: ['www.paypal.com', 'paypal.com'] }
  ];
  let trigger = null;
  let available = 0;

  methods.forEach(method => {
    let url = null;
    try {
      const candidate = new URL(config[method.id]);
      if (candidate.protocol === 'https:' && method.hosts.includes(candidate.hostname) && !candidate.username && !candidate.password) url = candidate;
    } catch (error) {
      // An empty link is an intentional pre-launch state.
    }
    if (url && method.id === 'monecle') {
      utmKeys.forEach(key => {
        if (params.has(key) && !url.searchParams.has(key)) url.searchParams.set(key, params.get(key));
      });
    }

    const element = document.createElement(url ? 'a' : 'button');
    element.className = 'payment-method';
    if (url) {
      element.href = url.href;
      element.target = '_blank';
      element.rel = 'noopener noreferrer';
      available++;
    } else {
      element.type = 'button';
      element.disabled = true;
    }
    const label = document.createElement('strong');
    label.textContent = method.label;
    const detail = document.createElement('span');
    detail.textContent = url ? 'Перейти к оплате' : 'Скоро';
    element.append(label, detail);
    options.appendChild(element);
  });
  notice.hidden = available === methods.length;

  document.querySelectorAll('[data-payment-open]').forEach(button => {
    button.addEventListener('click', () => {
      trigger = button;
      dialog.showModal();
      document.body.classList.add('payment-open');
    });
  });
  document.querySelector('[data-payment-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled])')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('payment-open');
    if (trigger) trigger.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
