(() => {
  'use strict';
  const payments = [
    { label: 'Для России', url: 'https://monecle.com/buy/98935' },
    { label: 'Для Европы и Украины', url: 'https://www.paypal.com/ncp/payment/Z455DGGZ2KWR8' }
  ];
  const dialog = document.querySelector('.payment-dialog');
  const options = document.querySelector('.payment-options');
  const unavailable = document.querySelector('.payment-unavailable');
  const params = new URLSearchParams(window.location.search);
  const allowedParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

  payments.forEach(payment => {
    const url = new URL(payment.url);
    allowedParams.forEach(key => {
      if (params.has(key) && !url.searchParams.has(key)) url.searchParams.set(key, params.get(key));
    });
    const link = document.createElement('a');
    link.className = 'button';
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = payment.label;
    options.appendChild(link);
  });
  unavailable.hidden = payments.length > 0;
  document.querySelectorAll('[data-payment-open]').forEach(button => {
    button.addEventListener('click', () => dialog.showModal());
  });
  document.querySelector('[data-payment-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
