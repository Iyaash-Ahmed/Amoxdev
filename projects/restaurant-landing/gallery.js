/* Ember & Oak — gallery filter + lightbox */
(function () {
  "use strict";

  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var box = document.getElementById("lightbox");
  if (!shots.length || !box) return;

  var img = document.getElementById("lbImg");
  var cap = document.getElementById("lbCap");
  var visible = shots.slice();
  var index = 0;

  /* ---------- filter ---------- */
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var filter = tab.dataset.filter;

      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });

      shots.forEach(function (shot) {
        var show = filter === "all" || shot.dataset.cat === filter;
        shot.classList.toggle("is-hidden", !show);
        if (show) shot.classList.add("in");
      });

      visible = shots.filter(function (s) { return !s.classList.contains("is-hidden"); });
    });
  });

  /* ---------- lightbox ---------- */
  function show(i) {
    if (!visible.length) return;
    index = (i + visible.length) % visible.length;

    var shot = visible[index];
    var thumb = shot.querySelector("img");
    var figcap = shot.querySelector("figcaption");

    img.src = shot.dataset.full || thumb.src;
    img.alt = thumb.alt;
    cap.innerHTML = figcap ? figcap.innerHTML : "";
  }

  function open(shot) {
    visible = shots.filter(function (s) { return !s.classList.contains("is-hidden"); });
    show(visible.indexOf(shot));
    box.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    box.classList.remove("open");
    document.body.style.overflow = "";
    img.src = "";
  }

  shots.forEach(function (shot) {
    shot.addEventListener("click", function () { open(shot); });
    shot.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(shot);
      }
    });
  });

  document.getElementById("lbClose").addEventListener("click", close);
  document.getElementById("lbPrev").addEventListener("click", function (e) {
    e.stopPropagation();
    show(index - 1);
  });
  document.getElementById("lbNext").addEventListener("click", function (e) {
    e.stopPropagation();
    show(index + 1);
  });

  // Clicking the backdrop (but not the photo or the buttons) closes it
  box.addEventListener("click", function (e) {
    if (e.target === box) close();
  });

  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
  });
})();
