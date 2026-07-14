/* Glasswing Studio — scroll reveal via IntersectionObserver */
(function () {
  "use strict";

  var items = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  items.forEach(function (el, i) {
    el.style.transitionDelay = (i % 3) * 0.08 + "s";
    io.observe(el);
  });
})();
