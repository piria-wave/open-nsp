(function(root) {
  'use strict';
  var dialCodes = {
    am: '374', at: '43', be: '32', bg: '359', by: '375', ca: '1', cy: '357', cz: '420',
    de: '49', dk: '45', ee: '372', es: '34', fi: '358', fr: '33', ge: '995', gr: '30',
    hr: '385', hu: '36', ie: '353', il: '972', it: '39', kg: '996', kz: '7', lt: '370',
    lu: '352', lv: '371', md: '373', mt: '356', nl: '31', no: '47', pl: '48', pt: '351',
    ro: '40', ru: '7', se: '46', si: '386', sk: '421', tr: '90', ua: '380', us: '1',
    uz: '998', gb: '44', ch: '41'
  };

  function normalize(raw, country) {
    raw = String(raw || '').trim();
    if (!raw || !/^\+?[\d\s().-]+$/.test(raw)) return '';
    var digits = raw.replace(/\D/g, '');
    if (raw.charAt(0) !== '+') {
      var dial = country.dialCode || dialCodes[country.iso2];
      if (!dial) return '';
      if (dial === '7') {
        if (digits.length === 11 && digits.charAt(0) === '8') digits = '7' + digits.slice(1);
        else if (digits.length === 10) digits = '7' + digits;
        else if (digits.length !== 11 || digits.charAt(0) !== '7') return '';
      } else {
        // National trunk zero is omitted internationally, except in Italy.
        if (country.iso2 !== 'it') digits = digits.replace(/^0+/, '');
        digits = dial + digits;
      }
    }
    if (!/^[1-9]\d{6,14}$/.test(digits)) return '';
    if (digits.charAt(0) === '7' && digits.length !== 11) return '';
    return '+' + digits;
  }

  function update(input, plugin, select, full, selectedCountry) {
    if (!input) return false;
    var country = {};
    var option = select && select.selectedOptions && select.selectedOptions[0];
    if (option) country.iso2 = option.dataset.iso2 || '';
    try {
      var data = plugin && plugin.getSelectedCountryData();
      if (data && data.iso2) country = data;
    } catch (error) {}
    var number = normalize(input.value, country);
    var valid = Boolean(number);
    try {
      // A loaded validator's rejection is authoritative; only missing/broken utils fall back.
      if (plugin && root.intlTelInput && root.intlTelInput.utils) {
        var result = plugin.isValidNumber();
        if (typeof result === 'boolean') {
          valid = result;
          if (valid) number = plugin.getNumber() || number;
        }
      }
    } catch (error) {}
    if (full) full.value = valid ? number : '';
    if (selectedCountry) selectedCountry.value = country.iso2 || '';
    return valid && /^\+[1-9]\d{6,14}$/.test(number);
  }

  function bind() {
    var input = document.getElementById('phone');
    if (!input) return;
    function clear() {
      var error = document.getElementById('phoneError');
      if (error) error.classList.remove('is-visible');
      input.removeAttribute('aria-invalid');
      input.setCustomValidity('');
    }
    input.addEventListener('input', clear);
    input.addEventListener('countrychange', clear);
    var select = document.getElementById('countrySelect');
    if (select) select.addEventListener('change', clear);
  }
  root.NspPhone = { update: update };
  document.addEventListener('DOMContentLoaded', bind);
})(window);
