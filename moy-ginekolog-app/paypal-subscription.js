(() => {
  'use strict';
  const config = window.gynecologistPayments;
  const dialog = document.getElementById('monthly-payment');
  const start = dialog.querySelector('[data-paypal-start]');
  const retry = dialog.querySelector('[data-paypal-retry]');
  const status = dialog.querySelector('.payment-status');
  const container = document.getElementById('paypal-subscription-buttons');
  let sdkPromise;
  let buttons;
  let busy = false;
  let ready = false;
  let approved = false;
  let authorizationFailed = false;
  let attempt = 0;

  function loadSdk() {
    if (window.paypal?.Buttons) return Promise.resolve(window.paypal);
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const url = new URL('https://www.paypal.com/sdk/js');
      url.search = new URLSearchParams({ 'client-id': config.paypalClientId, vault: 'true', intent: 'subscription', currency: 'EUR' });
      script.src = url.href;
      script.async = true;
      script.dataset.sdkIntegrationSource = 'button-factory';
      const timeout = setTimeout(() => finish(false), 20000);
      function finish(ok) {
        clearTimeout(timeout);
        script.onload = script.onerror = null;
        if (ok && window.paypal?.Buttons) resolve(window.paypal);
        else { script.remove(); reject(new Error('SDK unavailable')); }
      }
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      document.head.append(script);
    }).catch(error => { sdkPromise = undefined; throw error; });
    return sdkPromise;
  }

  function showError(error, phase) {
    if (approved) return;
    let response = error;
    const message = typeof error === 'string' ? error : error?.message;
    // PayPal wraps its JSON API response in an Error with a text prefix.
    try {
      if (message?.includes('{')) response = JSON.parse(message.slice(message.indexOf('{')));
    } catch { /* Preserve the generic message for unknown error formats. */ }
    authorizationFailed = response?.name === 'NOT_AUTHORIZED' || response?.code === 'NOT_AUTHORIZED';
    ready = false;
    container.hidden = true;
    retry.hidden = authorizationFailed;
    start.disabled = authorizationFailed;
    status.textContent = authorizationFailed
      ? 'PayPal не разрешил оформить подписку (NOT_AUTHORIZED). Сообщите продавцу или выберите Monecle.'
      : phase === 'loading'
        ? 'Не удалось загрузить PayPal. Повторите попытку или выберите Monecle.'
        : 'Не удалось завершить оформление. Если вы уже подтверждали подписку, проверьте её в PayPal перед повторной попыткой.';
  }

  async function showPaypal() {
    if (busy || ready || approved || authorizationFailed) return;
    busy = true;
    const current = ++attempt;
    let phase = 'loading';
    start.disabled = true;
    retry.hidden = true;
    status.textContent = 'Загружаем PayPal…';
    container.setAttribute('aria-busy', 'true');
    try {
      const paypal = await loadSdk();
      if (!dialog.open) { status.textContent = 'PayPal загружен. Выберите PayPal, чтобы продолжить.'; return; }
      phase = 'rendering';
      if (buttons) await buttons.close();
      container.replaceChildren();
      container.hidden = false;
      let failed = false;
      buttons = paypal.Buttons({
        style: { shape: 'rect', color: 'gold', layout: 'vertical', label: 'subscribe' },
        createSubscription(_data, actions) {
          phase = 'checkout';
          return actions.subscription.create({ plan_id: config.paypalPlan });
        },
        onApprove(data) {
          if (current !== attempt) return;
          approved = true;
          dialog.querySelector('.payment-actions').hidden = true;
          container.hidden = true;
          retry.hidden = true;
          status.textContent = 'PayPal подтвердил оформление подписки. Номер: ' + data.subscriptionID + '. Статус списаний проверьте в аккаунте PayPal.';
        },
        onCancel() {
          if (current === attempt && !approved) status.textContent = 'Оформление отменено. Вы можете вернуться к подписке позже.';
        },
        onError(error) {
          if (current !== attempt) return;
          failed = true;
          showError(error, phase);
        }
      });
      await buttons.render('#paypal-subscription-buttons');
      if (failed) return;
      ready = true;
      if (!approved) status.textContent = 'Подписка PayPal: 6 € в месяц с автоматическим продлением. Подтвердите условия в PayPal.';
    } catch (error) {
      showError(error, phase);
    } finally {
      busy = false;
      start.disabled = authorizationFailed;
      container.setAttribute('aria-busy', 'false');
    }
  }
  start.addEventListener('click', showPaypal);
  retry.addEventListener('click', showPaypal);
})();
