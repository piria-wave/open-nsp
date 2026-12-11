(() => {
  const incoming = new URLSearchParams(window.location.search);
  const attribution = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

  document.querySelectorAll('a[data-checkout]').forEach(link => {
    const checkout = new URL(link.href);
    for (const name of attribution) {
      const value = incoming.get(name);
      if (value && !checkout.searchParams.has(name)) checkout.searchParams.set(name, value);
    }
    link.href = checkout.href;
  });
})();
