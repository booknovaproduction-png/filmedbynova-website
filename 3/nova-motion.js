/* Filmed by Nova · motion layer (homepage only).
   Everything here is an enhancement: if a library fails to load, or the visitor
   prefers reduced motion, the page still works exactly as nova.js leaves it.

   Each library has one job:
   - Lenis   → the feel of the scroll (mouse and trackpad only)
   - GSAP    → type and scroll choreography: headline lines, scrambled labels,
               running banners that react to scroll speed, hero parallax
   - Motion  → springs for small interface moves: tab underline, FAQ, magnetic
               buttons, list rows, lightbox                                    */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText, M = window.Motion, Lenis = window.Lenis;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  var EASE = [0.2, 0.7, 0.2, 1];

  /* ================= Lenis: scroll feel ================= */
  var lenis = null;
  if (Lenis && canHover) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    // Targets are worked out from the real scroll position, so nothing is offset twice
    var yOf = function (el) { return Math.max(0, el.getBoundingClientRect().top + window.scrollY - ((($(".site-header") || {}).offsetHeight || 64) + 16)); };
    window.novaScrollTo = function (t) { lenis.scrollTo(typeof t === "number" ? t : yOf(t)); };
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute("href"), t = id.length > 1 && $(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(id === "#top" ? 0 : yOf(t));
      try { history.replaceState(null, "", id); } catch (x) {}
    });
    // The page must not scroll behind the photo viewer
    var lb = $("#lb");
    if (lb) new MutationObserver(function () { if (lb.open) lenis.stop(); else lenis.start(); }).observe(lb, { attributes: true, attributeFilter: ["open"] });
    if (gsap) { gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); if (ST) lenis.on("scroll", ST.update); }
    else (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }

  /* ================= GSAP: type and scroll choreography ================= */
  if (gsap && ST) {
    gsap.registerPlugin(ST);
    if (Split) gsap.registerPlugin(Split);
    if (window.ScrambleTextPlugin) gsap.registerPlugin(window.ScrambleTextPlugin);

    // Section heads are animated here, so switch off the simple fade nova.js gives them
    $$(".sec-head[data-reveal]").forEach(function (el) { el.style.transition = "none"; el.classList.add("in"); });

    // Headlines rise line by line from behind a mask; the gold italic words pull into focus
    var heads = $$(".sec-head .h2, .contact .h1");
    var splitHeads = function () {
      heads.forEach(function (h) {
        if (!Split) return;
        Split.create(h, {
          type: "lines", mask: "lines", linesClass: "ln", autoSplit: true,
          onSplit: function (self) {
            var tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top 88%", once: true } });
            tl.from(self.lines, { yPercent: 112, duration: 1.05, ease: "power4.out", stagger: 0.09 });
            var ems = $$("em", h);
            if (ems.length) tl.from(ems, { filter: "blur(12px)", opacity: 0.15, duration: 1.3, ease: "power2.out", clearProps: "filter" }, 0.12);
            return tl;
          }
        });
      });
    };
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(splitHeads); else splitHeads();

    // Small labels decode like a slate
    if (window.ScrambleTextPlugin) $$(".kicker, .strip-head h3, .strip-head span, .pgroup-h b").forEach(function (k) {
      var txt = k.textContent;
      ST.create({ trigger: k, start: "top 92%", once: true, onEnter: function () {
        gsap.to(k, { duration: 0.9, ease: "none", scrambleText: { text: txt, chars: "upperCase", speed: 0.5, revealDelay: 0.1 } });
      } });
    });

    // Hero drifts back and the copy lifts away as you leave it
    var mm = gsap.matchMedia();
    mm.add("(min-width: 761px)", function () {
      gsap.to(".hero-media img, .hero-media video", { scale: 1.14, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-copy", { y: -70, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "85% top", scrub: true } });
    });

    // Footer wordmark: rises from behind a mask, and the pointer is the light that reveals it
    var mark = $("#footMark");
    if (mark) {
      gsap.from(mark, { yPercent: 100, duration: 1.4, ease: "power4.out", scrollTrigger: { trigger: mark.parentNode, start: "top 98%", once: true } });
      if (canHover) d.addEventListener("pointermove", function (e) {
        var r = mark.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
        mark.style.setProperty("--mx", (e.clientX - r.left) + "px"); mark.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    }

    // Project titles arrive one after another
    if ($(".index")) gsap.from(".index li", { opacity: 0, y: 26, duration: 0.9, ease: "power3.out", stagger: 0.06, scrollTrigger: { trigger: ".index", start: "top 86%", once: true } });

    // Running banners: drift on their own, surge and change direction with the scroll
    var banners = $$("[data-mq]").map(function (mq) {
      var track = mq.firstElementChild, set = track.firstElementChild;
      var o = { el: mq, base: +mq.getAttribute("data-mq") || 1, x: 0, w: 0, on: false, set: gsap.quickSetter(track, "x", "px") };
      var measure = function () {
        o.w = set.getBoundingClientRect().width;
        // keep enough copies to cover wide screens
        while (o.w && track.children.length * o.w < window.innerWidth + o.w * 1.2) track.appendChild(set.cloneNode(true));
      };
      measure(); window.addEventListener("resize", measure);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { o.on = es[0].isIntersecting; }, { rootMargin: "120px" }).observe(mq); else o.on = true;
      mq.classList.add("mq-js");
      return o;
    });
    if (banners.length) {
      var surge = 0, dir = 1;
      ST.create({ onUpdate: function (self) { var v = self.getVelocity(); if (Math.abs(v) > 20) dir = v > 0 ? 1 : -1; surge = Math.max(surge, Math.min(Math.abs(v) / 260, 9)); } });
      gsap.ticker.add(function (t, dt) {
        var k = Math.min(dt, 50) / 16.67; surge *= Math.pow(0.93, k);
        banners.forEach(function (o) {
          if (!o.on || !o.w) return;
          o.x += o.base * dir * (0.7 + surge) * k;
          o.set(-(((o.x % o.w) + o.w) % o.w));
        });
      });
    }
  }

  /* ================= Motion: springs for the small moves ================= */
  if (M) {
    var spring = function (stiffness, damping) { return { type: M.spring, stiffness: stiffness, damping: damping }; };

    // Pricing: one underline that springs between tabs; rows settle in one by one
    var seg = $(".seg");
    if (seg) {
      var ind = d.createElement("i"); ind.className = "seg-ind"; seg.appendChild(ind); seg.classList.add("has-ind");
      var first = true;
      var moveInd = function () {
        var t = $('[role=tab][aria-selected="true"]', seg); if (!t) return;
        var to = { transform: "translateX(" + t.offsetLeft + "px)", width: t.offsetWidth + "px" };
        if (first) { ind.style.transform = to.transform; ind.style.width = to.width; first = false; return; }
        M.animate(ind, to, spring(420, 34)).finished.then(function () { ind.style.transform = to.transform; ind.style.width = to.width; }, function () {});
      };
      var rowsIn = function (panel) {
        var rows = $$(".pgroup-h, .prow", panel); if (!rows.length) return;
        M.animate(rows, { opacity: [0, 1], transform: ["translateY(16px)", "translateY(0px)"] }, { duration: 0.6, delay: M.stagger(0.035), ease: EASE });
      };
      moveInd();
      window.addEventListener("resize", function () { first = true; moveInd(); });
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { first = true; moveInd(); });
      d.addEventListener("nova:need", function (e) { moveInd(); if (!e.detail.quiet) rowsIn($('.ppanel[data-need="' + e.detail.id + '"]')); });
      var seen = false;
      M.inView("#pricing .ppanel:not([hidden])", function (el) { if (!seen) { seen = true; rowsIn(el); } }, { amount: 0.15 });
    }

    // FAQ opens and closes with a spring instead of snapping
    $$(".faq details").forEach(function (det) {
      var body = $(".faq-a", det), sum = $("summary", det), busy = null; if (!body) return;
      sum.addEventListener("click", function (e) {
        e.preventDefault(); if (busy) busy.cancel();
        if (!det.open) {
          det.open = true; var h = body.offsetHeight;
          busy = M.animate(body, { height: ["0px", h + "px"], opacity: [0, 1] }, spring(300, 32));
          busy.finished.then(function () { body.style.height = ""; body.style.opacity = ""; busy = null; }, function () {});
        } else {
          busy = M.animate(body, { height: [body.offsetHeight + "px", "0px"], opacity: [1, 0] }, { duration: 0.32, ease: EASE });
          busy.finished.then(function () { det.open = false; body.style.height = ""; body.style.opacity = ""; busy = null; }, function () {});
        }
      });
    });

    if (canHover) {
      // Magnetic buttons pull toward the pointer and spring back
      $$(".magnet").forEach(function (b) {
        var back = null, tx = 0, ty = 0;
        b.addEventListener("pointermove", function (e) {
          if (back) { back.cancel(); back = null; }
          var r = b.getBoundingClientRect();
          tx = (e.clientX - (r.left - tx) - r.width / 2) * 0.24; ty = (e.clientY - (r.top - ty) - r.height / 2) * 0.34;
          b.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px)";
        });
        b.addEventListener("pointerleave", function () {
          var from = b.style.transform || "translate(0px,0px)"; b.style.transform = ""; tx = ty = 0;
          back = M.animate(b, { transform: [from, "translate(0px,0px)"] }, spring(260, 11));
          back.finished.then(function () { back = null; }, function () {});
        });
      });

      // Button labels roll over on hover
      $$(".btn-primary, .brief-go .go").forEach(function (b) {
        var n = b.firstChild; if (!n || n.nodeType !== 3 || !n.textContent.trim()) return;
        var txt = n.textContent.trim(), wrap = d.createElement("span"), inner = d.createElement("span");
        wrap.className = "roll"; inner.setAttribute("data-t", txt); inner.textContent = txt; wrap.appendChild(inner);
        b.replaceChild(wrap, n);
      });
    }

    // Photo viewer: each photo settles in
    var lbImg = $("#lbImg");
    if (lbImg) lbImg.addEventListener("load", function () {
      M.animate(lbImg, { opacity: [0, 1], transform: ["scale(.965)", "scale(1)"] }, { duration: 0.5, ease: EASE });
    });
  }

  root.classList.add("mo");
})();
