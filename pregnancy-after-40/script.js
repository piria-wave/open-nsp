(() => {
  'use strict';
  const paymentDialog = document.querySelector('.payment-dialog');
  const reviewDialog = document.querySelector('.review-dialog');
  const openers = new WeakMap();
  const services = [['monecle', 'Для России'], ['paypal', 'Для Европы и Украины']];
  const current = new URLSearchParams(location.search);
  const allowedParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

  function openDialog(dialog, opener) {
    openers.set(dialog, opener);
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
  }

  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-dialog-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
      openers.get(dialog)?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('button, a[href]')].filter(el => !el.disabled && el.getClientRects().length);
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
  });

  document.querySelectorAll('[data-payment-open]').forEach(button => {
    button.addEventListener('click', () => {
      const options = paymentDialog.querySelector('.payment-options');
      options.replaceChildren();
      const config = window.programPayments?.personal || {};
      services.forEach(([service, label]) => {
        if (!config[service]) return;
        let url;
        try {
          url = new URL(config[service]);
          if (url.protocol !== 'https:') return;
        } catch { return; }
        const defaults = {
          utm_source: 'landing', utm_medium: 'site',
          utm_campaign: 'pregnancy_after_40', utm_content: 'personal_' + service
        };
        allowedParams.forEach(key => {
          const value = current.get(key) || defaults[key];
          if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
        });
        const link = document.createElement('a');
        link.className = 'button';
        link.href = url.href;
        link.textContent = label;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        options.appendChild(link);
      });
      const status = paymentDialog.querySelector('.payment-status');
      status.hidden = options.children.length === services.length;
      status.textContent = options.children.length ? 'Другие способы оплаты пока недоступны.' : 'Оплата пока недоступна.';
      openDialog(paymentDialog, button);
    });
  });

  document.querySelectorAll('[data-review-open]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const image = reviewDialog.querySelector('img');
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      document.getElementById('review-title').textContent = link.closest('figure').querySelector('h3').textContent;
      openDialog(reviewDialog, link);
      reviewDialog.querySelector('.review-image-wrap').scrollTop = 0;
    });
  });

  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      document.querySelector('.mobile-cta').classList.toggle('is-hidden', visible.size > 0);
    });
    observer.observe(document.querySelector('.hero'));
    observer.observe(document.getElementById('offer'));
  }
})();
