(function () {
  try {
    var scheme = localStorage.getItem("lichvietnam_scheme_v1");
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta && (scheme === "light" || scheme === "dark")) {
      meta.setAttribute("content", scheme);
    }
    var theme = localStorage.getItem("lichvietnam_theme_v1");
    if (
      theme === "giay-do" ||
      theme === "son-son" ||
      theme === "thuy-mac" ||
      theme === "pastel" ||
      theme === "dark-academia"
    ) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  } catch (e) {
    // Ignore storage access errors in restricted modes
  }
})();
