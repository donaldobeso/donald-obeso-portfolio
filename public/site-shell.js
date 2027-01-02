(function () {
  const THEME_STORAGE_KEY = 'portfolio-theme';

  function getCurrentTheme() {
    return document.documentElement.dataset.theme === 'light'
      ? 'light'
      : 'dark';
  }

  function syncThemeButtons(theme) {
    const isLight = theme === 'light';
    for (const button of document.querySelectorAll('[data-theme-toggle]')) {
      button.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode',
      );
      button.setAttribute('aria-pressed', String(isLight));
    }
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or privacy-mode failures.
    }
    syncThemeButtons(theme);
  }

  let revealObserver = null;

  function initScrollReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (targets.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      for (const el of targets) {
        el.classList.remove('reveal-pending');
        el.classList.add('reveal-in');
      }
      return;
    }

    const revealThreshold = window.innerHeight * 0.92;
    const pending = [];

    for (const el of targets) {
      el.classList.remove('reveal-in');
      const rect = el.getBoundingClientRect();
      if (rect.top <= revealThreshold) {
        el.classList.remove('reveal-pending');
        el.classList.add('reveal-in');
      } else {
        el.classList.add('reveal-pending');
        pending.push(el);
      }
    }

    if (pending.length === 0) return;

    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('reveal-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );

    for (const el of pending) {
      revealObserver.observe(el);
    }
  }

  if (!window.__portfolioNavBound) {
    window.__portfolioNavBound = true;

    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const toggle = event.target.closest('[data-theme-toggle]');
      if (toggle) {
        const next = getCurrentTheme() === 'light' ? 'dark' : 'light';
        setTheme(next);
      }
    });

    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let hasCursor = false;
    let nextX = 0;
    let nextY = 0;

    const applyCursorGlow = () => {
      if (!hasCursor || !finePointer.matches || reducedMotion.matches) return;
      const glow = document.querySelector('[data-cursor-glow]');
      if (!glow) return;
      glow.style.setProperty('--cursor-x', `${nextX}px`);
      glow.style.setProperty('--cursor-y', `${nextY}px`);
    };

    window.addEventListener(
      'pointermove',
      (event) => {
        if (!finePointer.matches || reducedMotion.matches) return;
        hasCursor = true;
        nextX = event.clientX;
        nextY = event.clientY;
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          applyCursorGlow();
        });
      },
      { passive: true },
    );

    document.addEventListener('astro:before-swap', () => {
      if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
      }
    });

    document.addEventListener('astro:after-swap', () => {
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      syncThemeButtons(getCurrentTheme());
      applyCursorGlow();
    });

    document.addEventListener('astro:page-load', () => {
      syncThemeButtons(getCurrentTheme());
      applyCursorGlow();
      initScrollReveals();
    });
  }

  syncThemeButtons(getCurrentTheme());
  initScrollReveals();
})();
