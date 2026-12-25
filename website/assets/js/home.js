/* Homepage: the dissolving pod follows the scroll. Skipped for reduced motion (a plain photo grid shows instead). */
(function () {
  "use strict";
  var dz = document.querySelector(".dz");
  if (!dz || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  var steps = Array.prototype.slice.call(dz.querySelectorAll(".dz-steps li"));
  var num = dz.querySelector(".dz-num");
  steps.forEach(function (li) { var i = li.querySelector("img"); i.loading = "eager"; });
  dz.classList.add("live");
  var queued = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function paint() {
    queued = false;
    var span = dz.offsetHeight - window.innerHeight;
    var p = clamp(-dz.getBoundingClientRect().top / span);
    // Each photo holds, then fades over the one before it. The last part is the finished state.
    var at = p * steps.length;            // one unit per photo
    steps.forEach(function (li, i) { li.style.setProperty("--o", i === 0 ? 1 : clamp((at - i + 0.35) / 0.55)); });
    var on = Math.min(steps.length - 1, Math.max(0, Math.floor(at + 0.1)));
    steps.forEach(function (li, i) { li.classList.toggle("on", i === on); });
    num.textContent = Math.round(clamp((at - 0.75) / 3.2) * 90);
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask, { passive: true });
  paint();
})();
/* Phones: hide the bottom bar while any waitlist form is on screen. */
(function () {
  var seen = new Set(), forms = document.querySelectorAll("form[data-reserve]");
  if (!forms.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
    document.body.classList.toggle("form-in-view", seen.size > 0);
  });
  forms.forEach(function (f) { io.observe(f); });
})();
/* Gentle scroll movement: the two app phones drift apart and the system photo slowly zooms. */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var phones = document.querySelector(".h-app-phones"), wide = document.querySelector(".h-wide"), queued = false;
  if (!phones || !wide) return;
  function pos(el) { var r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height))); }
  function paint() {
    queued = false;
    var p = pos(phones) - 0.5;
    phones.children[0].style.setProperty("--dy", (p * 70).toFixed(1) + "px");
    phones.children[1].style.setProperty("--dy", (p * -50).toFixed(1) + "px");
    wide.firstElementChild.style.setProperty("--z", (1.1 - pos(wide) * 0.1).toFixed(3));
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask, { passive: true });
  paint();
})();
