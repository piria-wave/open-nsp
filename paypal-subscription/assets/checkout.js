(() => {
  'use strict';
  const planId = 'P-3EL20740DJ6216449NMEGWGY';
  const container = document.getElementById('payment-methods');
  const status = document.getElementById('status');
  const retry = document.getElementById('retry');
  const sdk = document.createElement('script');
  const loading = 'Загружаем кнопку PayPal…';
  let approved = false;
  let failed = false;

  function showError(message, canRetry = true) {
    if (approved || failed) return;
    failed = true;
    clearTimeout(timeout);
    container.hidden = true;
    status.textContent = message;
    retry.hidden = !canRetry;
    status.focus();
  }

  const loadError = 'Не удалось загрузить PayPal. Проверьте подключение и повторите попытку.';
  const checkoutError = 'Не удалось завершить оформление. Если вы уже подтвердили подписку, проверьте её статус в PayPal перед повторной попыткой.';
  function showCheckoutError(error) {
    const codes = [error?.name, error?.code, error?.message, typeof error === 'string' ? error : ''];
    if (codes.some(code => /\bNOT_AUTHORIZED\b/.test(code))) {
      showError('PayPal отклонил запрос на оформление этой подписки. Обратитесь к продавцу.', false);
    } else {
      showError(checkoutError);
    }
  }
  status.textContent = loading;
  const timeout = setTimeout(() => showError(loadError), 20000);
  retry.addEventListener('click', () => window.location.reload());

  // PayPal JS SDK v5: https://developer.paypal.com/subscriptions/multiple-buttons/
  sdk.src = 'https://www.paypal.com/sdk/js?client-id=BAAU-kT33XMj8mh8kZAlZ8KSz_VkP2j5agjZwSAyUrzAPBgXqV4lTO6qXxJ7CzYjHappxc112EVtYfpvDo&vault=true&intent=subscription&currency=EUR&components=buttons,funding-eligibility';
  sdk.dataset.sdkIntegrationSource = 'button-factory';
  sdk.onerror = () => showError(loadError);
  sdk.onload = async () => {
    if (failed) return;
    try {
      const paypal = window.paypal;
      const callbacks = {
        async createSubscription(_data, actions) {
          try {
            return await actions.subscription.create({ plan_id: planId });
          } catch (error) {
            showCheckoutError(error);
            throw error;
          }
        },
        onApprove(data) {
          if (!data?.subscriptionID) return showError(checkoutError);
          approved = true;
          clearTimeout(timeout);
          container.hidden = true;
          retry.hidden = true;
          status.textContent = 'Подписка подтверждена в PayPal. Номер подписки — ' + data.subscriptionID + '.';
          status.focus();
        },
        onCancel() {
          if (!approved && !failed) status.textContent = 'Оформление отменено. Вы можете выбрать способ оплаты ещё раз.';
        },
        onError: showCheckoutError
      };
      // PayPal decides eligibility for each buyer, including guest card checkout.
      // https://developer.paypal.com/docs/checkout/standard/customize/standalone-buttons/
      const renders = [];
      for (const [source, color, id] of [
        [paypal.FUNDING.CARD, 'black', 'card'],
        [paypal.FUNDING.PAYPAL, 'gold', 'paypal']
      ]) {
        const buttons = paypal.Buttons({
          ...callbacks, fundingSource: source,
          style: { shape: 'rect', color, layout: 'vertical', label: 'subscribe' }
        });
        if (!buttons.isEligible()) continue;
        const section = document.getElementById(id + '-method');
        section.hidden = false;
        renders.push(Promise.resolve(buttons.render('#' + id + '-button')).catch(error => {
          section.hidden = true;
          throw error;
        }));
      }
      if (!renders.length) {
        showError('Сейчас способы оплаты для этой подписки недоступны. Попробуйте позже.');
        return;
      }
      const rendered = await Promise.allSettled(renders);
      if (rendered.every(result => result.status === 'rejected')) return showError(loadError);
      clearTimeout(timeout);
      if (status.textContent === loading) status.textContent = '';
    } catch {
      showError(loadError);
    }
  };
  document.head.append(sdk);
})();
