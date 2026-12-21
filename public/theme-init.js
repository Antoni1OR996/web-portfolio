// Se ejecuta de forma síncrona en <head> para evitar el parpadeo de tema/idioma.
// Claves y valores deben coincidir con src/utils/storage.js, ThemeProvider y src/i18n.
(function () {
  var root = document.documentElement
  try {
    var theme = localStorage.getItem('portfolio-theme')
    root.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark')
    var lang = localStorage.getItem('portfolio-lang')
    if (lang === 'es' || lang === 'en') root.setAttribute('lang', lang)
  } catch {
    root.setAttribute('data-theme', 'dark')
  }
})()
