/* ============================================================
   rail.js — horizontal slider ("rail") for the Motion graphics,
   Daily sketches and Projects shelves.

   Native scroll-snap does the moving; this only wires the
   arrows, the progress line and the position counter, and
   keeps them in sync. Touch/trackpad swipe works without JS.
   ============================================================ */

(function () {
  "use strict";

  var rails = Array.prototype.slice.call(document.querySelectorAll("[data-rail]"));
  if (!rails.length) return;

  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  rails.forEach(function (rail) {
    var track = rail.querySelector(".rail-track");
    if (!track) return;

    var slides = Array.prototype.slice.call(track.children);
    var prev = rail.querySelector(".rail-prev");
    var next = rail.querySelector(".rail-next");
    var bar = rail.querySelector(".rail-bar i");
    var pos = rail.querySelector(".rail-pos");

    /* one "page" = the width of a slide plus the gap between slides */
    function step() {
      if (slides.length < 2) return track.clientWidth;
      var a = slides[0].getBoundingClientRect();
      var b = slides[1].getBoundingClientRect();
      var d = b.left - a.left;
      return d > 8 ? d : a.width;
    }

    /* how many slides fit at once — used for the counter */
    function perView() {
      return Math.max(1, Math.round(track.clientWidth / step()));
    }

    function sync() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 1 ? clamp01(track.scrollLeft / max) : 1;

      if (bar) bar.style.transform = "scaleX(" + (max > 1 ? Math.max(p, 0.04) : 1).toFixed(4) + ")";

      if (pos) {
        var first = max > 1 ? Math.round(track.scrollLeft / step()) : 0;
        var last = Math.min(slides.length, first + perView());
        pos.textContent = pad(last) + " / " + pad(slides.length);
      }

      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max - 2;
      rail.classList.toggle("is-static", max <= 1);
    }

    function go(dir) {
      track.scrollBy({ left: dir * step() * Math.max(1, perView() - 1 || 1), behavior: "smooth" });
    }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });

    track.addEventListener("scroll", function () {
      window.requestAnimationFrame(sync);
    }, { passive: true });

    /* keyboard: arrows page the rail once something inside it has focus */
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });

    /* keep focused cards in view when tabbing through */
    track.addEventListener("focusin", function (e) {
      var card = e.target.closest(".slide");
      if (!card) return;
      var r = card.getBoundingClientRect();
      var t = track.getBoundingClientRect();
      if (r.left < t.left || r.right > t.right) {
        card.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      }
    });

    window.addEventListener("resize", function () {
      window.requestAnimationFrame(sync);
    }, { passive: true });

    /* images arriving late can change scrollWidth */
    track.querySelectorAll("img").forEach(function (img) {
      if (!img.complete) img.addEventListener("load", sync, { once: true });
    });

    sync();
  });
})();
