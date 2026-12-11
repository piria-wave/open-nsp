(() => {
  'use strict';
var form = document.getElementById('registrationForm');
    var success = document.getElementById('successScreen');
    var regionInput = document.getElementById('regionInput');
    var regionPanels = Array.prototype.slice.call(document.querySelectorAll('[data-region-panel]'));
    var phoneInput = document.getElementById('phone');
    var phoneFull = document.getElementById('phoneFull');
    var phoneCountry = document.getElementById('phoneCountry');
    var phoneError = document.getElementById('phoneError');
    var emailInput = document.getElementById('email');
    var emailError = document.getElementById('emailError');
    var citySuggestions = document.getElementById('citySuggestions');
    var emailSuggestions = document.getElementById('emailSuggestions');
    var countrySelect = document.getElementById('countrySelect');
    var submitError = document.getElementById('submitError');
    var pageUrl = document.getElementById('pageUrl');
    var userAgent = document.getElementById('userAgent');
    var birthDate = document.getElementById('birthDate');
    var birthDay = document.getElementById('birthDay');
    var birthMonth = document.getElementById('birthMonth');
    var birthYear = document.getElementById('birthYear');
    var galinaScriptUrl = 'https://script.google.com/macros/s/AKfycbx6zO23Qj4tUF-EWUDF5n7aiNmjpOY0R8cX-8V61lvVI-OahpZ7JuZdAHJsnEDYyX0/exec';
    var phonePlugin = null;
    var emailDomains = [
      'gmail.com', 'mail.ru', 'yandex.ru', 'ya.ru', 'bk.ru', 'inbox.ru', 'list.ru', 'internet.ru',
      'outlook.com', 'hotmail.com', 'icloud.com', 'ukr.net', 'i.ua', 'mail.kz', 'yandex.kz',
      'mail.uz', 'mail.am', 'gmx.com', 'zoho.com', 'proton.me'
    ];
    var cityOptionsByCountry = {
      ua: ['Киев', 'Харьков', 'Одесса', 'Днепр', 'Львов', 'Запорожье', 'Винница', 'Полтава', 'Черкассы', 'Ивано-Франковск', 'Черновцы', 'Ужгород'],
      ru: ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань', 'Краснодар', 'Ростов-на-Дону', 'Самара', 'Воронеж', 'Уфа', 'Пермь', 'Тюмень'],
      by: ['Минск', 'Гомель', 'Могилев', 'Витебск', 'Гродно', 'Брест', 'Бобруйск', 'Барановичи'],
      md: ['Кишинев', 'Бельцы', 'Орхей', 'Кагул', 'Унгены', 'Комрат', 'Сороки'],
      tr: ['Стамбул', 'Анкара', 'Измир', 'Анталья', 'Бурса', 'Аланья', 'Мерсин'],
      kz: ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе', 'Тараз', 'Павлодар'],
      ge: ['Тбилиси', 'Батуми', 'Кутаиси', 'Рустави', 'Гори', 'Зугдиди', 'Телави'],
      am: ['Ереван', 'Гюмри', 'Ванадзор', 'Вагаршапат', 'Абовян', 'Капан'],
      kg: ['Бишкек', 'Ош', 'Джалал-Абад', 'Каракол', 'Токмок', 'Нарын'],
      uz: ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана'],
      at: ['Вена', 'Грац', 'Линц', 'Зальцбург', 'Инсбрук'],
      be: ['Брюссель', 'Антверпен', 'Гент', 'Брюгге', 'Льеж'],
      bg: ['София', 'Пловдив', 'Варна', 'Бургас', 'Русе'],
      hu: ['Будапешт', 'Дебрецен', 'Сегед', 'Мишкольц', 'Печ'],
      de: ['Берлин', 'Гамбург', 'Мюнхен', 'Кельн', 'Франкфурт-на-Майне', 'Дюссельдорф', 'Штутгарт', 'Лейпциг'],
      gr: ['Афины', 'Салоники', 'Патры', 'Ираклион', 'Лариса'],
      dk: ['Копенгаген', 'Орхус', 'Оденсе', 'Ольборг', 'Эсбьерг'],
      ie: ['Дублин', 'Корк', 'Лимерик', 'Голуэй', 'Уотерфорд'],
      es: ['Мадрид', 'Барселона', 'Валенсия', 'Севилья', 'Малага', 'Аликанте'],
      it: ['Рим', 'Милан', 'Неаполь', 'Турин', 'Палермо', 'Болонья'],
      cy: ['Никосия', 'Лимасол', 'Ларнака', 'Пафос'],
      lv: ['Рига', 'Даугавпилс', 'Лиепая', 'Елгава', 'Юрмала'],
      lt: ['Вильнюс', 'Каунас', 'Клайпеда', 'Шяуляй', 'Паневежис'],
      lu: ['Люксембург', 'Эш-сюр-Альзетт', 'Дифферданж'],
      mt: ['Валлетта', 'Слима', 'Биркиркара', 'Моста'],
      nl: ['Амстердам', 'Роттердам', 'Гаага', 'Утрехт', 'Эйндховен'],
      pl: ['Варшава', 'Краков', 'Лодзь', 'Вроцлав', 'Познань', 'Гданьск'],
      pt: ['Лиссабон', 'Порту', 'Брага', 'Коимбра', 'Фару'],
      ro: ['Бухарест', 'Клуж-Напока', 'Тимишоара', 'Яссы', 'Констанца'],
      sk: ['Братислава', 'Кошице', 'Прешов', 'Жилина', 'Нитра'],
      si: ['Любляна', 'Марибор', 'Целе', 'Крань'],
      fi: ['Хельсинки', 'Эспоо', 'Тампере', 'Вантаа', 'Турку'],
      fr: ['Париж', 'Марсель', 'Лион', 'Тулуза', 'Ницца', 'Нант'],
      hr: ['Загреб', 'Сплит', 'Риека', 'Осиек', 'Задар'],
      cz: ['Прага', 'Брно', 'Острава', 'Пльзень', 'Либерец'],
      se: ['Стокгольм', 'Гетеборг', 'Мальме', 'Уппсала', 'Вестерос'],
      ee: ['Таллин', 'Тарту', 'Нарва', 'Пярну']
    };

    var urlParams = new URLSearchParams(window.location.search);
    var defaults = window.marathonRegistration || {};
    var referral = {
      sponsor: (urlParams.get('sponsor') || '').trim(),
      pool: (urlParams.get('referral_pool') || '').trim()
    };
    // An explicit link takes precedence over the partner's default attribution.
    if (!referral.sponsor && !referral.pool) {
      referral.sponsor = (defaults.sponsor || '').trim();
      referral.pool = referral.sponsor ? '' : (defaults.referralPool || '').trim();
    }
    var referralReady = Boolean(referral.sponsor || referral.pool);
    var fields = document.getElementById('registration-fields');
    var pending = document.getElementById('registration-pending');
    if (fields) fields.disabled = !referralReady;
    if (pending) pending.hidden = referralReady;
    if (form) form.dataset.ready = String(referralReady);
    if (pageUrl) {
      var cleanPageUrl = window.location.href;
      try {
        var cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('reg');
        cleanPageUrl = cleanUrl.toString();
      } catch (error) {}
      pageUrl.value = cleanPageUrl;
    }
    if (userAgent) userAgent.value = window.navigator.userAgent;
    if (urlParams.get('reg') === '2' && form) {
      form.dataset.googleScriptUrl = galinaScriptUrl;
    }

    if (birthDay && birthYear) {
      for (var day = 1; day <= 31; day += 1) {
        var dayOption = document.createElement('option');
        dayOption.value = String(day).padStart(2, '0');
        dayOption.textContent = day;
        birthDay.appendChild(dayOption);
      }
      var currentYear = new Date().getFullYear();
      for (var year = currentYear; year >= currentYear - 100; year -= 1) {
        var yearOption = document.createElement('option');
        yearOption.value = String(year);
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
        countryOrder: ['ge', 'ru', 'ua', 'by', 'md', 'tr', 'kz', 'am', 'kg', 'uz', 'de', 'pl', 'fr', 'it', 'es', 'cz', 'lt', 'lv', 'ee', 'at', 'be', 'bg', 'hu', 'gr', 'dk', 'ie', 'cy', 'lu', 'mt', 'nl', 'pt', 'ro', 'sk', 'si', 'fi', 'hr', 'se'],
        countryNameLocale: 'ru',
        geoIpLookup: function(callback) {
          fetch('https://ipapi.co/json/')
            .then(function(response) { return response.json(); })
            .then(function(data) { callback(data && data.country_code ? data.country_code : 'ge'); })
            .catch(function() { callback('ge'); });
        },
        loadUtils: function() {
          return import('./vendor/intl-tel-input/js/utils.js');
        }
      });
    }

    function setRegion(region) {
      if (regionInput) regionInput.value = region;
      regionPanels.forEach(function(panel) {
        var isActive = panel.dataset.regionPanel === region;
        panel.classList.toggle('is-active', isActive);
        Array.prototype.slice.call(panel.querySelectorAll('input, select, textarea')).forEach(function(field) {
          if (field.type !== 'hidden') field.disabled = !isActive;
        });
      });
    }

    function syncPhoneCountry() {
      if (!phonePlugin || !countrySelect || countrySelect.dataset.manual) return;
      var countryData = phonePlugin.getSelectedCountryData();
      if (!countryData || !countryData.iso2) return;
      var targetIso = countryData.iso2.toLowerCase();
      var match = Array.prototype.slice.call(countrySelect.options).find(function(option) {
        return option.dataset.iso2 === targetIso;
      });
      if (match) {
        countrySelect.value = match.value;
        setRegion(match.dataset.region || 'cis');
      }
      updateCitySuggestions(targetIso);
    }

    function getSelectedCountryIso() {
      if (!countrySelect || countrySelect.selectedIndex < 0) return '';
      var selected = countrySelect.options[countrySelect.selectedIndex];
      return selected && selected.dataset.iso2 ? selected.dataset.iso2 : '';
    }

    function updateCitySuggestions(iso2) {
      if (!citySuggestions) return;
      var cities = cityOptionsByCountry[iso2 || getSelectedCountryIso()] || [];
      var uniqueCities = cities.filter(function(city, index) {
        return cities.indexOf(city) === index;
      });
      citySuggestions.innerHTML = '';
      uniqueCities.forEach(function(city) {
        var option = document.createElement('option');
        option.value = city;
        citySuggestions.appendChild(option);
      });
    }

    setRegion(regionInput ? regionInput.value : 'cis');
    if (phonePlugin && phonePlugin.promise) phonePlugin.promise.then(syncPhoneCountry).catch(function() {});

    if (countrySelect) {
      countrySelect.addEventListener('change', function() {
        countrySelect.dataset.manual = 'true';
        var selected = countrySelect.options[countrySelect.selectedIndex];
        var region = selected && selected.dataset.region ? selected.dataset.region : 'cis';
        var iso2 = selected && selected.dataset.iso2 ? selected.dataset.iso2 : '';
        setRegion(region);
        if (iso2 && phonePlugin) phonePlugin.setCountry(iso2);
        updateCitySuggestions(iso2);
      });
    }
    updateCitySuggestions(getSelectedCountryIso());

    function encodeFormData(data) {
      return new URLSearchParams(data).toString();
    }

    function isValidEmail(input) {
      if (!input) return true;
      var email = input.value.trim();
      if (!email) return false;
      return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email);
    }

    function updateEmailSuggestions(event) {
      var input = event && event.target ? event.target : emailInput;
      if (!input || !emailSuggestions) return;
      var value = input.value.trim();
      var atIndex = value.indexOf('@');
      emailSuggestions.innerHTML = '';
      if (atIndex === -1) return;

      var localPart = value.slice(0, atIndex);
      var typedDomain = value.slice(atIndex + 1).toLowerCase();
      if (!localPart || localPart.indexOf(' ') !== -1) return;

      emailDomains.filter(function(domain) {
        return !typedDomain || domain.indexOf(typedDomain) === 0;
      }).slice(0, 8).forEach(function(domain) {
        var option = document.createElement('option');
        option.value = localPart + '@' + domain;
        emailSuggestions.appendChild(option);
      });
    }

    if (emailInput) {
      emailInput.addEventListener('input', updateEmailSuggestions);
      emailInput.addEventListener('blur', function() {
        emailInput.value = emailInput.value.trim();
      });
    }

    function updatePhoneFields() {
      return window.NspPhone.update(phoneInput, phonePlugin, countrySelect, phoneFull, phoneCountry);
    }

    function buildSubmissionData() {
      var data = new FormData(form);
      var sponsorCode = referral.sponsor;
      if (sponsorCode) {
        sponsorCode = sponsorCode.trim();
        if (sponsorCode) data.set('sponsor_code', sponsorCode);
      }
      var referralPoolToken = referral.pool;
      if (referralPoolToken) {
        referralPoolToken = referralPoolToken.trim();
        if (referralPoolToken) data.set('referral_pool', referralPoolToken);
      }

      if (regionInput && regionInput.value === 'eu') {
        if (birthDay && birthMonth && birthYear && birthDay.value && birthMonth.value && birthYear.value) {
          var birthDateValue = birthDay.value + '-' + birthMonth.value + '-' + birthYear.value;
          if (birthDate) birthDate.value = birthDateValue;
          data.set('birth_date', birthDateValue);
        }
        data.set('city', data.get('eu_city') || '');
      }
      return data;
    }

    function showSubmitError(message) {
      if (!submitError) return;
      submitError.textContent = message || 'Не получилось отправить заявку. Проверьте интернет-соединение и попробуйте ещё раз.';
      submitError.classList.add('is-visible');
    }

    if (form) {
      form.addEventListener('submit', function(event) {
        event.preventDefault();
        if (form.dataset.submitting === 'true') return;
        if (!referralReady) {
          if (pending) pending.hidden = false;
          return;
        }
        if (phoneError) phoneError.classList.remove('is-visible');
        if (emailError) emailError.classList.remove('is-visible');
        if (submitError) submitError.classList.remove('is-visible');

        if (!isValidEmail(emailInput)) {
          if (emailError) emailError.classList.add('is-visible');
          if (emailInput) emailInput.focus();
          return;
        }
        if (!updatePhoneFields()) {
          if (phoneError) phoneError.classList.add('is-visible');
          if (phoneInput) phoneInput.focus();
          return;
        }

        if (!form.reportValidity()) return;
        if (regionInput.value === 'eu') {
          var date = new Date(Number(birthYear.value), Number(birthMonth.value) - 1, Number(birthDay.value));
          if (date.getFullYear() !== Number(birthYear.value) || date.getMonth() !== Number(birthMonth.value) - 1 || date.getDate() !== Number(birthDay.value) || date > new Date()) {
            showSubmitError('Проверьте дату рождения.');
            birthDay.focus();
            return;
          }
        }

        var endpoint = form.dataset.googleScriptUrl;
        if (!endpoint) {
          showSubmitError('Форма почти готова: вставьте URL Google Apps Script в data-google-script-url.');
          return;
        }

        var button = form.querySelector('button[type="submit"]');
        var originalText = button ? button.textContent : '';
        if (button) {
          button.disabled = true;
          button.textContent = 'Отправляем заявку...';
        }
        form.dataset.submitting = 'true';

        var data = buildSubmissionData();
        fetch(endpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: encodeFormData(data)
        }).then(function(response) {
          if (response.type !== 'opaque' && !response.ok) throw new Error('Submission failed');
          form.classList.add('is-hidden');
          if (success) success.classList.add('is-visible');
          if (success) success.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }).catch(function() {
          showSubmitError();
        }).finally(function() {
          form.dataset.submitting = '';
          if (button) {
            button.disabled = false;
            button.textContent = originalText;
          }
        });
      });
    }
})();
