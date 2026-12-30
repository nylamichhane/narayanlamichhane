// Small interactions for the bilingual portfolio
(() => {
  const languageButton = document.getElementById("languageToggle");
  const themeButton = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  const menuButton = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const THEME_STORAGE_KEY = "theme";
  let currentLanguage = "en";
  let currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";

  function readSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {}
  }

  function updateThemeButton() {
    if (!themeButton || !themeLabel) return;
    const isDark = currentTheme === "dark";
    const labels = currentLanguage === "ne"
      ? { button: isDark ? "लाइट" : "डार्क", aria: isDark ? "लाइट मोडमा जानुहोस्" : "डार्क मोडमा जानुहोस्" }
      : { button: isDark ? "Light" : "Dark", aria: isDark ? "Switch to light mode" : "Switch to dark mode" };

    themeLabel.textContent = labels.button;
    themeButton.setAttribute("aria-label", labels.aria);
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.setAttribute("title", labels.aria);
  }

  function setTheme(theme, persist = false) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = currentTheme;
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", currentTheme === "dark" ? "#0b1623" : "#10243a");
    }
    if (persist) {
      saveTheme(currentTheme);
    }
    updateThemeButton();
  }

  function setLanguage(language) {
    currentLanguage = language;
    document.documentElement.lang = language === "ne" ? "ne" : "en";
    document.body.classList.toggle("nepali", language === "ne");
    document.querySelectorAll("[data-en][data-ne]").forEach((element) => {
      element.textContent = element.dataset[language];
    });
    languageButton.textContent = language === "en" ? "नेपाली" : "English";
    updateThemeButton();
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      setTheme(currentTheme === "dark" ? "light" : "dark", true);
    });
  }

  if (window.matchMedia) {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (event) => {
      if (!readSavedTheme()) {
        setTheme(event.matches ? "dark" : "light", false);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleSystemThemeChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleSystemThemeChange);
    }
  }

  languageButton.addEventListener("click", () => {
    setLanguage(currentLanguage === "en" ? "ne" : "en");
  });

  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  setTheme(currentTheme, false);
})();
