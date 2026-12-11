(function (root) {
  'use strict';
  const schedule = [7, 10, 13, 16, 19, 21, 24].map((price, index) => ({
    date: '2026-10-' + (24 + index), price
  }));
  const formatter = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Tbilisi', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  function getOffer(now) {
    const parts = Object.fromEntries(formatter.formatToParts(now).map(part => [part.type, part.value]));
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    if (date < schedule[0].date) return { state: 'upcoming', price: null, date };
    const day = schedule.find(entry => entry.date === date);
    return day ? { state: 'launch', price: day.price, date } : { state: 'regular', price: 390, date };
  }

  function paymentUrl(destination, search) {
    const url = new URL(destination);
    const current = new URLSearchParams(search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(key => {
      const value = current.get(key);
      if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
    });
    return url;
  }

  const api = { schedule, getOffer, paymentUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.whiteLaunch = api;
})(typeof window !== 'undefined' ? window : globalThis);
