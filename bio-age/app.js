(function() {
  'use strict';

  var engine = window.BioAgeEngine;
  if (!engine) return;

  var stateKey = 'bioAgeQuizState';
  var unlockKey = 'bioAgeResultUnlocked';
  var state = {
    step: 0,
    profile: { age: '', height: '', weight: '', waist: '' },
    answers: {},
    safety: [],
    result: null
  };

  var quizStage = document.getElementById('quizStage');
  var gateStage = document.getElementById('gateStage');
  var resultStage = document.getElementById('resultStage');
  var quizForm = document.getElementById('quizForm');
  var quizQuestion = document.getElementById('quizQuestion');
  var quizError = document.getElementById('quizError');
  var quizBack = document.getElementById('quizBack');
  var quizNext = document.getElementById('quizNext');
  var progressLabel = document.getElementById('progressLabel');
  var progressPercent = document.getElementById('progressPercent');
  var progressBar = document.getElementById('progressBar');
  var topStatus = document.getElementById('topStatus');
  var gateSafetyAlerts = document.getElementById('gateSafetyAlerts');

  function track(name, parameters) {
    if (typeof window.gtag === 'function') window.gtag('event', name, parameters || {});
  }

  function loadState() {
    try {
      var saved = sessionStorage.getItem(stateKey);
      if (saved) state = Object.assign(state, JSON.parse(saved));
    } catch (error) {}
  }

  function saveState() {
    try { sessionStorage.setItem('bioAgeQuizState', JSON.stringify(state)); } catch (error) {}
  }

  function setStage(activeStage) {
    [quizStage, gateStage, resultStage].forEach(function(stage) {
      if (!stage) return;
      var active = stage === activeStage;
      stage.hidden = !active;
      stage.classList.toggle('stage--active', active);
    });
  }

  function focusStage(stage) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var heading = stage && stage.querySelector('h1, h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      window.setTimeout(function() { heading.focus({ preventScroll: true }); }, 280);
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderProfileStep() {
    quizQuestion.innerHTML = [
      '<p class="quiz-step-label">Исходные данные</p>',
      '<h2 class="quiz-question">Сначала укажите четыре показателя</h2>',
      '<p class="quiz-help">Талия необязательна. Все данные используются только для расчёта в вашем браузере.</p>',
      '<div class="data-grid">',
      '<label class="data-field">Возраст, лет<input id="profileAge" type="number" min="18" max="100" inputmode="numeric" value="' + escapeHtml(state.profile.age) + '" required /><span>От 18 до 100 лет</span></label>',
      '<label class="data-field">Рост, см<input id="profileHeight" type="number" min="130" max="220" inputmode="decimal" value="' + escapeHtml(state.profile.height) + '" required /><span>От 130 до 220 см</span></label>',
      '<label class="data-field">Вес, кг<input id="profileWeight" type="number" min="35" max="250" step="0.1" inputmode="decimal" value="' + escapeHtml(state.profile.weight) + '" required /><span>Можно указать десятые</span></label>',
      '<label class="data-field">Талия, см<input id="profileWaist" type="number" min="40" max="200" step="0.1" inputmode="decimal" value="' + escapeHtml(state.profile.waist) + '" /><span>Если известна</span></label>',
      '</div>'
    ].join('');
    quizBack.hidden = true;
    quizNext.textContent = 'Начать тест';
    progressLabel.textContent = 'Исходные данные';
    progressPercent.textContent = '0%';
    progressBar.style.width = '0%';
    topStatus.textContent = '15 вопросов · около 5 минут';
  }

  function renderQuestionStep(questionIndex) {
    var question = engine.QUESTIONS[questionIndex];
    var selected = state.answers[question.id];
    var options = question.options.map(function(option, index) {
      var meta = engine.OPTIONS[index];
      var checked = Number(selected) === meta.score ? ' checked' : '';
      return '<label class="answer-option"><input type="radio" name="quizAnswer" value="' + meta.score + '"' + checked + ' /><span class="answer-key">' + meta.key + '</span><span>' + escapeHtml(option) + '</span></label>';
    }).join('');
    quizQuestion.innerHTML = [
      '<p class="quiz-step-label">Вопрос ' + (questionIndex + 1) + ' из 15</p>',
      '<h2 class="quiz-question">' + escapeHtml(question.title) + '</h2>',
      question.note ? '<p class="quiz-help">' + escapeHtml(question.note) + '</p>' : '',
      '<div class="answer-list">' + options + '</div>'
    ].join('');
    quizBack.hidden = false;
    quizNext.textContent = questionIndex === engine.QUESTIONS.length - 1 ? 'К вопросу безопасности' : 'Дальше';
    updateProgress(questionIndex + 1);
  }

  function renderSafetyStep() {
    var items = [
      { value: 'chest_pain', text: 'боль или выраженный дискомфорт в груди' },
      { value: 'fainting', text: 'обморок или состояние, близкое к обмороку' },
      { value: 'breathlessness', text: 'выраженная одышка при небольшой нагрузке' },
      { value: 'none', text: 'ничего из перечисленного' }
    ];
    quizQuestion.innerHTML = [
      '<p class="quiz-step-label">Вопрос безопасности · без баллов</p>',
      '<h2 class="quiz-question">Есть ли у вас сейчас эти симптомы?</h2>',
      '<p class="quiz-help">Можно выбрать несколько вариантов. Этот ответ не влияет на возраст здоровья, но помогает вовремя показать важное предупреждение.</p>',
      '<div class="safety-list">',
      items.map(function(item) {
        var checked = state.safety.indexOf(item.value) >= 0 ? ' checked' : '';
        return '<label class="safety-option"><input type="checkbox" name="safetyAnswer" value="' + item.value + '"' + checked + ' /><span class="check-mark">✓</span><span>' + item.text + '</span></label>';
      }).join(''),
      '</div>'
    ].join('');
    quizBack.hidden = false;
    quizNext.textContent = 'Рассчитать результат';
    progressLabel.textContent = 'Финальный вопрос безопасности';
    progressPercent.textContent = '100%';
    progressBar.style.width = '100%';
    topStatus.textContent = 'Результат почти готов';
    var safetyInputs = quizQuestion.querySelectorAll('[name="safetyAnswer"]');
    safetyInputs.forEach(function(input) {
      input.addEventListener('change', function() {
        if (input.value === 'none' && input.checked) {
          safetyInputs.forEach(function(other) { if (other !== input) other.checked = false; });
        } else if (input.checked) {
          var noneInput = quizQuestion.querySelector('[value="none"]');
          if (noneInput) noneInput.checked = false;
        }
      });
    });
  }

  function updateProgress(answered) {
    var percent = Math.round((answered / 16) * 100);
    progressLabel.textContent = 'Вопрос ' + answered + ' из 15';
    progressPercent.textContent = percent + '%';
    progressBar.style.width = percent + '%';
    topStatus.textContent = 'Вопрос ' + answered + ' из 15';
  }

  function renderQuiz() {
    quizError.textContent = '';
    if (state.step === 0) renderProfileStep();
    else if (state.step <= engine.QUESTIONS.length) renderQuestionStep(state.step - 1);
    else renderSafetyStep();
  }

  function readProfile() {
    var age = document.getElementById('profileAge');
    var height = document.getElementById('profileHeight');
    var weight = document.getElementById('profileWeight');
    var waist = document.getElementById('profileWaist');
    var inputs = [age, height, weight];
    var valid = inputs.every(function(input) { return input && input.checkValidity(); });
    if (waist && waist.value && !waist.checkValidity()) valid = false;
    if (!valid) {
      quizError.textContent = 'Проверьте возраст, рост и вес. Талия может остаться пустой.';
      var invalid = [age, height, weight, waist].find(function(input) { return input && !input.checkValidity(); });
      if (invalid) invalid.focus();
      return false;
    }
    state.profile = { age: age.value, height: height.value, weight: weight.value, waist: waist.value };
    return true;
  }

  function readQuestionAnswer() {
    var checked = quizQuestion.querySelector('[name="quizAnswer"]:checked');
    if (!checked) {
      quizError.textContent = 'Выберите один подходящий вариант.';
      return false;
    }
    var question = engine.QUESTIONS[state.step - 1];
    state.answers[question.id] = Number(checked.value);
    return true;
  }

  function readSafetyAnswer() {
    var checked = Array.from(quizQuestion.querySelectorAll('[name="safetyAnswer"]:checked')).map(function(input) { return input.value; });
    if (!checked.length) {
      quizError.textContent = 'Выберите симптомы или вариант «ничего из перечисленного».';
      return false;
    }
    state.safety = checked.indexOf('none') >= 0 ? [] : checked;
    return true;
  }

  function finishQuiz() {
    state.result = engine.buildResult({
      age: state.profile.age,
      height: state.profile.height,
      weight: state.profile.weight,
      waist: state.profile.waist,
      answers: state.answers,
      safety: state.safety
    });
    saveState();
    showGateStage();
    track('quiz_complete', { quiz_name: 'bio_age', has_safety_alert: state.result.alerts.length > 0 });
  }

  if (quizForm) {
    quizForm.addEventListener('submit', function(event) {
      event.preventDefault();
      quizError.textContent = '';
      if (state.step === 0) {
        if (!readProfile()) return;
        state.step = 1;
        track('quiz_start', { quiz_name: 'bio_age' });
      } else if (state.step <= engine.QUESTIONS.length) {
        if (!readQuestionAnswer()) return;
        state.step += 1;
      } else {
        if (!readSafetyAnswer()) return;
        finishQuiz();
        return;
      }
      saveState();
      renderQuiz();
      var firstControl = quizQuestion.querySelector('input');
      if (firstControl) firstControl.focus();
    });
  }

  if (quizBack) {
    quizBack.addEventListener('click', function() {
      if (state.step > 0) state.step -= 1;
      saveState();
      renderQuiz();
    });
  }

  function renderAlerts(target, alerts) {
    if (!target) return;
    target.innerHTML = '';
    if (!alerts || !alerts.length) {
      target.hidden = true;
      return;
    }
    alerts.forEach(function(alert) {
      var message = document.createElement('div');
      message.className = 'alert-message' + (alert.level === 'urgent' ? ' alert-message--urgent' : '');
      message.textContent = alert.text;
      target.appendChild(message);
    });
    target.hidden = false;
  }

  function showGateStage() {
    if (!state.result) return;
    setStage(gateStage);
    renderAlerts(gateSafetyAlerts, state.result.alerts);
    topStatus.textContent = 'Расчёт готов · осталось отправить заявку';
    focusStage(gateStage);
  }

  function resultLead(result) {
    if (result.variant === 'younger') {
      return 'Ваш возраст здоровья на ' + Math.abs(result.delta) + ' ' + pluralYears(Math.abs(result.delta)) + ' меньше паспортного. У вас есть факторы, поддерживающие здоровье и функциональную молодость.';
    }
    if (result.variant === 'equal') {
      return 'Ваш возраст здоровья близок к паспортному. Это хороший базовый результат, при этом отдельные направления уже требуют внимания.';
    }
    return 'Ваш возраст здоровья на ' + result.delta + ' ' + pluralYears(result.delta) + ' больше паспортного. Это не диагноз: результат показывает сочетание факторов, значительная часть которых поддаётся коррекции.';
  }

  function pluralYears(number) {
    var mod10 = number % 10;
    var mod100 = number % 100;
    if (mod10 === 1 && mod100 !== 11) return 'год';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'года';
    return 'лет';
  }

  function fillList(targetId, items, property) {
    var list = document.getElementById(targetId);
    if (!list) return;
    list.innerHTML = '';
    items.forEach(function(item) {
      var li = document.createElement('li');
      li.textContent = item[property];
      list.appendChild(li);
    });
  }

  function showResultStage() {
    if (!state.result) return;
    var result = state.result;
    setStage(resultStage);
    document.getElementById('healthAge').textContent = result.healthAge;
    document.getElementById('passportAge').textContent = result.age;
    document.getElementById('resultScore').textContent = result.score;
    document.getElementById('resultLead').textContent = resultLead(result);
    document.getElementById('resultBmi').textContent = String(result.bmi).replace('.', ',');
    document.getElementById('resultBmiText').textContent = result.bmiAssessment.text;
    document.getElementById('resultWaistValue').textContent = result.waist === null ? 'Не указана' : result.waist + ' см';
    document.getElementById('resultWaistText').textContent = (result.waistAssessment.percent !== null ? result.waistAssessment.percent + '% роста · ' : '') + result.waistAssessment.text;
    document.getElementById('firstStepText').textContent = result.firstStep;
    fillList('strengthsList', result.strengths, 'strength');
    fillList('zonesList', result.zones, 'zone');
    renderAlerts(document.getElementById('resultAlerts'), result.alerts);
    topStatus.textContent = 'Персональная расшифровка';
    focusStage(resultStage);
    track('result_view', { quiz_name: 'bio_age', result_variant: result.variant });
  }

  /* Registration form */
  var registrationForm = document.getElementById('registrationForm');
  var registrationSubmit = document.getElementById('registrationSubmit');
  var submitError = document.getElementById('submitError');
  var regionInput = document.getElementById('regionInput');
  var countrySelect = document.getElementById('countrySelect');
  var regionPanels = Array.from(document.querySelectorAll('[data-region-panel]'));
  var phoneInput = document.getElementById('phone');
  var phoneFull = document.getElementById('phoneFull');
  var phoneCountry = document.getElementById('phoneCountry');
  var phoneError = document.getElementById('phoneError');
  var emailInput = document.getElementById('email');
  var emailError = document.getElementById('emailError');
  var citySuggestions = document.getElementById('citySuggestions');
  var emailSuggestions = document.getElementById('emailSuggestions');
  var birthDay = document.getElementById('birthDay');
  var birthMonth = document.getElementById('birthMonth');
  var birthYear = document.getElementById('birthYear');
  var birthDate = document.getElementById('birthDate');
  var pageUrl = document.getElementById('pageUrl');
  var userAgent = document.getElementById('userAgent');
  var phonePlugin = null;
  var galinaScriptUrl = 'https://script.google.com/macros/s/AKfycbx6zO23Qj4tUF-EWUDF5n7aiNmjpOY0R8cX-8V61lvVI-OahpZ7JuZdAHJsnEDYyX0/exec';
  var urlParams = new URLSearchParams(window.location.search);

  var emailDomains = ['gmail.com', 'mail.ru', 'yandex.ru', 'ya.ru', 'bk.ru', 'inbox.ru', 'list.ru', 'outlook.com', 'hotmail.com', 'icloud.com', 'ukr.net', 'i.ua', 'mail.kz', 'gmx.com', 'proton.me'];
  var cityOptionsByCountry = {
    ua: ['Киев', 'Харьков', 'Одесса', 'Днепр', 'Львов', 'Запорожье', 'Винница'],
    ru: ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань', 'Краснодар', 'Ростов-на-Дону'],
    by: ['Минск', 'Гомель', 'Могилев', 'Витебск', 'Гродно', 'Брест'],
    md: ['Кишинев', 'Бельцы', 'Орхей', 'Кагул'],
    tr: ['Стамбул', 'Анкара', 'Измир', 'Анталья', 'Бурса'],
    kz: ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе'],
    ge: ['Тбилиси', 'Батуми', 'Кутаиси', 'Рустави', 'Гори'],
    am: ['Ереван', 'Гюмри', 'Ванадзор'],
    kg: ['Бишкек', 'Ош', 'Джалал-Абад'],
    uz: ['Ташкент', 'Самарканд', 'Бухара', 'Наманган'],
    de: ['Берлин', 'Гамбург', 'Мюнхен', 'Кельн', 'Франкфурт-на-Майне'],
    fr: ['Париж', 'Марсель', 'Лион', 'Тулуза', 'Ницца'],
    es: ['Мадрид', 'Барселона', 'Валенсия', 'Севилья', 'Малага'],
    it: ['Рим', 'Милан', 'Неаполь', 'Турин', 'Болонья'],
    pl: ['Варшава', 'Краков', 'Лодзь', 'Вроцлав', 'Познань'],
    at: ['Вена', 'Грац', 'Линц', 'Зальцбург'],
    be: ['Брюссель', 'Антверпен', 'Гент', 'Брюгге'],
    bg: ['София', 'Пловдив', 'Варна', 'Бургас'],
    hu: ['Будапешт', 'Дебрецен', 'Сегед'],
    gr: ['Афины', 'Салоники', 'Патры'],
    dk: ['Копенгаген', 'Орхус', 'Оденсе'],
    ie: ['Дублин', 'Корк', 'Голуэй'],
    cy: ['Никосия', 'Лимасол', 'Ларнака'],
    lv: ['Рига', 'Даугавпилс', 'Лиепая'],
    lt: ['Вильнюс', 'Каунас', 'Клайпеда'],
    nl: ['Амстердам', 'Роттердам', 'Гаага', 'Утрехт'],
    pt: ['Лиссабон', 'Порту', 'Брага'],
    ro: ['Бухарест', 'Клуж-Напока', 'Тимишоара'],
    sk: ['Братислава', 'Кошице', 'Прешов'],
    fi: ['Хельсинки', 'Эспоо', 'Тампере'],
    cz: ['Прага', 'Брно', 'Острава'],
    se: ['Стокгольм', 'Гетеборг', 'Мальме'],
    ee: ['Таллин', 'Тарту', 'Нарва']
  };

  function setRegion(region) {
    if (regionInput) regionInput.value = region;
    regionPanels.forEach(function(panel) {
      var active = panel.dataset.regionPanel === region;
      panel.classList.toggle('region-panel--active', active);
      panel.querySelectorAll('input, select, textarea').forEach(function(field) {
        if (field.type !== 'hidden') field.disabled = !active;
      });
    });
  }

  function selectedIso() {
    if (!countrySelect || countrySelect.selectedIndex < 0) return '';
    return countrySelect.options[countrySelect.selectedIndex].dataset.iso2 || '';
  }

  function updateCitySuggestions(iso2) {
    if (!citySuggestions) return;
    citySuggestions.innerHTML = '';
    (cityOptionsByCountry[iso2 || selectedIso()] || []).forEach(function(city) {
      var option = document.createElement('option');
      option.value = city;
      citySuggestions.appendChild(option);
    });
  }

  function syncPhoneCountry() {
    if (!phonePlugin || !countrySelect || countrySelect.dataset.manual) return;
    var countryData = phonePlugin.getSelectedCountryData();
    if (!countryData || !countryData.iso2) return;
    var match = Array.from(countrySelect.options).find(function(option) { return option.dataset.iso2 === countryData.iso2.toLowerCase(); });
    if (match) {
      countrySelect.value = match.value;
      setRegion(match.dataset.region || 'cis');
      updateCitySuggestions(match.dataset.iso2 || '');
    }
  }

  if (birthDay && birthYear) {
    for (var day = 1; day <= 31; day += 1) {
      var dayOption = document.createElement('option');
      dayOption.value = String(day).padStart(2, '0');
      dayOption.textContent = day;
      birthDay.appendChild(dayOption);
    }
    var currentYear = new Date().getFullYear();
    for (var year = currentYear - 18; year >= currentYear - 100; year -= 1) {
      var yearOption = document.createElement('option');
      yearOption.value = year;
      yearOption.textContent = year;
      birthYear.appendChild(yearOption);
    }
  }

  if (phoneInput && window.intlTelInput) {
    phonePlugin = window.intlTelInput(phoneInput, {
      initialCountry: 'auto',
      separateDialCode: true,
      autoPlaceholder: 'aggressive',
      placeholderNumberType: 'MOBILE',
      countryOrder: ['ge', 'ru', 'ua', 'by', 'md', 'tr', 'kz', 'am', 'kg', 'uz', 'de', 'pl', 'fr', 'it', 'es', 'cz', 'lt', 'lv', 'ee'],
      countryNameLocale: 'ru',
      geoIpLookup: function(callback) {
        fetch('https://ipapi.co/json/').then(function(response) { return response.json(); }).then(function(data) {
          callback(data && data.country_code ? data.country_code : 'ge');
        }).catch(function() { callback('ge'); });
      },
      loadUtils: function() { return import('./vendor/intl-tel-input/js/utils.js'); }
    });
    if (phonePlugin.promise) phonePlugin.promise.then(syncPhoneCountry).catch(function() {});
  }

  if (countrySelect) {
    countrySelect.addEventListener('change', function() {
      countrySelect.dataset.manual = 'true';
      var option = countrySelect.options[countrySelect.selectedIndex];
      setRegion(option.dataset.region || 'cis');
      if (phonePlugin && option.dataset.iso2) phonePlugin.setCountry(option.dataset.iso2);
      updateCitySuggestions(option.dataset.iso2 || '');
    });
  }

  function updateEmailSuggestions() {
    if (!emailInput || !emailSuggestions) return;
    var value = emailInput.value.trim();
    var at = value.indexOf('@');
    emailSuggestions.innerHTML = '';
    if (at < 1) return;
    var local = value.slice(0, at);
    var query = value.slice(at + 1).toLowerCase();
    emailDomains.filter(function(domain) { return domain.indexOf(query) === 0; }).slice(0, 6).forEach(function(domain) {
      var option = document.createElement('option');
      option.value = local + '@' + domain;
      emailSuggestions.appendChild(option);
    });
  }
  if (emailInput) emailInput.addEventListener('input', updateEmailSuggestions);

  if (pageUrl) {
    var cleanPageUrl = window.location.href;
    try {
      var cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('reg');
      cleanPageUrl = cleanUrl.toString();
    } catch (error) {}
    pageUrl.value = cleanPageUrl;
  }
  if (userAgent) userAgent.value = navigator.userAgent;
  if (urlParams.get('reg') === '2' && registrationForm) registrationForm.dataset.googleScriptUrl = galinaScriptUrl;
  setRegion('cis');

  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function(name) {
    var value = urlParams.get(name);
    if (!value || !registrationForm) return;
    var field = registrationForm.querySelector('[name="' + name + '"]');
    if (!field) {
      field = document.createElement('input');
      field.type = 'hidden';
      field.name = name;
      registrationForm.appendChild(field);
    }
    field.value = value;
  });

  function updatePhoneFields() {
    return window.NspPhone.update(phoneInput, phonePlugin, countrySelect, phoneFull, phoneCountry);
  }

  function encodeFormData(data) {
    var params = new URLSearchParams();
    data.forEach(function(value, key) { params.append(key, String(value)); });
    return params.toString();
  }

  function buildSubmissionData() {
    var data = new FormData(registrationForm);
    var sponsorCode = urlParams.get('sponsor');
    if (sponsorCode) {
      sponsorCode = sponsorCode.trim();
      if (sponsorCode) data.set('sponsor_code', sponsorCode);
    }
    var referralPoolToken = urlParams.get('referral_pool');
    if (referralPoolToken) {
      referralPoolToken = referralPoolToken.trim();
      if (referralPoolToken) data.set('referral_pool', referralPoolToken);
    }
    if (regionInput.value === 'eu') {
      var birthDateValue = birthDay.value + '-' + birthMonth.value + '-' + birthYear.value;
      birthDate.value = birthDateValue;
      data.set('birth_date', birthDateValue);
      data.set('city', data.get('eu_city') || '');
      data.set('comment', 'Заявка после теста биологического возраста');
    }
    return data;
  }

  if (registrationForm) {
    registrationForm.addEventListener('submit', function(event) {
      event.preventDefault();
      submitError.classList.remove('is-visible');
      phoneError.classList.remove('is-visible');
      emailError.classList.remove('is-visible');
      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
      var phoneValid = updatePhoneFields();
      if (!emailValid) emailError.classList.add('is-visible');
      if (!phoneValid) phoneError.classList.add('is-visible');
      if (!registrationForm.checkValidity() || !emailValid || !phoneValid) {
        registrationForm.reportValidity();
        return;
      }
      var endpoint = registrationForm.dataset.googleScriptUrl;
      if (!endpoint) {
        submitError.textContent = 'Не настроен адрес отправки формы.';
        submitError.classList.add('is-visible');
        return;
      }
      registrationSubmit.disabled = true;
      registrationSubmit.textContent = 'Отправляем заявку…';
      document.body.classList.add('is-busy');
      var data = buildSubmissionData();
      fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: encodeFormData(data)
      }).then(function() {
        try { sessionStorage.setItem('bioAgeResultUnlocked', '1'); } catch (error) {}
        track('registration_submit', { form_name: 'bio_age_nsp' });
        showResultStage();
        document.dispatchEvent(new CustomEvent('nsp-registration-success', {
          detail: { form: registrationForm }
        }));
      }).catch(function() {
        submitError.textContent = 'Не получилось отправить заявку. Проверьте интернет и попробуйте ещё раз.';
        submitError.classList.add('is-visible');
      }).finally(function() {
        registrationSubmit.disabled = false;
        registrationSubmit.textContent = 'Оставить заявку и увидеть результат';
        document.body.classList.remove('is-busy');
      });
    });
  }

  /* Consent */
  var consentBanner = document.querySelector('[data-cookie-consent]');
  var consentKey = 'analyticsConsentBioAge';
  function consentValue() { try { return localStorage.getItem(consentKey); } catch (error) { return null; } }
  function setConsent(value) { try { localStorage.setItem(consentKey, value); } catch (error) {} }
  if (consentBanner && !consentValue()) consentBanner.classList.add('is-visible');
  var acceptConsent = document.querySelector('[data-cookie-accept]');
  var declineConsent = document.querySelector('[data-cookie-decline]');
  if (acceptConsent) acceptConsent.addEventListener('click', function() { setConsent('accepted'); consentBanner.classList.remove('is-visible'); if (window.loadAnalytics) window.loadAnalytics(); });
  if (declineConsent) declineConsent.addEventListener('click', function() { setConsent('declined'); consentBanner.classList.remove('is-visible'); });

  loadState();
  var unlocked = false;
  try { unlocked = sessionStorage.getItem(unlockKey) === '1'; } catch (error) {}
  if (state.result && unlocked) showResultStage();
  else if (state.result) showGateStage();
  else {
    setStage(quizStage);
    renderQuiz();
  }
})();
