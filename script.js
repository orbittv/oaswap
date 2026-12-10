(function () {
  var STORAGE_KEY = "oaswap_site_lang";
  var root = document.documentElement;

  function detectInitialLang() {
    var params = new URLSearchParams(window.location.search);
    var urlLang = (params.get("lang") || "").toLowerCase();
    if (urlLang === "en" || urlLang === "ru") {
      return urlLang;
    }
    var hash = (window.location.hash || "").replace("#", "").toLowerCase();
    if (hash === "en" || hash === "ru") {
      return hash;
    }
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "ru") {
        return saved;
      }
    } catch (_) {}
    var navLang = (navigator.language || "ru").toLowerCase();
    return navLang.indexOf("ru") === 0 ? "ru" : "ru";
  }

  function applyLang(lang, persist) {
    root.classList.add("js-lang-ready");
    root.setAttribute("data-active-lang", lang);
    root.setAttribute("lang", lang);

    var titleKey = lang === "en" ? "data-title-en" : "data-title-ru";
    var pageTitle = document.body.getAttribute(titleKey);
    if (pageTitle) {
      document.title = pageTitle;
    }

    var buttons = document.querySelectorAll(".lang-btn[data-set-lang]");
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === lang ? "true" : "false");
    });

    var localLinks = document.querySelectorAll("a[data-keep-lang]");
    localLinks.forEach(function (link) {
      var base = link.getAttribute("data-keep-lang");
      link.setAttribute("href", lang === "en" ? base + "?lang=en" : base);
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (_) {}
    }
  }

  var initialLang = detectInitialLang();
  applyLang(initialLang, false);

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".lang-btn[data-set-lang]");
    if (!btn) return;
    var nextLang = btn.getAttribute("data-set-lang");
    if (nextLang === "ru" || nextLang === "en") {
      applyLang(nextLang, true);
    }
  });

  var lightbox = document.getElementById("lightbox");
  var shotButtons = Array.prototype.slice.call(document.querySelectorAll(".shot-card"));
  if (!lightbox || shotButtons.length === 0) {
    return;
  }

  var lbImg = document.getElementById("lightbox-img");
  var lbCaption = document.getElementById("lightbox-caption");
  var lbClose = document.getElementById("lightbox-close");
  var lbPrev = document.getElementById("lightbox-prev");
  var lbNext = document.getElementById("lightbox-next");
  var currentIndex = 0;

  function renderSlide(idx) {
    currentIndex = (idx + shotButtons.length) % shotButtons.length;
    var btn = shotButtons[currentIndex];
    var activeLang = root.getAttribute("data-active-lang") || "ru";
    var src = btn.getAttribute("data-src");
    var caption = btn.getAttribute(activeLang === "en" ? "data-caption-en" : "data-caption-ru") || "";
    lbImg.src = src;
    lbImg.alt = caption;
    lbCaption.textContent = caption;
  }

  function openLightbox(idx) {
    renderSlide(idx);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  shotButtons.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      openLightbox(idx);
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", function () { renderSlide(currentIndex - 1); });
  lbNext.addEventListener("click", function () { renderSlide(currentIndex + 1); });

  lightbox.addEventListener("click", function (ev) {
    if (ev.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (!lightbox.classList.contains("is-open")) return;
    if (ev.key === "Escape") closeLightbox();
    if (ev.key === "ArrowLeft") renderSlide(currentIndex - 1);
    if (ev.key === "ArrowRight") renderSlide(currentIndex + 1);
  });
})();
