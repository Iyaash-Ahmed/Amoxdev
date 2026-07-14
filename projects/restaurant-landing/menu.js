/* Ember & Oak — menu category filter */
(function () {
  "use strict";

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var cats = Array.prototype.slice.call(document.querySelectorAll(".menu-cat"));
  var bar = document.getElementById("menuTabs");
  if (!tabs.length || !cats.length || !bar) return;

  var VALID = cats.map(function (c) { return c.dataset.cat; });

  /* Scroll so the tab bar sits just under the nav.
     The bar comes before every category, so its offset never moves when they are
     hidden — scrolling to a category instead could strand the view in the empty
     space left behind after the page shrinks. */
  function scrollToBar(smooth) {
    var navH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--nav-h"), 10
    ) || 72;
    var top = Math.max(0, bar.offsetTop - navH);
    window.scrollTo(smooth ? { top: top, behavior: "smooth" } : { top: top });
  }

  function apply(filter) {
    tabs.forEach(function (t) {
      var on = t.dataset.filter === filter;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });

    cats.forEach(function (c) {
      c.classList.toggle("is-hidden", filter !== "all" && c.dataset.cat !== filter);
    });

    // Anything the filter just revealed must not stay stuck invisible
    cats.forEach(function (c) {
      if (c.classList.contains("is-hidden")) return;
      c.querySelectorAll(".reveal").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
      });
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var filter = tab.dataset.filter;
      apply(filter);
      if (filter === "all") window.scrollTo({ top: 0, behavior: "smooth" });
      else scrollToBar(true);
      history.replaceState(null, "", filter === "all" ? "menu.html" : "#" + filter);
    });
  });

  // Deep links: menu.html#drinks opens straight on that category.
  var hash = (location.hash || "").replace("#", "");
  if (VALID.indexOf(hash) !== -1) {
    apply(hash);
    scrollToBar(false);
    // The browser does its own jump to the fragment; land it where we want.
    window.addEventListener("load", function () { scrollToBar(false); });
  }
})();
