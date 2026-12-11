(() => {
  'use strict';
  const intro = document.getElementById('start');
  const letter = document.getElementById('letter');
  const openLink = document.querySelector('[data-letter-open]');
  const checkout = document.querySelector('[data-checkout]');
  const paymentDialog = document.getElementById('payment');
  const paymentClose = paymentDialog.querySelector('[data-payment-close]');
  const paymentLinks = [...paymentDialog.querySelectorAll('[data-payment-method]')];
  const destinations = paymentLinks.map(link => link.href);
  const { getOffer, paymentUrl } = window.whiteLaunch;
  let priceTimer;

  function syncView(focus) {
    const opened = location.hash === '#letter';
    if (!opened && paymentDialog.open) paymentDialog.close();
    intro.hidden = opened;
    letter.hidden = !opened;
    if (focus) {
      (opened ? document.getElementById('letter-title') : openLink).focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  document.querySelectorAll('[data-letter-open], [data-letter-close]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', link.getAttribute('href'));
      syncView(true);
    });
  });
  window.addEventListener('popstate', () => syncView(true));
  window.addEventListener('hashchange', () => syncView(true));

  function updatePrice() {
    const offer = getOffer(new Date());
    const regular = offer.state === 'regular';
    const upcoming = offer.state === 'upcoming';
    document.querySelector('[data-current-price]').textContent = upcoming ? '—' : `${offer.price} €`;
    document.querySelector('[data-payment-price]').textContent = upcoming ? '—' : `${offer.price} €`;
    document.querySelector('[data-offer-status]').textContent = regular
      ? 'Запуск завершён. Обычная цена'
      : upcoming ? 'Запуск начнётся 24 октября' : 'Цена запуска';
    document.querySelector('[data-price-caption]').textContent = upcoming ? '2026 год' : 'Сегодня';
    document.querySelector('.offer-copy').innerHTML = regular
      ? 'Семь дней запуска завершились. Теперь программа доступна по обычной цене — <strong>390 €</strong>.'
      : 'Через семь дней карета превратится в тыкву — и цена станет обычной: <strong>390 €</strong>.';
    checkout.firstChild.textContent = regular ? 'Перейти к программе ' : 'Использовать шанс ';
    if (upcoming) {
      checkout.removeAttribute('href');
      checkout.setAttribute('aria-disabled', 'true');
      checkout.tabIndex = -1;
    } else {
      checkout.setAttribute('href', '#payment');
      checkout.removeAttribute('aria-disabled');
      checkout.removeAttribute('tabindex');
    }
    paymentLinks.forEach((link, index) => {
      link.href = paymentUrl(destinations[index], location.search).href;
    });
    document.querySelectorAll('.price-schedule li').forEach(row => {
      const isCurrent = offer.state === 'launch' && row.dataset.date === offer.date;
      row.classList.toggle('is-current', isCurrent);
      row.classList.toggle('is-past', row.dataset.date < offer.date);
      row.querySelector('.day-status').textContent = isCurrent ? 'Сегодня' : '';
      if (isCurrent) row.setAttribute('aria-current', 'date');
      else row.removeAttribute('aria-current');
    });
    clearTimeout(priceTimer);
    // Tbilisi stays at UTC+4; schedule the next local midnight even if the letter is closed.
    const nextMidnight = Date.parse(offer.date + 'T00:00:00+04:00') + 86400000;
    priceTimer = setTimeout(updatePrice, Math.max(1, nextMidnight - Date.now()));
  }

  window.addEventListener('focus', updatePrice);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updatePrice();
  });
  checkout.addEventListener('click', event => {
    event.preventDefault();
    updatePrice();
    if (checkout.getAttribute('aria-disabled') === 'true') return;
    paymentDialog.showModal();
    paymentDialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
  });
  paymentClose.addEventListener('click', () => paymentDialog.close());
  paymentDialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    (letter.hidden ? openLink : checkout).focus({ preventScroll: true });
  });
  paymentDialog.addEventListener('click', event => {
    if (event.target !== paymentDialog) return;
    const rect = paymentDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) paymentDialog.close();
  });
  paymentDialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...paymentDialog.querySelectorAll('button, a[href]')];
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
  syncView(false);
  updatePrice();
})();
