(function initTheme() {
  var STORAGE_KEY = 'ciphers:theme';
  var resolved = 'dark';
  var metaValue = 'dark light';

  try {
    var stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      resolved = stored;
      metaValue = stored;
    } else if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: light)').matches
    ) {
      resolved = 'light';
      metaValue = 'dark light';
    }
  } catch (_) {
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: light)').matches
    ) {
      resolved = 'light';
    }
  }

  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', metaValue);
  }
  document.documentElement.setAttribute('data-theme', resolved);
})();
