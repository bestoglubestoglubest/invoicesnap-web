'use strict';

(function () {
  var THEME_KEY = 'invoicesnap_theme_v1';
  var LANG_KEY = 'invoicesnap_lang_v1';
  var root = document.documentElement;

  var savedTheme = 'system';
  try {
    var rawTheme = localStorage.getItem(THEME_KEY);
    if (rawTheme === 'dark' || rawTheme === 'light' || rawTheme === 'system') {
      savedTheme = rawTheme;
    }
  } catch (_e) {
    savedTheme = 'system';
  }

  var resolvedTheme = savedTheme;
  if (savedTheme === 'system') {
    var prefersDark = false;
    try {
      prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (_e2) {
      prefersDark = false;
    }
    resolvedTheme = prefersDark ? 'dark' : 'light';
  }

  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-theme-pref', savedTheme);
  root.style.colorScheme = resolvedTheme;

  var savedLang = 'en';
  try {
    var rawLang = localStorage.getItem(LANG_KEY);
    if (rawLang === 'en' || rawLang === 'tr') {
      savedLang = rawLang;
    }
  } catch (_e3) {
    savedLang = 'en';
  }
  root.setAttribute('lang', savedLang);
})();
