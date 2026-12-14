/* Filmed by Nova · shared behaviour. No dependencies. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function noop() {}
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conn = navigator.connection || {};
  var lite = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;
  // On a touch screen the hint says what a finger does
  if (!canHover) $$("[data-touch]").forEach(function (el) { el.textContent = el.getAttribute("data-touch"); });

  /* ---- Analytics hook: does nothing until Plausible, GA4 or GTM is added to the page ---- */
  function track(name, props) {
    try {
      if (window.plausible) window.plausible(name, { props: props || {} });
      else if (window.gtag) window.gtag("event", name, props || {});
      else if (window.dataLayer) window.dataLayer.push(Object.assign({ event: name }, props || {}));
    } catch (e) {}
  }
  d.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]");
    if (el) track(el.getAttribute("data-track"), { label: el.getAttribute("data-label") || (el.textContent || "").trim().slice(0, 60) });
  });

  /* ---- Logo: a press fires the shutter, then the mark becomes the tool.
          Stills camera on one press, film camera on the next, and back to the mark after a beat ---- */
  $$(".brand").forEach(function (b) {
    var t, back, n = 0;
    b.novaSnap = function () {
      if (reduce) return;
      b.classList.remove("snap"); void b.offsetWidth; b.classList.add("snap");
      clearTimeout(t); t = setTimeout(function () { b.classList.remove("snap"); }, 700);
    };
    function press() {
      if (reduce) return;
      b.novaSnap(); n++;
      b.classList.toggle("is-cam", n % 2 === 1); b.classList.toggle("is-vid", n % 2 === 0);
      clearTimeout(back); back = setTimeout(function () { b.classList.remove("is-cam", "is-vid"); }, 2800);
    }
    b.addEventListener("pointerdown", press);
    b.addEventListener("keydown", function (e) { if (e.key === "Enter") press(); });
  });

  /* ---- Splash: any tap, key or scroll skips it. The CSS timeline also clears it on its own ---- */
  (function () {
    var sp = $("#splash"); if (!sp || !root.classList.contains("splash-on")) return;
    var over = false, evs = ["pointerdown", "keydown", "wheel", "touchstart"];
    function off() { evs.forEach(function (n) { window.removeEventListener(n, skip, true); }); }
    function finish() {
      if (over) return; over = true; off(); root.classList.add("splash-done");
      var b = $(".site-header .brand"); if (b && b.novaSnap) b.novaSnap();
    }
    function skip() {
      if (over) return; off();
      var t = ((d.timeline && d.timeline.currentTime) || performance.now()) / 1000 - .3;
      if (t < (parseFloat(getComputedStyle(root).getPropertyValue("--intro")) || 1.5)) root.style.setProperty("--intro", Math.max(0, t).toFixed(2) + "s"); // start the hero now, not after the full splash
      root.classList.add("splash-skip"); setTimeout(finish, 240);
    }
    evs.forEach(function (n) { window.addEventListener(n, skip, { capture: true, passive: true }); });
    sp.addEventListener("animationend", function (e) { if (e.target === sp && e.animationName.indexOf("spIris") === 0) finish(); });
    setTimeout(finish, 3200);
  })();

  /* ---- Remember where the visitor came from, so each enquiry says how it found you ---- */
  var src = null;
  try {
    src = JSON.parse(sessionStorage.getItem("nova_src") || "null");
    if (!src) {
      var q0 = new URLSearchParams(location.search), ref = "";
      try { ref = d.referrer ? new URL(d.referrer).hostname : ""; } catch (e) {}
      if (ref === location.hostname) ref = "";
      var utm = ["utm_source", "utm_medium", "utm_campaign"].map(function (k) { return q0.get(k); }).filter(Boolean).join(" / ");
      src = { from: utm || ref || "Direct", landing: location.pathname };
      sessionStorage.setItem("nova_src", JSON.stringify(src));
    }
  } catch (e) { src = null; }

  /* ---- One scroll bus for everything that follows the scroll ---- */
  var scrollFns = [], ticking = false, lastY = window.scrollY, vel = 0;
  function runScroll() { ticking = false; var y = window.scrollY; vel = y - lastY; lastY = y; scrollFns.forEach(function (f) { f(y); }); }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }
  window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function mmss(t) { t = Math.floor(t || 0); return pad(Math.floor(t / 60)) + ":" + pad(t % 60); }

  /* ---- Header ---- */
  var header = $(".site-header");
  if (header && header.classList.contains("over")) scrollFns.push(function (y) { header.classList.toggle("scrolled", y > 24); });

  /* ---- Reveal on scroll ---- */
  var rev = $$("[data-reveal]");
  if (rev.length) {
    if (hasIO && !reduce) {
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      rev.forEach(function (el) { rio.observe(el); });
    } else rev.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Hero: the film loads after the page; the pointer is the light ---- */
  var hv = $("#heroVideo"), hero = $(".hero"), heroMedia = $("#heroMedia");
  var heroBtn = $("#heroPlay"), heroPlayed = false;
  if (hv) {
    // The film starts by itself wherever the phone allows it. A phone can refuse (iPhone in Low Power Mode,
    // or a tab that is still in the background), so we ask again at every fair moment.
    // The Play button only shows once it is clear the film will not start alone.
    var heroTries = 0, heroErr = "", heroBtnT = null;
    var playHero = function () {
      if (!hv.getAttribute("src")) {
        hv.muted = true; hv.defaultMuted = true; hv.setAttribute("muted", ""); hv.setAttribute("playsinline", ""); hv.setAttribute("webkit-playsinline", "");
        hv.autoplay = true; hv.preload = "auto";
        hv.src = window.matchMedia("(max-width: 760px)").matches ? hv.getAttribute("data-src-sm") : hv.getAttribute("data-src");
      }
      hv.muted = true; heroTries++;
      var p = hv.play();
      if (p && p.catch) p.catch(function (e) {
        heroErr = (e && e.name) || "refused";
        if (!heroPlayed && heroBtn && !heroBtnT) heroBtnT = setTimeout(function () { if (!heroPlayed) heroBtn.hidden = false; }, 2600);
      });
    };
    var heroAgain = function () { if (!heroPlayed && hv.paused && heroOn !== false && d.visibilityState !== "hidden") playHero(); };
    var heroCues = ["pointerdown", "pointerup", "touchstart", "touchend", "click", "keydown", "scroll", "visibilitychange"];
    hv.addEventListener("playing", function () {
      heroPlayed = true; hv.classList.add("on"); clearTimeout(heroBtnT); if (heroBtn) heroBtn.hidden = true;
      heroCues.forEach(function (n) { d.removeEventListener(n, heroAgain, true); });
    });
    if (heroBtn) heroBtn.addEventListener("click", playHero);
    if (reduce || lite) { if (heroBtn) heroBtn.hidden = false; }
    else {
      var startHero = function () { playHero(); [500, 1400, 2400].forEach(function (ms) { setTimeout(heroAgain, ms); }); };
      if (d.readyState === "complete") startHero(); else window.addEventListener("load", startHero);
      heroCues.forEach(function (n) { d.addEventListener(n, heroAgain, { capture: true, passive: true }); });
      window.addEventListener("pageshow", heroAgain); window.addEventListener("focus", heroAgain);
      hv.addEventListener("canplay", heroAgain);
    }
    // Add ?diag to the address to see on the phone why a film did not start
    if (/[?&]diag\b/.test(location.search)) {
      var dg = d.createElement("pre");
      dg.style.cssText = "position:fixed;left:8px;top:76px;z-index:99;margin:0;padding:8px 10px;max-width:92vw;background:#000;color:#9f9;font:11px/1.4 ui-monospace,Menlo,monospace;white-space:pre-wrap;border:1px solid #333;border-radius:8px;pointer-events:none";
      d.body.appendChild(dg);
      setInterval(function () {
        dg.textContent = ["film check", "reduce motion: " + reduce, "data saver: " + lite, "tab: " + d.visibilityState, "tries: " + heroTries, "last refusal: " + (heroErr || "none"),
          "media error: " + (hv.error ? hv.error.code + " " + (hv.error.message || "") : "none"), "network " + hv.networkState + " · ready " + hv.readyState,
          "paused: " + hv.paused + " · time " + hv.currentTime.toFixed(1), "file: " + ((hv.currentSrc || "not set").split("/").pop()), "played: " + heroPlayed].join("\n");
      }, 500);
    }
  }
  if (heroMedia && !reduce) {
    var shade = $(".hero-shade", heroMedia), hx = null, hy = null, hr = null, px = null, py = null, held = false, heroOn = true, t0 = performance.now();
    var light = function (now) {
      if (heroOn) {
        var r = heroMedia.getBoundingClientRect(), W = r.width, H = r.height, tx, ty;
        if (px !== null) { tx = px - r.left; ty = py - r.top; }
        else { var t = now - t0; tx = W * (0.62 + 0.24 * Math.sin(t / 3300)); ty = H * (0.46 + 0.2 * Math.cos(t / 2500)); }
        var tr = held ? Math.max(W, H) * 1.5 : W < 700 ? Math.max(W, H) * 0.72 : Math.max(Math.min(W, H) * 0.5, W * 0.24);
        if (hx === null) { hx = tx; hy = ty; hr = tr * 2.2; }
        hx += (tx - hx) * 0.075; hy += (ty - hy) * 0.075; hr += (tr - hr) * 0.06;
        shade.style.setProperty("--lx", hx.toFixed(1) + "px"); shade.style.setProperty("--ly", hy.toFixed(1) + "px"); shade.style.setProperty("--lr", hr.toFixed(0) + "px");
      }
      requestAnimationFrame(light);
    };
    requestAnimationFrame(light);
    hero.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; });
    hero.addEventListener("pointerleave", function () { px = py = null; held = false; });
    hero.addEventListener("pointerdown", function (e) { if (!e.target.closest("a,button")) held = true; });
    window.addEventListener("pointerup", function () { held = false; if (!canHover) px = py = null; });
    window.addEventListener("pointercancel", function () { held = false; px = py = null; });
    if (hasIO) new IntersectionObserver(function (es) {
      heroOn = es[0].isIntersecting;
      if (hv && hv.getAttribute("src")) { if (heroOn) { var p = hv.play(); if (p && p.catch) p.catch(noop); } else hv.pause(); }
    }, { threshold: 0.05 }).observe(heroMedia);
  }

  /* ---- Ambient light, lit card edges, labelled cursor, magnetic buttons (mouse only) ---- */
  if (canHover && !reduce) {
    var glow = $(".glow"), cur = $(".cur"), curT = cur && $("span", cur), gx = 0, gy = 0, cx = 0, cy = 0, mx = -999, my = -999, moved = false;
    d.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!moved) { moved = true; gx = cx = mx; gy = cy = my; if (glow) glow.classList.add("on"); }
      var grp = e.target.closest && e.target.closest(".lit-group");
      if (grp) $$(".lit", grp).forEach(function (c) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (mx - r.left) + "px"); c.style.setProperty("--my", (my - r.top) + "px"); });
      if (cur) {
        var el = e.target.closest && e.target.closest("[data-cursor]"), lab = el && !e.target.closest("a.still, .stage-fs") ? el.getAttribute("data-cursor") : "";
        cur.classList.toggle("on", !!lab); if (lab && curT.textContent !== lab) curT.textContent = lab;
      }
    }, { passive: true });
    d.addEventListener("pointerdown", function () { if (cur) cur.classList.add("down"); });
    d.addEventListener("pointerup", function () { if (cur) cur.classList.remove("down"); });
    d.documentElement.addEventListener("pointerleave", function () { if (cur) cur.classList.remove("on"); });
    (function follow() {
      var ck = cur && cur.classList.contains("down") ? 0.7 : 0.34;
      gx += (mx - gx) * 0.12; gy += (my - gy) * 0.12; cx += (mx - cx) * ck; cy += (my - cy) * ck;
      if (glow) glow.style.transform = "translate3d(" + gx.toFixed(1) + "px," + gy.toFixed(1) + "px,0)";
      if (cur) cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      requestAnimationFrame(follow);
    })();
    if (!window.Motion) $$(".magnet").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)"; });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ---- Work: one frame that reshapes itself for each project ---- */
  var reel = $("#reel");
  if (reel) {
    var stage = $(".stage", reel), frame = $("#frame"), sv = $("#stageVideo"), rows = $$(".index a", reel);
    var at = -1, wantSound = false, stageIn = false, auto = !reduce && !lite, stopped = !auto, hoverT = null;
    var stTag = $("#stTag"), stAr = $("#stAr"), stSnd = $("#stSnd"), stTc = $("#stTc"), stSub = $("#stSub"), stCta = $("#stCta");
    var stacked = window.matchMedia("(max-width: 900px)"), fitW = -1;
    var fit = function () {
      var p = rows[Math.max(at, 0)].getAttribute("data-ar").split("/"), a = p[0] / p[1], W = stage.clientWidth, w = W, h = W / a;
      // On phones the stage takes the height of the frame, so wide films leave no dead space
      var H = stacked.matches ? Math.min(window.innerHeight * 0.62, h) : (stage.style.height = "", stage.clientHeight);
      if (h > H) { h = H; w = H * a; }
      if (stacked.matches) stage.style.height = Math.round(h) + "px";
      fitW = window.innerWidth;
      frame.style.width = Math.round(w) + "px"; frame.style.height = Math.round(h) + "px";
    };
    var hasAudio = function () { return rows[at].getAttribute("data-audio") === "1"; };
    var paint = function () {
      var snd = hasAudio() && !sv.muted, paused = sv.paused && stopped;
      frame.classList.toggle("sound", snd); frame.classList.toggle("paused", paused);
      stSnd.textContent = paused ? (canHover ? "Click to play" : "Tap to play") : !hasAudio() ? "Silent film" : snd ? "Sound on" : (canHover ? "Click for sound" : "Tap for sound");
      frame.setAttribute("data-cursor", paused ? "Play" : !hasAudio() ? "Pause" : snd ? "Sound off" : "Sound on");
      var cl = $(".cur.on span"); if (cl && frame.matches(":hover")) cl.textContent = frame.getAttribute("data-cursor");
    };
    var playStage = function () { stopped = false; var p = sv.play(); if (p && p.catch) p.catch(function () { sv.muted = true; var q = sv.play(); if (q && q.catch) q.catch(paint); }); };
    var select = function (i, user) {
      i = (i + rows.length) % rows.length;
      if (i === at) { if (user && sv.paused) playStage(); return; }
      at = i; var r = rows[i];
      rows.forEach(function (x, n) { x.classList.toggle("on", n === i); if (n === i) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); $(".bar", x).style.transform = "scaleX(0)"; });
      frame.classList.remove("live"); frame.style.backgroundImage = 'url("' + r.getAttribute("data-poster") + '")';
      sv.pause(); sv.src = r.getAttribute("href"); sv.muted = !(wantSound && hasAudio());
      stTag.textContent = r.getAttribute("data-tag"); stAr.textContent = r.getAttribute("data-ar").replace("/", ":"); stTc.textContent = "00:00";
      stSub.textContent = r.getAttribute("data-sub");
      var need = r.getAttribute("data-need");
      stCta.textContent = (r.getAttribute("data-cta") || "Like this look? Book a shoot") + " →";
      stCta.setAttribute("href", need ? "#pricing" : "book.html"); stCta.setAttribute("data-need", need || ""); stCta.setAttribute("data-medium", need ? "video" : "");
      fit(); paint();
      var list = r.closest(".index");
      if (list && list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: r.parentNode.offsetLeft - list.offsetLeft - parseFloat(getComputedStyle(list).paddingLeft || 0), behavior: reduce ? "auto" : "smooth" });
      if (user || (stageIn && !stopped)) playStage();
    };
    sv.addEventListener("playing", function () { frame.classList.add("live"); paint(); });
    sv.addEventListener("pause", paint);
    sv.addEventListener("volumechange", paint);
    sv.addEventListener("timeupdate", function () {
      if (!sv.duration) return;
      $(".bar", rows[at]).style.transform = "scaleX(" + (sv.currentTime / sv.duration).toFixed(4) + ")";
      stTc.textContent = mmss(sv.currentTime) + " / " + mmss(sv.duration);
    });
    sv.addEventListener("ended", function () { if (d.fullscreenElement) return; select(at + 1, false); if (stageIn) playStage(); });
    rows.forEach(function (r, i) {
      r.addEventListener("click", function (e) { e.preventDefault(); clearTimeout(hoverT); select(i, true); });
      if (canHover && auto) {
        r.addEventListener("mouseenter", function () { clearTimeout(hoverT); hoverT = setTimeout(function () { select(i, false); if (stageIn) playStage(); }, 140); });
        r.addEventListener("mouseleave", function () { clearTimeout(hoverT); });
      }
    });
    $("#stHit").addEventListener("click", function () {
      if (sv.paused) { playStage(); return; }
      if (hasAudio()) { wantSound = !wantSound; sv.muted = !wantSound; track("reel_sound", { label: wantSound ? "on" : "off" }); }
      else { sv.pause(); stopped = true; }
    });
    var sw = null;
    frame.addEventListener("touchstart", function (e) { sw = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    frame.addEventListener("touchend", function (e) {
      if (!sw) return; var dx = e.changedTouches[0].clientX - sw.x, dy = e.changedTouches[0].clientY - sw.y; sw = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); select(at + (dx < 0 ? 1 : -1), true); }
    });
    $("#stFs").addEventListener("click", function () {
      if (sv.requestFullscreen) sv.requestFullscreen().catch(noop); else if (sv.webkitEnterFullscreen) sv.webkitEnterFullscreen();
    });
    d.addEventListener("fullscreenchange", function () { sv.controls = d.fullscreenElement === sv; });
    if (hasIO) new IntersectionObserver(function (es) {
      stageIn = es[0].isIntersecting;
      if (stageIn) { if (!stopped) playStage(); } else { sv.pause(); if (wantSound) { wantSound = false; sv.muted = true; } }
    }, { threshold: 0.35 }).observe(stage);
    window.addEventListener("resize", function () { if (window.innerWidth !== fitW) fit(); }); // ignore address-bar resizes
    select(0, false);
    $$("[data-pick]").forEach(function (a) { a.addEventListener("click", function () { select(+a.getAttribute("data-pick"), true); }); });
  }

  /* ---- Tickers: the photo rows and the text banners share one drag engine ----
     Each one drifts on its own, surges with the scroll, and can be grabbed.
     Let go and it keeps the speed and direction you gave it, then eases back to a drift. */
  var strip = $("#strip");
  if (strip && reduce) strip.classList.add("static");
  if (!reduce) {
    var tickers = [], scrollDir = 1;
    var makeTicker = function (view, track, set, base, followScroll, dragClassEl) {
      var o = { x: 0, v: 0, w: 0, speed: Math.abs(base), sign: base < 0 ? -1 : 1, dir: base < 0 ? -1 : 1, follow: followScroll, on: !hasIO, g: null, held: false, justDragged: false, track: track };
      var lastVw = -1;
      var build = function (force) {
        var vw = window.innerWidth;
        if (!force && vw === lastVw) return; // phones fire resize when the address bar moves; ignore those
        lastVw = vw;
        [].slice.call(track.children).forEach(function (c) { if (c !== set) track.removeChild(c); });
        o.w = set.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
        if (!o.w) return;
        for (var n = Math.ceil(vw / o.w) + 1, i = 0; i < n; i++) {
          var c = set.cloneNode(true); c.setAttribute("data-clone", ""); c.setAttribute("aria-hidden", "true");
          $$("button,a", c).forEach(function (el) { el.tabIndex = -1; });
          track.appendChild(c);
        }
      };
      build(true);
      window.addEventListener("resize", function () { build(false); });
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { build(true); });
      if (hasIO) new IntersectionObserver(function (es) { o.on = es[0].isIntersecting; }, { rootMargin: "160px" }).observe(view);

      var grab = function (id, x, y, touch) {
        o.g = { id: id, sx: x, sy: y, lx: x, lt: performance.now(), vx: 0, active: false, touch: !!touch };
        o.held = true; // grabbing stops the drift straight away
      };
      var pull = function (x, y) {
        var g = o.g, now = performance.now();
        if (!g.active) {
          var tx = x - g.sx, ty = y - g.sy;
          if (Math.abs(tx) < 6 && Math.abs(ty) < 6) return;
          if (Math.abs(ty) > Math.abs(tx)) { o.g = null; o.held = false; return; } // a vertical move is a page scroll, not a drag
          g.active = true; g.lx = x; g.lt = now;
          (dragClassEl || view).classList.add("dragging");
          if (!g.touch) try { view.setPointerCapture(g.id); } catch (err) {}
          return;
        }
        var dx = x - g.lx, dt = Math.max(now - g.lt, 1);
        o.x -= dx;
        g.vx = g.vx * 0.55 + (-dx / dt * 16.67) * 0.45; // smoothed speed in px per frame
        g.lx = x; g.lt = now;
      };
      var letGo = function () {
        var g = o.g; if (!g) return;
        o.g = null; o.held = false;
        if (!g.active) return;
        (dragClassEl || view).classList.remove("dragging");
        o.v = performance.now() - g.lt > 90 ? 0 : clamp(g.vx, -70, 70); // paused before letting go means no throw
        if (Math.abs(o.v) > 1.2) o.dir = o.v > 0 ? 1 : -1;               // keep going the way it was pushed
        o.justDragged = true; setTimeout(function () { o.justDragged = false; }, 80);
      };
      // Mouse and pen use pointer events. Fingers use touch events, which every phone browser delivers the same way.
      var touchy = "ontouchstart" in window;
      var byFinger = function (e) { return touchy && e.pointerType === "touch"; };
      view.addEventListener("pointerdown", function (e) { if (!e.button && !byFinger(e)) grab(e.pointerId, e.clientX, e.clientY, false); });
      view.addEventListener("pointermove", function (e) { if (o.g && !o.g.touch && e.pointerId === o.g.id && !byFinger(e)) pull(e.clientX, e.clientY); });
      var release = function (e) { if (o.g && !o.g.touch && e.pointerId === o.g.id) letGo(); };
      view.addEventListener("pointerup", release);
      view.addEventListener("pointercancel", release);
      view.addEventListener("lostpointercapture", release);
      if (touchy) {
        var finger = function (list) { for (var i = 0; i < list.length; i++) if (o.g && list[i].identifier === o.g.id) return list[i]; return null; };
        view.addEventListener("touchstart", function (e) {
          if (e.touches.length !== 1) { if (o.g && o.g.touch) letGo(); return; }
          grab(e.touches[0].identifier, e.touches[0].clientX, e.touches[0].clientY, true);
        }, { passive: true });
        view.addEventListener("touchmove", function (e) {
          if (!o.g || !o.g.touch) return;
          var t = finger(e.touches); if (!t) return;
          pull(t.clientX, t.clientY);
          if (o.g && o.g.active && e.cancelable) e.preventDefault(); // the row has the swipe, the page stays still
        }, { passive: false });
        view.addEventListener("touchend", function (e) { if (o.g && o.g.touch && !finger(e.touches)) letGo(); });
        view.addEventListener("touchcancel", function () { if (o.g && o.g.touch) letGo(); });
      }
      view.addEventListener("click", function (e) { if (o.justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
      view.addEventListener("dragstart", function (e) { e.preventDefault(); });
      // Two-finger sideways swipe on a trackpad moves it too
      view.addEventListener("wheel", function (e) {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
        e.preventDefault(); o.x += e.deltaX; o.v = clamp(e.deltaX * 0.1, -25, 25); // trackpads already send their own glide
        if (Math.abs(e.deltaX) > 3) o.dir = e.deltaX > 0 ? 1 : -1;
      }, { passive: false });
      tickers.push(o);
      return o;
    };

    if (strip) $$(".strip-row", strip).forEach(function (row) {
      var o = makeTicker(row, row, $(".set", row), 0.5 * -(+row.getAttribute("data-dir") || -1), false, strip);
      if (o.sign < 0) o.x = o.w * 0.5;
    });
    $$("[data-mq]").forEach(function (mq) {
      var track = mq.firstElementChild;
      makeTicker(mq, track, track.firstElementChild, 0.75 * (+mq.getAttribute("data-mq") || 1), true, null);
      mq.classList.add("mq-js");
    });

    if (tickers.length) {
      var lastT = performance.now();
      (function run(now) {
        var k = Math.min(now - lastT, 60) / 16.67; lastT = now;
        if (Math.abs(vel) > 1) scrollDir = vel > 0 ? 1 : -1;
        var boost = Math.min(Math.abs(vel), 90) * 0.07;
        tickers.forEach(function (o) {
          if (!o.on || !o.w) return;
          if (o.g && o.g.active) { /* the pointer is moving it */ }
          else {
            var dir = o.follow && Math.abs(vel) > 1 ? (o.dir = scrollDir * o.sign) : o.dir;
            var target = o.held ? 0 : dir * (o.speed + boost);
            o.v += (target - o.v) * (1 - Math.pow(o.held ? 0.6 : 0.95, k));
            o.x += o.v * k;
          }
          var m = ((o.x % o.w) + o.w) % o.w;
          o.track.style.transform = "translate3d(" + (-m).toFixed(2) + "px,0,0)";
        });
        vel *= Math.pow(0.9, k);
        requestAnimationFrame(run);
      })(lastT);
    }
  }

  /* ---- Photo lightbox ---- */
  var lb = $("#lb"), stills = $$("button.still").filter(function (b) { return !b.closest("[data-clone]"); });
  if (lb && stills.length) {
    var lbImg = $("#lbImg"), lbCap = $("#lbCap"), li = 0;
    var showStill = function (i) {
      li = (i + stills.length) % stills.length;
      var b = stills[li], im = $("img", b);
      lbImg.src = b.getAttribute("data-full"); lbImg.alt = im.alt;
      lbCap.textContent = im.alt + " · " + (li + 1) + " of " + stills.length;
    };
    d.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button.still"); if (!b) return;
      var full = b.getAttribute("data-full"), i = stills.map(function (x) { return x.getAttribute("data-full"); }).indexOf(full);
      if (!lb.showModal) { window.open(full, "_blank"); return; }
      showStill(Math.max(i, 0)); lb.showModal(); track("photo_open", { label: $("img", b).alt });
    });
    $(".lb-nav.prev", lb).addEventListener("click", function () { showStill(li - 1); });
    $(".lb-nav.next", lb).addEventListener("click", function () { showStill(li + 1); });
    lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") showStill(li - 1); if (e.key === "ArrowRight") showStill(li + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.closest("[data-close]")) lb.close(); });
    var tx0 = null;
    lb.addEventListener("touchstart", function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (tx0 === null) return; var dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 50) showStill(li + (dx < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---- Film viewer (service pages): a poster opens the film with sound and controls ---- */
  var vb = $("#vb"), vbv = vb && $("video", vb);
  if (vb && vbv && vb.showModal) {
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-film]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var ar = (a.getAttribute("data-ar") || "16/9").split("/");
      vb.style.setProperty("--arn", (ar[0] / ar[1]).toFixed(4));
      vbv.poster = a.getAttribute("data-poster") || ""; vbv.src = a.getAttribute("href");
      $("#vbCap").textContent = a.getAttribute("data-cap") || "";
      vb.showModal();
      var p = vbv.play(); if (p && p.catch) p.catch(function () {});
      track("film_open", { label: a.getAttribute("data-label") });
    });
    vb.addEventListener("click", function (e) { if (e.target === vb || e.target.closest("[data-close]")) vb.close(); });
    vb.addEventListener("close", function () { vbv.pause(); vbv.removeAttribute("src"); vbv.load(); });
  }

  /* ---- Pricing: pick what you're shooting ---- */
  var seg = $(".seg"), setNeed = null;
  if (seg) {
    var tabs = $$("[role=tab]", seg), panels = $$(".ppanel");
    setNeed = function (id, quiet, medium) {
      if (!tabs.some(function (t) { return t.getAttribute("data-need") === id; })) return false;
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-need") === id;
        t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
        if (on && seg.scrollWidth > seg.clientWidth) seg.scrollTo({ left: t.offsetLeft - seg.clientWidth / 2 + t.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-need") !== id; });
      $$(".pgroup").forEach(function (g) { g.classList.toggle("hit", !!medium && g.closest(".ppanel").getAttribute("data-need") === id && g.getAttribute("data-medium") === medium); });
      if (!quiet) track("pricing_need", { label: id });
      d.dispatchEvent(new CustomEvent("nova:need", { detail: { id: id, quiet: !!quiet } }));
      return true;
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { setNeed(t.getAttribute("data-need")); });
      t.addEventListener("keydown", function (e) {
        var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); }
      });
    });
    var initial = new URLSearchParams(location.search).get("need") || (location.hash.match(/^#pricing-(\w+)/) || [])[1];
    if (!setNeed(initial || "", true)) setNeed(tabs[0].getAttribute("data-need"), true);
    if (initial) { var ps = $("#pricing"); if (ps) setTimeout(function () { ps.scrollIntoView(); }, 0); }
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-need]");
      if (a && a.getAttribute("data-need")) setNeed(a.getAttribute("data-need"), false, a.getAttribute("data-medium") || "");
    });
  }

  /* ---- Brief: "I'm planning ___ and I need ___" → a price ---- */
  var bNeed = $("#bNeed"), bMed = $("#bMed"), bGo = $("#bGo"), bPrice = $("#bPrice");
  if (bNeed && bMed && bGo) {
    var FROM = { brands: { video: 350, photo: 500, both: 1300 }, events: { video: 750, photo: 350, both: 1200 }, weddings: { video: 1400, photo: 375, both: 2600 }, realestate: { video: 300, photo: 199, both: 499 }, portraits: { photo: 175 } };
    var ruler = d.createElement("span"), shown = 350, tween = null;
    ruler.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0";
    d.body.appendChild(ruler);
    var sizeSel = function (sel) {
      var cs = getComputedStyle(sel); ruler.style.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; ruler.style.letterSpacing = cs.letterSpacing;
      ruler.textContent = sel.options[sel.selectedIndex].text;
      sel.style.width = Math.ceil(ruler.getBoundingClientRect().width + parseFloat(cs.fontSize) * 0.72) + "px";
    };
    var money = function (n) { return "$" + Math.round(n).toLocaleString("en-CA"); };
    var syncBrief = function (quiet) {
      var only = bNeed.value === "portraits";
      [].forEach.call(bMed.options, function (o) { o.disabled = only && o.value !== "photo"; });
      if (only) bMed.value = "photo";
      var to = FROM[bNeed.value][bMed.value], from = shown, t0 = performance.now();
      cancelAnimationFrame(tween);
      if (reduce || quiet) { shown = to; bPrice.textContent = money(to); }
      else (function step(now) { var k = clamp((now - t0) / 450, 0, 1); k = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * k; bPrice.textContent = money(shown); if (k < 1) tween = requestAnimationFrame(step); })(t0);
      bGo.setAttribute("data-need", bNeed.value); bGo.setAttribute("data-medium", bMed.value);
      sizeSel(bNeed); sizeSel(bMed);
      if (!quiet) track("brief_change", { label: bNeed.value + " / " + bMed.value });
    };
    bNeed.addEventListener("change", function () { syncBrief(); }); bMed.addEventListener("change", function () { syncBrief(); });

    /* A menu that belongs to the page, in place of the system pop-up.
       The real <select> stays in the DOM as the source of truth and the no-JavaScript fallback. */
    var menus = [];
    var closeMenus = function (except) { menus.forEach(function (m) { if (m !== except) m.close(false); }); };
    [bNeed, bMed].forEach(function (sel) {
      var pick = sel.parentNode, btn = d.createElement("button"), list = d.createElement("ul"), label = sel.getAttribute("aria-label") || "";
      btn.type = "button"; btn.className = "pick-btn"; btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
      list.className = "pick-menu"; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", label); list.hidden = true;
      [].forEach.call(sel.options, function (o) {
        var li = d.createElement("li"); li.setAttribute("role", "option"); li.setAttribute("data-v", o.value); li.tabIndex = -1; li.textContent = o.text; list.appendChild(li);
      });
      pick.appendChild(btn); pick.appendChild(list); pick.classList.add("js");
      var items = [].slice.call(list.children);
      var m = {
        refresh: function () {
          btn.textContent = sel.options[sel.selectedIndex].text; btn.setAttribute("aria-label", label + " " + btn.textContent);
          items.forEach(function (li, i) { li.setAttribute("aria-selected", i === sel.selectedIndex ? "true" : "false"); if (sel.options[i].disabled) li.setAttribute("aria-disabled", "true"); else li.removeAttribute("aria-disabled"); });
        },
        open: function () {
          closeMenus(m); m.refresh(); list.style.setProperty("--shift", "0px"); list.hidden = false; btn.setAttribute("aria-expanded", "true");
          var left = pick.getBoundingClientRect().left, over = left + list.offsetWidth - (d.documentElement.clientWidth - 12); // keep it on screen on narrow phones
          if (over > 0) list.style.setProperty("--shift", -Math.min(over, left - 12) + "px");
          (items[sel.selectedIndex] || items[0]).focus({ preventScroll: true });
        },
        close: function (refocus) { if (list.hidden) return; list.hidden = true; btn.setAttribute("aria-expanded", "false"); if (refocus) btn.focus({ preventScroll: true }); },
        choose: function (li) {
          if (!li || li.getAttribute("aria-disabled") === "true") return;
          sel.value = li.getAttribute("data-v"); sel.dispatchEvent(new Event("change", { bubbles: true })); m.close(true);
        }
      };
      var move = function (from, step) { // next option that can be chosen
        for (var i = from + step; i >= 0 && i < items.length; i += step) if (items[i].getAttribute("aria-disabled") !== "true") { items[i].focus({ preventScroll: true }); return; }
      };
      btn.addEventListener("click", function () { if (list.hidden) m.open(); else m.close(true); });
      btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); m.open(); } });
      list.addEventListener("click", function (e) { m.choose(e.target.closest("li")); });
      list.addEventListener("keydown", function (e) {
        var i = items.indexOf(d.activeElement), k = e.key;
        if (k === "ArrowDown") { e.preventDefault(); move(i, 1); }
        else if (k === "ArrowUp") { e.preventDefault(); move(i, -1); }
        else if (k === "Home") { e.preventDefault(); move(-1, 1); }
        else if (k === "End") { e.preventDefault(); move(items.length, -1); }
        else if (k === "Enter" || k === " ") { e.preventDefault(); m.choose(items[i]); }
        else if (k === "Escape") { e.preventDefault(); e.stopPropagation(); m.close(true); }
        else if (k === "Tab") m.close(false);
        else if (k.length === 1) { var hit = items.filter(function (li) { return li.textContent.replace(/^an? /, "").toLowerCase().indexOf(k.toLowerCase()) === 0 && li.getAttribute("aria-disabled") !== "true"; })[0]; if (hit) hit.focus({ preventScroll: true }); }
      });
      menus.push(m);
    });
    var refreshMenus = function () { menus.forEach(function (m) { m.refresh(); }); };
    bNeed.addEventListener("change", refreshMenus); bMed.addEventListener("change", refreshMenus);
    d.addEventListener("pointerdown", function (e) { if (!e.target.closest || !e.target.closest(".pick")) closeMenus(null); });
    window.addEventListener("resize", function () { closeMenus(null); });
    refreshMenus();
    window.addEventListener("resize", function () { sizeSel(bNeed); sizeSel(bMed); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { sizeSel(bNeed); sizeSel(bMed); });
    syncBrief(true);
  }

  /* ---- About: the words light up as they pass through the screen ---- */
  var st = $("#statement"), words = [];
  if (st && !reduce) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
    words = $$(".w", st);
    scrollFns.push(function () {
      var r = st.getBoundingClientRect(), vh = window.innerHeight, p = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.36), 0, 1), n = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
    });
  } else if (st) st.classList.add("lit-all");

  /* ---- Process timeline: the scroll is the playhead ---- */
  var tl = $("#tl");
  if (tl) {
    var tlItems = $$("li", tl);
    if (reduce) tlItems.forEach(function (li) { li.classList.add("on"); });
    else scrollFns.push(function () {
      var r = tl.getBoundingClientRect(), vh = window.innerHeight, p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.22), 0, 1);
      tl.style.setProperty("--p", p.toFixed(3));
      tlItems.forEach(function (li, i) {
        li.classList.toggle("on", p > i / tlItems.length + 0.04);
        li.style.setProperty("--d", (1 - clamp((p - i / tlItems.length - 0.02) / 0.2, 0, 1)).toFixed(3)); // its storyboard frame is pencilled in
      });
    });
  }

  /* ---- Kit sketches: each one is drawn as it scrolls into view, like a storyboard being pencilled in ---- */
  var kits = $$("[data-kit]");
  if (kits.length && !reduce) scrollFns.push(function () {
    var vh = window.innerHeight;
    kits.forEach(function (k) {
      if (!k.offsetParent) return;
      var r = k.getBoundingClientRect(); if (r.bottom < -120 || r.top > vh + 120) return;
      var p = clamp((vh * 0.98 - r.top) / (vh * 0.46), 0, 1);
      k.style.setProperty("--d", (1 - p).toFixed(3));
      k.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -0.05).toFixed(1));
    });
  });

  /* ---- Storyboard motion: shot list ticks, the slate, rack focus, frame lines, the contact sheet ---- */
  // Shot list: each package is ticked as it comes into view
  var prows = $$(".prow");
  if (prows.length) {
    if (reduce || !hasIO) prows.forEach(function (r) { r.classList.add("tk"); });
    else {
      var tickIO = new IntersectionObserver(function (es) {
        var n = 0;
        es.forEach(function (en) { if (!en.isIntersecting) return; en.target.style.setProperty("--ti", n++); en.target.classList.add("tk"); tickIO.unobserve(en.target); });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.6 });
      prows.forEach(function (r) { tickIO.observe(r); });
    }
  }
  // Slate: a clapper beside each scene number, shut when the section starts
  var kickers = $$(".kicker").filter(function (k) { return $("b", k); });
  if (kickers.length) {
    var CLAP = '<svg class="clap" viewBox="0 0 22 20" aria-hidden="true" focusable="false"><path d="M2.5 8.5h17V18h-17z"/><g class="cs"><path d="M2.5 4.5h17v4h-17z"/><path d="M7.5 4.5l-2 4M12.5 4.5l-2 4M17.5 4.5l-2 4"/></g></svg>';
    kickers.forEach(function (k) { k.insertAdjacentHTML("afterbegin", CLAP); });
    if (reduce || !hasIO) kickers.forEach(function (k) { k.classList.add("clapped"); });
    else {
      var clapIO = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("clapped"); clapIO.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -14% 0px", threshold: 1 });
      kickers.forEach(function (k) { clapIO.observe(k); });
    }
  }
  // Rack focus on headings, and the frame lines that settle around the film
  var racks = $$(".sec-head .h2"), stageEl = $(".stage"), frameEl = $("#frame");
  if (!reduce && (racks.length || stageEl)) scrollFns.push(function () {
    var vh = window.innerHeight;
    racks.forEach(function (h) {
      var r = h.getBoundingClientRect(); if (r.bottom < -60 || r.top > vh + 60) return;
      var f = clamp((vh * 0.97 - r.top) / (vh * 0.3), 0, 1), soft = f < 1;
      if (soft) h.style.setProperty("--rf", ((1 - f) * 6).toFixed(2));
      if (h.novaSoft !== soft) { h.novaSoft = soft; h.classList.toggle("rf", soft); }
    });
    if (stageEl && frameEl) {
      var s = stageEl.getBoundingClientRect(); if (s.bottom < -60 || s.top > vh + 60) return;
      var fp = clamp((vh * 0.96 - s.top) / (vh * 0.5), 0, 1);
      stageEl.style.setProperty("--fp", fp.toFixed(3)); frameEl.classList.toggle("settled", fp >= 1);
    }
  });
  // Contact sheet: the photo rows come in as negatives and develop once they are well on screen
  if (strip && !reduce && hasIO && strip.getBoundingClientRect().top > window.innerHeight * 0.9) {
    strip.classList.add("neg");
    var devIO = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      devIO.disconnect(); strip.classList.add("dev");
      setTimeout(function () { strip.classList.remove("neg", "dev"); }, 1400);
    }, { rootMargin: "0px 0px -36% 0px", threshold: 0 });
    devIO.observe(strip);
  }

  /* ---- Rail: sections as clips on an edit timeline, with a running timecode ---- */
  var rail = $("#rail"), mprog = $(".mbar-prog");
  var scenes = $$("[data-rail]");
  if (rail && scenes.length) {
    var railBtns = scenes.map(function (sc) {
      var b = d.createElement("button"); b.type = "button"; b.innerHTML = "<span>" + sc.getAttribute("data-rail") + "</span><i></i>";
      b.addEventListener("click", function () { if (window.novaScrollTo) window.novaScrollTo(sc); else sc.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
      rail.appendChild(b); return b;
    });
    var tc = d.createElement("div"); tc.className = "tc"; rail.appendChild(tc);
    scrollFns.push(function (y) {
      var max = d.documentElement.scrollHeight - window.innerHeight, p = max > 0 ? clamp(y / max, 0, 1) : 0, f = Math.floor(p * 24 * 90), s = Math.floor(f / 24);
      tc.textContent = "00:" + pad(Math.floor(s / 60)) + ":" + pad(s % 60) + ":" + pad(f % 24);
      var mid = window.innerHeight * 0.4;
      scenes.forEach(function (sc, i) { var r = sc.getBoundingClientRect(); railBtns[i].classList.toggle("on", r.top <= mid && r.bottom > mid); });
      if (mprog) mprog.style.setProperty("--sp", p.toFixed(3));
    });
  }
  onScroll();

  /* ---- Mobile bar: the left side always leads to the next chapter ---- */
  var mNext = $("#mbarNext");
  if (mNext && scenes.length) {
    var nextScene = null;
    scrollFns.push(function () {
      var mid = window.innerHeight * 0.4, idx = 0;
      scenes.forEach(function (sc, i) { if (sc.getBoundingClientRect().top <= mid) idx = i; });
      var n = scenes[idx + 1] || null; if (n === nextScene && mNext.getAttribute("data-set")) return;
      nextScene = n; mNext.setAttribute("data-set", "1"); mNext.classList.toggle("up", !n);
      $("small", mNext).textContent = n ? "Next" : "Back to";
      $("span", mNext).textContent = n ? n.getAttribute("data-rail") : "Top";
    });
    mNext.addEventListener("click", function () {
      var t = nextScene || $("#top") || d.body;
      if (window.novaScrollTo) window.novaScrollTo(nextScene ? t : 0);
      else window.scrollTo({ top: nextScene ? t.getBoundingClientRect().top + window.scrollY - 70 : 0, behavior: reduce ? "auto" : "smooth" });
    });
    onScroll();
  }

  /* ---- Sticky mobile call to action ---- */
  var mbar = $(".mbar"), contact = $("#contact");
  if (mbar && hero && hasIO) {
    d.body.classList.add("has-mbar");
    var pastHero = false, atContact = false;
    var syncBar = function () { var on = pastHero && !atContact; mbar.classList.toggle("show", on); d.body.classList.toggle("bar-on", on); };
    new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; syncBar(); }, { threshold: 0 }).observe($(".cta-row", hero) || hero);
    if (contact) new IntersectionObserver(function (es) { atContact = es[0].isIntersecting; syncBar(); }, { threshold: 0.12 }).observe(contact);
  }

  /* ---- Text areas grow with what is typed ---- */
  $$(".f textarea").forEach(function (t) {
    var grow = function () { t.style.height = "auto"; t.style.height = Math.max(t.scrollHeight, 96) + "px"; };
    t.addEventListener("input", grow);
  });

  /* ---- Forms ---- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  $$("form[data-nova-form]").forEach(function (form) {
    var done = $("#" + form.getAttribute("data-done")), err = $(".formerr", form), go = $("[type=submit]", form);
    var goLabel = go.textContent, q = new URLSearchParams(location.search);
    var steps = $$(".step", form), cur = 0, pkg = $("select[name=Package]", form);
    var started = false;

    if (q.get("sent") && done) { form.hidden = true; done.hidden = false; }

    // Pre-select the package and service from a "Book this" link
    function svcFor(opt) { var g = (opt && opt.parentNode.label) || ""; return /^Video/.test(g) ? "Video" : /^Photo/.test(g) ? "Photo" : /Bundle/.test(g) ? "Video + Photo" : /Retainer/.test(g) ? "Monthly content" : null; }
    function checkSvc(v) { var r = v && $$('input[name="Service"]', form).filter(function (x) { return x.value === v; })[0]; if (r) r.checked = true; return !!r; }
    if (pkg) {
      var want = q.get("package"), opt = want && $$("option", pkg).filter(function (o) { return o.value === want; })[0];
      if (opt) { pkg.value = want; checkSvc(q.get("service") || svcFor(opt)); }
      else checkSvc(q.get("service"));
      var sel = $("#sel"), isCustom = function () { return pkg.selectedIndex <= 0; };
      // Add-ons that fit the chosen package, and a running estimate
      var addBox = $("[data-addons]", form), est = $("#est");
      var syncAddons = function () {
        if (!addBox) return;
        var o = pkg.options[pkg.selectedIndex], g = (o.parentNode.label || ""), kind = isCustom() ? "" : /^Video/.test(g) ? "Video" : /^Photo/.test(g) ? "Photo" : "";
        var any = false, total = 0, m = o.textContent.match(/\$([\d,]+)(\/month)?\s*$/);
        $$("label[data-for]", addBox).forEach(function (l) {
          var show = l.getAttribute("data-for") === kind, box = $("input", l);
          l.hidden = !show; if (!show) box.checked = false; else any = true;
          if (box.checked) total += +box.getAttribute("data-price");
        });
        addBox.hidden = !any;
        if (est) {
          est.hidden = !(m && total > 0);
          if (m && total > 0) $("b", est).textContent = "$" + (parseInt(m[1].replace(/,/g, ""), 10) + total).toLocaleString("en-CA");
        }
      };
      if (addBox) addBox.addEventListener("change", syncAddons);
      var syncPkg = function () {
        var o = pkg.options[pkg.selectedIndex], custom = isCustom();
        if (sel) {
          sel.hidden = custom;
          if (!custom) { var parts = o.textContent.split(" · "), price = parts.pop(); $("b", sel).textContent = parts.join(" · "); $("strong", sel).textContent = price; }
        }
        $$("[data-if-custom]", form).forEach(function (el) { el.hidden = !custom; });
        syncAddons();
        $$("[data-req-if-custom]", form).forEach(function (el) { var i = $("i", el); if (i) i.hidden = !custom; var s = $("small", el); if (s) s.hidden = custom; });
      };
      pkg.addEventListener("change", function () { syncPkg(); if (!isCustom()) { var s = svcFor(pkg.options[pkg.selectedIndex]); if (s && !$('input[name="Service"]:checked', form)) checkSvc(s); } });
      syncPkg();
    } else checkSvc(q.get("service"));

    var date = $("input[type=date]", form);
    if (date) { var t = new Date(); date.min = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

    function fieldBad(f) {
      if (f.hasAttribute("data-chips")) return !$('input[type=radio]:checked', f);
      if (f.hasAttribute("data-req-if-custom") && pkg && pkg.selectedIndex > 0) return false;
      var el = $("input,textarea,select", f), v = el.value.trim();
      return !v || (el.type === "email" && !EMAIL.test(v));
    }
    function validate(scope) {
      var first = null;
      $$("[data-req],[data-req-if-custom]", scope || form).forEach(function (f) {
        var bad = fieldBad(f); f.classList.toggle("err", bad);
        var el = $("input,textarea,select", f); if (el) el.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad && !first) first = f;
      });
      return first;
    }
    function focusField(f) {
      var el = $("input,textarea,select", f) || f;
      el.focus({ preventScroll: true }); f.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
    function clearErr(e) { var f = e.target.closest(".f.err"); if (f) f.classList.remove("err"); if (!started) { started = true; track("form_start", { label: form.id }); } }
    form.addEventListener("input", clearErr); form.addEventListener("change", clearErr);

    // Two short steps instead of one long form
    function showStep(i, focus) {
      cur = i;
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      var bar = $(".prog-bar i", form), lab = $(".prog-lab", form);
      if (bar) bar.style.width = ((i + 1) / steps.length * 100) + "%";
      if (lab) lab.textContent = "Step " + (i + 1) + " of " + steps.length;
      if (focus) {
        var top = form.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.5) form.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
        var el = $("input:not([type=hidden]):not([type=radio]),select,textarea", steps[i]); if (el && canHover) el.focus({ preventScroll: true });
      }
    }
    function nextStep() { var bad = validate(steps[cur]); if (bad) { focusField(bad); return; } track("form_step", { label: form.id + " step " + (cur + 2) }); showStep(cur + 1, true); }
    if (steps.length > 1) {
      showStep(0);
      $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", nextStep); });
      $$("[data-back]", form).forEach(function (b) { b.addEventListener("click", function () { showStep(cur - 1, true); }); });
    }

    function info(msg, isInfo) { if (!err) return; err.textContent = msg || ""; err.classList.toggle("show", !!msg); err.classList.toggle("info", !!isInfo); }

    form.addEventListener("submit", function (e) {
      e.preventDefault(); info("");
      if (steps.length > 1 && cur < steps.length - 1) { nextStep(); return; }
      var bad = validate();
      if (bad) { var st = bad.closest(".step"); if (st && steps.indexOf(st) !== cur) showStep(steps.indexOf(st)); focusField(bad); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { if (v !== "") data[k] = data[k] && k === "Add-ons" ? data[k] + ", " + v : v; });
      var estB = $("#est:not([hidden]) b"); if (estB) data["Estimated total"] = estB.textContent + " (package + add-ons, to be confirmed)";
      if (data.botcheck) return; // bot
      data.subject = "New " + (form.getAttribute("data-kind") || "booking request") + " · " + (data.Name || "") + (data.Service ? " · " + data.Service : "");
      if (src) { data["Found us via"] = src.from; data["First page"] = src.landing; }
      delete data.redirect; delete data.botcheck;
      go.disabled = true; go.textContent = "Sending…";
      var finished = false;
      var slow = setTimeout(function () { if (!finished) { go.textContent = "Still sending…"; info("Almost there. Keep this page open.", true); } }, 6000);
      var ctrl = window.AbortController ? new AbortController() : null;
      var limit = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
      // Plan B: the standard (non-JavaScript) send, which always answers.
      function sendTheClassicWay() {
        if (finished) return; finished = true; clearTimeout(slow); clearTimeout(limit);
        var s = $('input[name="subject"]', form); if (s) s.value = data.subject;
        HTMLFormElement.prototype.submit.call(form);
      }
      fetch(form.action, {
        method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (finished) return;
          if (!res.ok || res.j.success === false || String(res.j.success) === "false") return sendTheClassicWay();
          finished = true; clearTimeout(slow); clearTimeout(limit); info("");
          track("lead_sent", { label: form.id, service: data.Service || "", package: data.Package || "" });
          if (done) {
            var m = $("[data-donemsg]", done);
            if (m) m.textContent = "Thanks, " + String(data.Name || "").trim().split(" ")[0] + ". It’s with us now. We’ll write back to " + data.email + " within a day.";
            form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
            done.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
          }
          go.disabled = false; go.textContent = goLabel;
        })
        .catch(sendTheClassicWay);
    });
  });
})();
