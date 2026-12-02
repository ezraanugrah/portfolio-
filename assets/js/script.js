// Theme switcher (footer buttons). The choice is saved so every page opens
// in the same theme; a small script in each page's <head> loads it early.
const THEME_KEY = "portfolio-theme";

function applyTheme(themeFile) {
  document.querySelectorAll("[data-theme]").forEach((btn) => {
    btn.classList.toggle("active-theme", btn.getAttribute("data-theme") === themeFile);
  });
  document.getElementById("themeStylesheet").setAttribute("href", themeFile);
}

document.addEventListener("click", function (event) {
  if (event.target.hasAttribute && event.target.hasAttribute("data-theme")) {
    const themeFile = event.target.getAttribute("data-theme");
    applyTheme(themeFile);
    try {
      localStorage.setItem(THEME_KEY, themeFile);
    } catch (e) {
      // Storage can be blocked (private mode); switching still works.
    }
  }
});

// The page may have opened with a saved theme; highlight its button.
applyTheme(document.getElementById("themeStylesheet").getAttribute("href"));
