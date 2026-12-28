// Small interactions for the bilingual portfolio draft
(() => {
  const languageButton = document.getElementById("languageToggle");
  const menuButton = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  let currentLanguage = "en";

  function setLanguage(language) {
    currentLanguage = language;
    document.documentElement.lang = language === "ne" ? "ne" : "en";
    document.body.classList.toggle("nepali", language === "ne");
    document.querySelectorAll("[data-en][data-ne]").forEach((element) => {
      element.textContent = element.dataset[language];
    });
    languageButton.textContent = language === "en" ? "नेपाली" : "English";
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
})();
