/* ============================================================
   KUBI — скрипты кейса
   1) Анимации появления (паттерны GSAP verf)
   2) Inline-валидация формы
   Подключение: <script src="js/kubi.js" defer></script>
   ============================================================ */
"use strict";

/* Анимации: 1.2s power3.out, stagger 120ms, trigger «top 85%», once.
   Только ≥1180px и не prefers-reduced-motion; без JS контент виден полностью. */
(function () {
  var desktop = window.matchMedia("(min-width: 1180px)");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (
    !desktop.matches ||
    reduced.matches ||
    !("IntersectionObserver" in window)
  )
    return;
  var page = document.querySelector(".case__page");
  if (!page) return;
  page.classList.add("reveal-ready");
  document.querySelectorAll("[data-reveal-stagger]").forEach(function (g) {
    g.querySelectorAll("[data-reveal]").forEach(function (el, i) {
      el.style.transitionDelay = i * 120 + "ms";
    });
  });
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    },
    { rootMargin: "0px 0px -15% 0px", threshold: 0 },
  );
  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    io.observe(el);
  });
})();

/* Inline-валидация формы. Без JS работает нативная HTML5-валидация.
   TODO: реальная отправка — POST на /feedback/extended/handle/ (как на сайте). */
(function () {
  var form = document.querySelector(".form");
  if (!form) return;
  var success = document.querySelector(".form-success");
  function setErr(input, errEl, bad) {
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    errEl.hidden = !bad;
  }
  function digits(s) {
    return (s.match(/\d/g) || []).length;
  }
  var name = form.querySelector("#f-name"),
    phone = form.querySelector("#f-phone"),
    email = form.querySelector("#f-email"),
    privacy = form.querySelector("#f-privacy");
  var eName = form.querySelector("#e-name"),
    ePhone = form.querySelector("#e-phone"),
    eEmail = form.querySelector("#e-email"),
    ePrivacy = form.querySelector("#e-privacy");
  [
    [name, eName],
    [phone, ePhone],
    [email, eEmail],
    [privacy, ePrivacy],
  ].forEach(function (p) {
    p[0].addEventListener("input", function () {
      setErr(p[0], p[1], false);
    });
    p[0].addEventListener("change", function () {
      setErr(p[0], p[1], false);
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    var badName = name.value.trim().length < 2;
    setErr(name, eName, badName);
    if (badName && !firstBad) firstBad = name;
    var badPhone = digits(phone.value) < 10;
    setErr(phone, ePhone, badPhone);
    if (badPhone && !firstBad) firstBad = phone;
    var badEmail =
      email.value.trim() !== "" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setErr(email, eEmail, badEmail);
    if (badEmail && !firstBad) firstBad = email;
    var badPrivacy = !privacy.checked;
    setErr(privacy, ePrivacy, badPrivacy);
    if (badPrivacy && !firstBad) firstBad = privacy;
    if (firstBad) {
      firstBad.focus();
      return;
    }
    /* Демо-состояние успеха; при интеграции заменить на fetch POST */
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
})();
