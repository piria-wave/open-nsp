(() => {
  'use strict';
  const dialog = document.querySelector('.payment-dialog');
  const closeButton = dialog.querySelector('[data-dialog-close]');
  const services = [['monecle', 'Monecle'], ['paypal', 'PayPal']];
  const current = new URLSearchParams(location.search);
  const allowedParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  let opener;

  function renderPayments(tariffId) {
    const options = dialog.querySelector('.payment-options');
    const config = window.programPayments?.[tariffId] || {};
    options.replaceChildren();
    let available = 0;
    services.forEach(([service, label]) => {
      let url;
      try {
        url = new URL(config[service]);
        if (url.protocol !== 'https:') url = null;
      } catch { url = null; }
      const control = document.createElement(url ? 'a' : 'button');
      control.className = 'payment-method' + (service === 'paypal' ? ' paypal' : '');
      control.textContent = label;
      if (url) {
        allowedParams.forEach(key => {
          const value = current.get(key);
          if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
        });
        control.href = url.href;
        control.target = '_blank';
        control.rel = 'noopener noreferrer';
        available++;
      } else {
        control.type = 'button';
        control.disabled = true;
        control.dataset.paymentPlaceholder = '';
        control.setAttribute('aria-describedby', 'payment-status');
      }
      options.appendChild(control);
    });
    document.getElementById('payment-status').textContent = available
      ? 'Выберите способ оплаты.'
      : 'Оплата пока недоступна. Ссылки на оплату появятся здесь позже.';
  }

  document.querySelectorAll('[data-payment-open]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      const tariff = button.closest('.tariff');
      document.getElementById('payment-title').textContent = tariff.querySelector('h3').textContent;
      document.getElementById('payment-price').textContent = tariff.querySelector('.price').textContent;
      renderPayments(button.dataset.paymentOpen);
      opener = button;
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('dialog-open');
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not(:disabled), a[href]')];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
