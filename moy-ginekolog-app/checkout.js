(() => {
  'use strict';
  const config = window.gynecologistPayments;

  function bindDialog(id, openSelector, closeSelector) {
    const dialog = document.getElementById(id);
    let opener;
    document.querySelectorAll(openSelector).forEach(button => {
      button.addEventListener('click', () => {
        opener = button;
        dialog.showModal();
        document.body.classList.add('dialog-open');
      });
    });
    dialog.querySelector(closeSelector).addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-open');
      opener?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }

  document.querySelector('[data-monecle]').href = config.monecle;
  bindDialog('monthly-payment', '[data-payment-open]', '[data-payment-close]');

  for (const tier of ['halfyear', 'year']) {
    document.querySelector(`[data-${tier}-monecle]`).href = config[tier].monecle;
    document.querySelector(`[data-${tier}-paypal]`).href = config[tier].paypal;
    bindDialog(`${tier}-payment`, `[data-${tier}-open]`, `[data-${tier}-close]`);
  }
})();
