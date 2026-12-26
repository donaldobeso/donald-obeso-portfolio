(function () {
  const STORAGE_KEY = 'portfolio-theme';

  function getSavedTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'light'
        ? 'light'
        : 'dark';
    } catch {
      return 'dark';
    }
  }

  function applyTheme(doc, theme) {
    doc.documentElement.dataset.theme = theme;
    doc.documentElement.style.colorScheme = theme;
  }

  applyTheme(document, getSavedTheme());

  if (!window.__portfolioThemeSwapBound) {
    window.__portfolioThemeSwapBound = true;
    document.addEventListener('astro:before-swap', (event) => {
      if (event.newDocument) {
        applyTheme(event.newDocument, getSavedTheme());
      }
    });
  }
})();
