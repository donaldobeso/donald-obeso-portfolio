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
    let nextX = 0;
    let nextY = 0;

    window.addEventListener(
      'pointermove',
      (event) => {
        if (!finePointer.matches || reducedMotion.matches) return;
        nextX = event.clientX;
        nextY = event.clientY;
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          const glow = document.querySelector('[data-cursor-glow]');
          if (!glow) return;
          glow.style.setProperty('--cursor-x', `${nextX}px`);
          glow.style.setProperty('--cursor-y', `${nextY}px`);
        });
      },
      { passive: true },
    );

    document.addEventListener('astro:after-swap', () => {
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      syncThemeButtons(getCurrentTheme());
    });

    document.addEventListener('astro:page-load', () => {
      syncThemeButtons(getCurrentTheme());
    });
  }

  syncThemeButtons(getCurrentTheme());
})();
