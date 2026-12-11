(() => {
  'use strict';
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      document.querySelector('.mobile-cta').classList.toggle('is-hidden', visible.size > 0);
    });
    observer.observe(document.querySelector('.hero'));
    observer.observe(document.getElementById('tariffs'));
  }
})();
