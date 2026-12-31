// Interactions for Narayan Lamichhane's bilingual portfolio
(() => {
  const languageButton = document.getElementById("languageToggle");
  const themeButton = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  const menuButton = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const toastEl = document.getElementById("toast");
  const printProfileBtn = document.getElementById("printProfileBtn");
  const copyEmailBtn = document.getElementById("copyEmailBtn");

  const THEME_STORAGE_KEY = "theme";
  const LANG_STORAGE_KEY = "lang";
  let currentLanguage = readStorage(LANG_STORAGE_KEY) === "ne" ? "ne" : "en";
  let currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  let tenureUnit = "years";
  let savingsMode = "rd";
  let toastTimer = null;

  const nprFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {}
  }

  function formatNPR(amount) {
    const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
    const prefix = currentLanguage === "ne" ? "रू. " : "NPR ";
    return prefix + nprFormatter.format(rounded);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Theme handling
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
      writeStorage(THEME_STORAGE_KEY, currentTheme);
    }
    updateThemeButton();
  }

  // Language handling
  function setLanguage(language, persist = false) {
    currentLanguage = language === "ne" ? "ne" : "en";
    document.documentElement.lang = currentLanguage;
    document.body.classList.toggle("nepali", currentLanguage === "ne");
    document.title = currentLanguage === "ne"
      ? "नारायण लामिछाने | बैंकिङ तथा सहकारी क्षेत्रका पेशाकर्मी"
      : "Narayan Lamichhane | Banking & Cooperative Professional";

    document.querySelectorAll("[data-en][data-ne]").forEach((element) => {
      element.textContent = element.dataset[currentLanguage];
    });

    if (languageButton) {
      languageButton.textContent = currentLanguage === "en" ? "नेपाली" : "English";
      languageButton.setAttribute(
        "aria-label",
        currentLanguage === "en" ? "Switch language to Nepali" : "भाषा अंग्रेजीमा बदल्नुहोस्"
      );
    }

    if (persist) {
      writeStorage(LANG_STORAGE_KEY, currentLanguage);
    }

    updateThemeButton();
    updateTenureMarks();
    updateSavingsLabels();
    calculateEMI();
    calculateSavings();
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      setTheme(currentTheme === "dark" ? "light" : "dark", true);
    });
  }

  if (window.matchMedia) {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (event) => {
      if (!readStorage(THEME_STORAGE_KEY)) {
        setTheme(event.matches ? "dark" : "light", false);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleSystemThemeChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleSystemThemeChange);
    }
  }

  if (languageButton) {
    languageButton.addEventListener("click", () => {
      setLanguage(currentLanguage === "en" ? "ne" : "en", true);
    });
  }

  // Mobile menu
  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  // Print profile button
  if (printProfileBtn) {
    printProfileBtn.addEventListener("click", () => window.print());
  }

  // Copy email button
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "narayanlamichhane@rocketmail.com";
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (_) {}

      if (!copied) {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand("copy");
        } catch (_) {}
        document.body.removeChild(temp);
      }

      showToast(
        copied
          ? (currentLanguage === "ne" ? "इमेल कपी भयो!" : "Email copied to clipboard!")
          : email
      );
    });
  }

  // Interactive training inquiry links
  document.querySelectorAll(".training-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.dataset.topic || "Cooperative Training";
      const subject = encodeURIComponent(`Training Inquiry: ${topic}`);
      const body = encodeURIComponent(
        `Namaste Narayan Ji,\n\nWe would like to inquire about organizing a training session on "${topic}".\n\nOrganization:\nPreferred Date / Location:\nEstimated Participants:\n\nThank you.`
      );
      window.location.href = `mailto:narayanlamichhane@rocketmail.com?subject=${subject}&body=${body}`;
    });
  });

  // Scroll progress bar, sticky shadow, back-to-top button
  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) {
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 10);
    }
    if (backToTop) {
      backToTop.classList.toggle("show", scrollTop > 420);
    }
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Active nav highlighting & scroll reveal
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navAnchors.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));

    const revealItems = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    document.querySelectorAll(".reveal").forEach((item) => item.classList.add("visible"));
  }

  // Subtle highlight counter animation
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const counters = document.querySelectorAll(".counter");
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          const suffix = el.dataset.suffix || "";
          const start = performance.now();
          const duration = 700;
          function tick(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          obs.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  // Calculator tabs
  const tabEmi = document.getElementById("tabEmi");
  const tabSavings = document.getElementById("tabSavings");
  const panelEmi = document.getElementById("panelEmi");
  const panelSavings = document.getElementById("panelSavings");

  function switchCalcTab(tab) {
    const isEmi = tab === "emi";
    if (!tabEmi || !tabSavings || !panelEmi || !panelSavings) return;
    tabEmi.classList.toggle("active", isEmi);
    tabEmi.setAttribute("aria-selected", String(isEmi));
    tabSavings.classList.toggle("active", !isEmi);
    tabSavings.setAttribute("aria-selected", String(!isEmi));
    panelEmi.hidden = !isEmi;
    panelSavings.hidden = isEmi;
  }

  if (tabEmi) tabEmi.addEventListener("click", () => switchCalcTab("emi"));
  if (tabSavings) tabSavings.addEventListener("click", () => switchCalcTab("savings"));

  // Sync numeric input & range slider helper
  function syncPair(numEl, rangeEl, onChange) {
    if (!numEl || !rangeEl) return;
    numEl.addEventListener("input", () => {
      const val = parseFloat(numEl.value);
      if (Number.isFinite(val)) {
        rangeEl.value = String(Math.min(Math.max(val, parseFloat(rangeEl.min)), parseFloat(rangeEl.max)));
      }
      onChange();
    });
    rangeEl.addEventListener("input", () => {
      numEl.value = rangeEl.value;
      onChange();
    });
  }

  // Loan EMI Calculator
  const loanAmountEl = document.getElementById("loanAmount");
  const loanAmountRange = document.getElementById("loanAmountRange");
  const interestRateEl = document.getElementById("interestRate");
  const interestRateRange = document.getElementById("interestRateRange");
  const loanTenureEl = document.getElementById("loanTenure");
  const loanTenureRange = document.getElementById("loanTenureRange");
  const tenureRangeMarks = document.getElementById("tenureRangeMarks");
  const emiResult = document.getElementById("emiResult");
  const principalOut = document.getElementById("principalOut");
  const interestOut = document.getElementById("interestOut");
  const totalOut = document.getElementById("totalOut");
  const barPrincipal = document.getElementById("barPrincipal");
  const barInterest = document.getElementById("barInterest");
  const toggleScheduleBtn = document.getElementById("toggleScheduleBtn");
  const scheduleWrap = document.getElementById("scheduleWrap");
  const scheduleBody = document.getElementById("scheduleBody");

  function updateTenureMarks() {
    if (!tenureRangeMarks || !loanTenureRange) return;
    if (tenureUnit === "years") {
      loanTenureRange.min = "1";
      loanTenureRange.max = "20";
      tenureRangeMarks.innerHTML = currentLanguage === "ne"
        ? "<span>1 वर्ष</span><span>10 वर्ष</span><span>20 वर्ष</span>"
        : "<span>1 Yr</span><span>10 Yr</span><span>20 Yr</span>";
    } else {
      loanTenureRange.min = "6";
      loanTenureRange.max = "240";
      tenureRangeMarks.innerHTML = currentLanguage === "ne"
        ? "<span>6 महिना</span><span>120 महिना</span><span>240 महिना</span>"
        : "<span>6 Mo</span><span>120 Mo</span><span>240 Mo</span>";
    }
  }

  document.querySelectorAll(".unit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextUnit = btn.dataset.unit;
      if (nextUnit === tenureUnit) return;
      const currentVal = parseFloat(loanTenureEl.value) || 1;
      tenureUnit = nextUnit;
      document.querySelectorAll(".unit-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.unit === tenureUnit);
      });
      const converted = tenureUnit === "months"
        ? Math.round(currentVal * 12)
        : Math.max(1, Math.round(currentVal / 12));
      loanTenureEl.value = String(converted);
      updateTenureMarks();
      loanTenureRange.value = String(Math.min(Math.max(converted, parseFloat(loanTenureRange.min)), parseFloat(loanTenureRange.max)));
      calculateEMI();
    });
  });

  function calculateEMI() {
    if (!loanAmountEl || !interestRateEl || !loanTenureEl) return;
    const principal = Math.max(0, parseFloat(loanAmountEl.value) || 0);
    const annualRate = Math.max(0, parseFloat(interestRateEl.value) || 0);
    const rawTenure = Math.max(1, Math.round(parseFloat(loanTenureEl.value) || 1));
    const months = tenureUnit === "years" ? rawTenure * 12 : rawTenure;
    const r = annualRate / 12 / 100;

    const emi = r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const totalPayable = emi * months;
    const totalInterest = Math.max(0, totalPayable - principal);

    if (emiResult) emiResult.textContent = formatNPR(emi);
    if (principalOut) principalOut.textContent = formatNPR(principal);
    if (interestOut) interestOut.textContent = formatNPR(totalInterest);
    if (totalOut) totalOut.textContent = formatNPR(totalPayable);

    const pPct = totalPayable > 0 ? Math.max(0, Math.min(100, (principal / totalPayable) * 100)) : 100;
    if (barPrincipal) barPrincipal.style.width = `${pPct.toFixed(1)}%`;
    if (barInterest) barInterest.style.width = `${(100 - pPct).toFixed(1)}%`;

    if (scheduleWrap && !scheduleWrap.hidden) {
      renderSchedule(principal, r, emi, months);
    }
  }

  function renderSchedule(principal, r, emi, months) {
    if (!scheduleBody) return;
    const rows = [];
    let balance = principal;
    const maxRows = Math.min(months, 360);
    for (let m = 1; m <= maxRows; m++) {
      const interestPaid = balance * r;
      let principalPaid = emi - interestPaid;
      if (m === maxRows || principalPaid > balance) {
        principalPaid = balance;
      }
      balance = Math.max(0, balance - principalPaid);
      rows.push(
        `<tr><td>${m}</td><td>${formatNPR(principalPaid + interestPaid)}</td><td>${formatNPR(principalPaid)}</td><td>${formatNPR(interestPaid)}</td><td>${formatNPR(balance)}</td></tr>`
      );
    }
    scheduleBody.innerHTML = rows.join("");
  }

  if (toggleScheduleBtn && scheduleWrap) {
    toggleScheduleBtn.addEventListener("click", () => {
      const isHidden = scheduleWrap.hidden;
      scheduleWrap.hidden = !isHidden;
      toggleScheduleBtn.setAttribute("aria-expanded", String(isHidden));
      const labelSpan = toggleScheduleBtn.querySelector("span:first-child");
      if (labelSpan) {
        labelSpan.textContent = isHidden
          ? (currentLanguage === "ne" ? "किस्ता तालिका लुकाउनुहोस्" : "Hide amortization schedule")
          : (currentLanguage === "ne" ? "किस्ता तालिका हेर्नुहोस्" : "View amortization schedule");
      }
      if (isHidden) {
        calculateEMI();
      }
    });
  }

  syncPair(loanAmountEl, loanAmountRange, calculateEMI);
  syncPair(interestRateEl, interestRateRange, calculateEMI);
  syncPair(loanTenureEl, loanTenureRange, calculateEMI);

  // Savings / Fixed Deposit Calculator
  const modeRd = document.getElementById("modeRd");
  const modeFd = document.getElementById("modeFd");
  const saveAmountLabel = document.getElementById("saveAmountLabel");
  const saveAmountEl = document.getElementById("saveAmount");
  const saveAmountRange = document.getElementById("saveAmountRange");
  const saveAmountMarks = document.getElementById("saveAmountMarks");
  const saveRateEl = document.getElementById("saveRate");
  const saveRateRange = document.getElementById("saveRateRange");
  const saveYearsEl = document.getElementById("saveYears");
  const saveYearsRange = document.getElementById("saveYearsRange");
  const saveMaturityOut = document.getElementById("saveMaturityOut");
  const saveDepositedOut = document.getElementById("saveDepositedOut");
  const saveInterestOut = document.getElementById("saveInterestOut");
  const saveCompoundLabel = document.getElementById("saveCompoundLabel");
  const saveBarPrincipal = document.getElementById("saveBarPrincipal");
  const saveBarInterest = document.getElementById("saveBarInterest");

  function updateSavingsLabels() {
    if (!saveAmountLabel || !saveAmountMarks || !saveCompoundLabel) return;
    if (savingsMode === "rd") {
      saveAmountLabel.textContent = currentLanguage === "ne" ? "मासिक बचत रकम (रू.)" : "Monthly deposit (NPR)";
      saveAmountMarks.innerHTML = "<span>रू. 500</span><span>रू. 25K</span><span>रू. 50K</span>";
      saveCompoundLabel.textContent = currentLanguage === "ne" ? "मासिक" : "Monthly";
    } else {
      saveAmountLabel.textContent = currentLanguage === "ne" ? "मुद्दती निक्षेप रकम (रू.)" : "Deposit amount (NPR)";
      saveAmountMarks.innerHTML = "<span>रू. 10K</span><span>रू. 10L</span><span>रू. 20L</span>";
      saveCompoundLabel.textContent = currentLanguage === "ne" ? "त्रैमासिक" : "Quarterly";
    }
  }

  function setSavingsMode(mode) {
    if (mode === savingsMode) return;
    savingsMode = mode;
    if (modeRd) modeRd.classList.toggle("active", mode === "rd");
    if (modeFd) modeFd.classList.toggle("active", mode === "fd");
    if (mode === "rd") {
      saveAmountRange.min = "500";
      saveAmountRange.max = "50000";
      saveAmountRange.step = "500";
      saveAmountEl.value = "5000";
      saveAmountRange.value = "5000";
    } else {
      saveAmountRange.min = "10000";
      saveAmountRange.max = "2000000";
      saveAmountRange.step = "10000";
      saveAmountEl.value = "200000";
      saveAmountRange.value = "200000";
    }
    updateSavingsLabels();
    calculateSavings();
  }

  if (modeRd) modeRd.addEventListener("click", () => setSavingsMode("rd"));
  if (modeFd) modeFd.addEventListener("click", () => setSavingsMode("fd"));

  function calculateSavings() {
    if (!saveAmountEl || !saveRateEl || !saveYearsEl) return;
    const amount = Math.max(0, parseFloat(saveAmountEl.value) || 0);
    const annualRate = Math.max(0, parseFloat(saveRateEl.value) || 0);
    const years = Math.max(1, parseFloat(saveYearsEl.value) || 1);

    let deposited = 0;
    let maturity = 0;

    if (savingsMode === "rd") {
      const n = Math.round(years * 12);
      const r = annualRate / 12 / 100;
      deposited = amount * n;
      maturity = r === 0
        ? deposited
        : amount * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    } else {
      const k = 4; // quarterly compounding
      deposited = amount;
      maturity = amount * Math.pow(1 + annualRate / (100 * k), k * years);
    }

    const interestEarned = Math.max(0, maturity - deposited);
    if (saveMaturityOut) saveMaturityOut.textContent = formatNPR(maturity);
    if (saveDepositedOut) saveDepositedOut.textContent = formatNPR(deposited);
    if (saveInterestOut) saveInterestOut.textContent = formatNPR(interestEarned);

    const pPct = maturity > 0 ? Math.max(0, Math.min(100, (deposited / maturity) * 100)) : 100;
    if (saveBarPrincipal) saveBarPrincipal.style.width = `${pPct.toFixed(1)}%`;
    if (saveBarInterest) saveBarInterest.style.width = `${(100 - pPct).toFixed(1)}%`;
  }

  syncPair(saveAmountEl, saveAmountRange, calculateSavings);
  syncPair(saveRateEl, saveRateRange, calculateSavings);
  syncPair(saveYearsEl, saveYearsRange, calculateSavings);

  // Initialize
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  setTheme(currentTheme, false);
  setLanguage(currentLanguage, false);
})();
