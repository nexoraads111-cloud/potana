(function () {
  "use strict";

  var T = window.TRANSLATIONS;
  var LANGS = { sk: { code: "SK", flag: "sk" }, en: { code: "EN", flag: "gb" }, uk: { code: "UA", flag: "ua" } };
  var current = "sk";

  /* ---------- Language ---------- */
  function t(key) {
    return (T[current] && T[current][key]) || T.sk[key] || "";
  }

  function setLang(lang) {
    if (!T[lang]) lang = "sk";
    current = lang;
    document.documentElement.lang = lang;
    document.title = t(document.body.getAttribute("data-title-key") || "meta.title");

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n-placeholder"));
      if (v) el.setAttribute("placeholder", v);
    });

    document.querySelectorAll("[data-lang-block]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang-block") !== lang;
    });

    document.getElementById("langCode").textContent = LANGS[lang].code;
    document.getElementById("langFlag").src = "assets/flags/" + LANGS[lang].flag + ".svg";
    document.querySelectorAll(".lang__menu button").forEach(function (b) {
      b.classList.toggle("current", b.dataset.lang === lang);
    });

    try { localStorage.setItem("tokana-lang", lang); } catch (e) {}
    var url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  function detectLang() {
    var p = new URLSearchParams(window.location.search).get("lang");
    if (p === "ua") p = "uk";
    if (p && T[p]) return p;
    try {
      var s = localStorage.getItem("tokana-lang");
      if (s && T[s]) return s;
    } catch (e) {}
    var nav = (navigator.language || "sk").slice(0, 2).toLowerCase();
    if (nav === "uk" || nav === "ru") return "uk";
    if (nav === "sk" || nav === "cs") return "sk";
    return "en";
  }

  var langEl = document.getElementById("lang");
  var langBtn = document.getElementById("langBtn");
  langBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = langEl.classList.toggle("open");
    langBtn.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".lang__menu button").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.dataset.lang);
      langEl.classList.remove("open");
      langBtn.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("click", function () { langEl.classList.remove("open"); });

  /* ---------- Header / mobile menu ---------- */
  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  });

  /* Active nav link on scroll */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link[href^="#"]'));
  var sections = links.map(function (l) { return document.querySelector(l.getAttribute("href")); });
  function updateActive() {
    if (!links.length) return;
    var y = window.scrollY + 120;
    var idx = 0, best = -1;
    sections.forEach(function (s, i) {
      if (!s) return;
      var top = s.getBoundingClientRect().top + window.scrollY;
      if (top <= y && top > best) { best = top; idx = i; }
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) idx = sections.length - 1;
    links.forEach(function (l, i) { l.classList.toggle("active", i === idx); });
  }
  window.addEventListener("scroll", updateActive, { passive: true });
  updateActive();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".card, .gallery__item, .stat, .route, .about__media, .about__content, .form, .contact__info, .section__head");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Gallery lightbox ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery__item"));
  var lb = document.getElementById("lightbox");
  if (lb) {
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCap");
  var lbIndex = 0;

  function showLb(i) {
    lbIndex = (i + items.length) % items.length;
    var it = items[lbIndex];
    lbImg.src = it.dataset.full;
    lbImg.alt = it.querySelector("img").alt;
    lbCap.textContent = it.querySelector("strong").textContent + " – " + it.querySelector("figcaption span").textContent;
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  items.forEach(function (it, i) { it.addEventListener("click", function () { showLb(i); }); });
  document.getElementById("lbClose").addEventListener("click", closeLb);
  document.getElementById("lbPrev").addEventListener("click", function (e) { e.stopPropagation(); showLb(lbIndex - 1); });
  document.getElementById("lbNext").addEventListener("click", function (e) { e.stopPropagation(); showLb(lbIndex + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showLb(lbIndex - 1);
    if (e.key === "ArrowRight") showLb(lbIndex + 1);
  });
  }

  /* ---------- Quote form (mailto) ---------- */
  var form = document.getElementById("quoteForm");
  var note = document.getElementById("formNote");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim();
    var email = f.email.value.trim();
    var msg = f.message.value.trim();
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    f.name.classList.toggle("invalid", !name);
    f.email.classList.toggle("invalid", !emailOk);
    f.message.classList.toggle("invalid", !msg);

    if (!name || !emailOk || !msg) {
      note.textContent = t("form.err");
      note.className = "form__note err";
      return;
    }

    var lines = [
      t("form.name") + ": " + name,
      "E-mail: " + email,
      t("form.phone") + ": " + (f.phone.value.trim() || "-"),
      t("form.from") + ": " + (f.from.value.trim() || "-"),
      t("form.to") + ": " + (f.to.value.trim() || "-"),
      "",
      msg
    ];
    var href = "mailto:tokana2024@gmail.com" +
      "?subject=" + encodeURIComponent(t("form.subject") + " – " + name) +
      "&body=" + encodeURIComponent(lines.join("\n"));
    window.location.href = href;

    note.textContent = t("form.ok");
    note.className = "form__note ok";
  });

  /* ---------- Init ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
  setLang(detectLang());
})();
