(() => {
  'use strict';
  const dialog = document.getElementById('registration-dialog');
  const close = document.getElementById('close-registration');
  let opener = null;
  document.querySelectorAll('[data-register]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      const withoutSensor = button.dataset.register === 'without-sensor';
      const format = withoutSensor ? 'Формат без датчика' : 'Формат с датчиком';
      document.getElementById('registration-format').textContent = format;
      document.querySelector('[name="comment"]').value = 'Марафон по глюкозе: ' + format.toLowerCase();
      document.getElementById('registration-description').textContent = 'Первый шаг для участия в марафоне Софии Андрияновой. Это регистрация в NSP, не оплата марафона. ' + (withoutSensor ? 'Участие и продукт оплачиваются отдельно.' : 'Участие, датчик и продукт оплачиваются отдельно.');
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('modal-open');
    });
  });
  close.addEventListener('click', () => dialog.close());
  let backdropDown = false;
  const outside = event => {
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  };
  dialog.addEventListener('pointerdown', event => { backdropDown = outside(event); });
  dialog.addEventListener('click', event => {
    if (backdropDown && outside(event)) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (opener) opener.focus({ preventScroll: true });
  });
})();
