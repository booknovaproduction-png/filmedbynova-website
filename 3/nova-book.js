/* Filmed by Nova · guided booking
   Every Book button opens this sheet over the page: one question per screen,
   each answered with a single tap, ending in a two-field form.
   Without JavaScript, or in a browser without <dialog>, the same links simply
   open book.html, so nothing here is required for booking to work.           */
(function () {
  "use strict";
  var d = document, sheet = d.getElementById("sheet"), src = d.getElementById("catalog");
  if (!sheet || !sheet.showModal || !src) return;
  var CAT; try { CAT = JSON.parse(src.textContent); } catch (e) { return; }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function num(p) { return parseInt(String(p).replace(/[^0-9]/g, ""), 10) || 0; }
  function money(n) { return "$" + n.toLocaleString("en-CA"); }

  var NEED_DESC = { brands: "Reels, product and brand photos", events: "Launches, parties, conferences", weddings: "Films, photos, engagements", realestate: "Listing photos and walkthroughs", portraits: "Professionals, creators, teams" };
  var MED = {
    video:   { label: "Video", service: "Video" },
    photo:   { label: "Photos", service: "Photo" },
    both:    { label: "Video and photos together", service: "Video + Photo" },
    monthly: { label: "Monthly content", service: "Monthly content" }
  };
  var steps = $$(".sheet-step", sheet), byName = {};
  steps.forEach(function (s) { byName[s.getAttribute("data-step")] = s; });
  var count = $("#sheetCount"), prog = $("#sheetProg"), back = $("#sheetBack"), crumb = $("#sheetCrumb");
  var form = $("#sheetForm"), notes = $("#sheetNotes"), full = $("#sheetFull");
  var state = { need: null, medium: null, pkg: null }, trail = [], cur = "need";

  function needOf(id) { return CAT.filter(function (n) { return n.id === id; })[0] || null; }
  function groupOf(n, m) { return n ? n.groups.filter(function (g) { return g.medium === m; })[0] || null : null; }
  function tierOf(value) {
    var hit = null;
    CAT.forEach(function (n) { n.groups.forEach(function (g) { g.tiers.forEach(function (t) { if (t.value === value) hit = { need: n, group: g, tier: t }; }); }); });
    return hit;
  }
  function from(tiers) { // per-person add-ons are not a starting price
    var own = tiers.filter(function (t) { return !/person/.test(t.small); });
    return Math.min.apply(null, (own.length ? own : tiers).map(function (t) { return num(t.price); }));
  }

  function opt(v, name, desc, price, small, note, on) {
    return '<button type="button" class="opt' + (on ? " on" : "") + '" data-v="' + esc(v) + '"><span class="opt-n">' + esc(name) + (note ? "<i>" + esc(note) + "</i>" : "") + "</span>" +
      (desc ? '<span class="opt-d">' + esc(desc) + "</span>" : "") + '<span class="opt-p">' + (price ? esc(price) : "") + (small ? "<small>" + esc(small) + "</small>" : "") + '</span><span class="arr" aria-hidden="true">→</span></button>';
  }

  /* ---- What each step shows ---- */
  var render = {
    need: function () {
      $("#optNeed").innerHTML = CAT.map(function (n) {
        var all = []; n.groups.forEach(function (g) { all = all.concat(g.tiers); });
        return opt(n.id, n.plan, NEED_DESC[n.id], "from " + money(from(all)), "", "", state.need === n.id);
      }).join("") + opt("other", "Something else", "Tell us and we’ll build a quote", "", "", "", state.need === "other");
    },
    medium: function () {
      var n = needOf(state.need);
      $("#optMedium").innerHTML = n.groups.map(function (g) {
        return opt(g.medium, MED[g.medium].label, g.desc, "from " + money(from(g.tiers)), g.tiers[0].small, "", state.medium === g.medium);
      }).join("");
    },
    package: function () {
      var g = groupOf(needOf(state.need), state.medium);
      $("#optPackage").innerHTML = g.tiers.map(function (t) {
        return opt(t.value, t.name, t.bullets.join(" · "), t.price, t.small, t.pop ? "Most popular" : t.save ? "Save " + t.save : "", state.pkg === t.value);
      }).join("") + opt("custom", "Not sure yet", "We’ll help you choose", "", "", "", state.pkg === "custom");
    },
    details: function () {
      var n = needOf(state.need), hit = state.pkg && state.pkg !== "custom" ? tierOf(state.pkg) : null, custom = !hit;
      form.elements.Planning.value = n ? n.plan : "Something else";
      form.elements.Service.value = state.medium ? MED[state.medium].service : "Not sure yet";
      form.elements.Package.value = hit ? hit.tier.value + " (" + hit.tier.price + (hit.tier.small ? " " + hit.tier.small : "") + ")" : "Not sure yet / custom";
      // a custom quote needs a line of detail; a chosen package does not
      if (custom) notes.setAttribute("data-req", ""); else { notes.removeAttribute("data-req"); notes.classList.remove("err"); }
      $("i", notes).hidden = !custom; $("small", notes).hidden = custom;
      full.href = "book.html" + (hit ? "?package=" + encodeURIComponent(hit.tier.value) : "");
      var dt = form.elements.Date; if (dt && !dt.min) { var t = new Date(); dt.min = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
    },
    ask: function () {}
  };

  /* ---- Which steps this visitor actually needs ---- */
  function path() {
    if (cur === "ask") return ["ask"];
    var p = ["need"], n = needOf(state.need);
    if (n && n.groups.length > 1) p.push("medium");
    if (n) p.push("package");
    p.push("details");
    return p;
  }
  function crumbs() {
    var out = [], n = needOf(state.need), hit = state.pkg && state.pkg !== "custom" ? tierOf(state.pkg) : null;
    if (cur !== "need" && cur !== "ask" && state.need) out.push('<button type="button" data-to="need">' + esc(n ? n.plan : "Something else") + "</button>");
    if ((cur === "package" || cur === "details") && n && n.groups.length > 1 && state.medium) out.push('<button type="button" data-to="medium">' + esc(MED[state.medium].label) + "</button>");
    if (cur === "details" && n && state.pkg) out.push('<button type="button" data-to="package">' + esc(hit ? hit.tier.name : "Not sure yet") + (hit ? "<b>" + esc(hit.tier.price + (hit.tier.small ? " " + hit.tier.small : "")) + "</b>" : "") + "</button>");
    crumb.innerHTML = out.join(""); crumb.hidden = !out.length;
  }
  function show(name, dir) {
    cur = name; render[name]();
    steps.forEach(function (s) { s.hidden = s !== byName[name]; s.classList.remove("in", "back"); });
    var el = byName[name]; void el.offsetWidth; el.classList.add("in"); if (dir < 0) el.classList.add("back");
    var p = path(), i = Math.max(p.indexOf(name), 0), total = name === "need" ? 4 : p.length; // nothing chosen yet: assume the full path
    count.textContent = name === "ask" ? "Quick question" : "Step " + (i + 1) + " of " + total;
    prog.style.transform = "scaleX(" + ((i + 1) / total).toFixed(3) + ")";
    back.hidden = !trail.length;
    crumbs();
    sheet.scrollTop = 0;
    var q = $(".sheet-q", el); if (q && sheet.open) q.focus({ preventScroll: true });
    save();
  }
  function go(name) { trail.push(cur); show(name, 1); }
  function save() { try { sessionStorage.setItem("nova_book", JSON.stringify({ s: state, c: cur, t: trail })); } catch (e) {} }
  function restore() { try { var v = JSON.parse(sessionStorage.getItem("nova_book") || "null"); if (v && v.s && byName[v.c]) { state = v.s; trail = v.t || []; return v.c; } } catch (e) {} return null; }

  /* ---- Answering a question moves you on ---- */
  sheet.addEventListener("click", function (e) {
    var o = e.target.closest(".opt");
    if (o) {
      var v = o.getAttribute("data-v"), box = o.parentNode.id;
      $$(".opt", o.parentNode).forEach(function (x) { x.classList.toggle("on", x === o); });
      if (box === "optNeed") {
        if (state.need !== v) { state.medium = null; state.pkg = null; }
        state.need = v;
        var n = needOf(v);
        if (!n) { state.pkg = "custom"; return go("details"); }
        if (n.groups.length === 1) { state.medium = n.groups[0].medium; return go("package"); }
        return go("medium");
      }
      if (box === "optMedium") { if (state.medium !== v) state.pkg = null; state.medium = v; return go("package"); }
      if (box === "optPackage") { state.pkg = v; return go("details"); }
    }
    var to = e.target.closest("[data-to]");
    if (to) { var name = to.getAttribute("data-to"), at = trail.indexOf(name); trail = at >= 0 ? trail.slice(0, at) : []; return show(name, -1); }
    var g = e.target.closest("[data-sheet-go]"); if (g) return go(g.getAttribute("data-sheet-go"));
    if (e.target.closest("[data-sheet-close]") || e.target === sheet) sheet.close();
  });
  back.addEventListener("click", function () { if (trail.length) show(trail.pop(), -1); });

  /* ---- Opening: start wherever the visitor already is ---- */
  function open(o) {
    o = o || {};
    resetIfDone();
    var hit = o.pkg ? tierOf(o.pkg) : null;
    if (hit) { state = { need: hit.need.id, medium: hit.group.medium, pkg: hit.tier.value }; trail = hit.need.groups.length > 1 ? ["need", "medium", "package"] : ["need", "package"]; cur = "details"; }
    else if (o.need && needOf(o.need)) {
      var n = needOf(o.need), m = groupOf(n, o.medium) ? o.medium : n.groups.length === 1 ? n.groups[0].medium : null;
      state = { need: n.id, medium: m, pkg: null }; trail = ["need"]; cur = m ? "package" : "medium";
      if (m && n.groups.length > 1) trail.push("medium");
    }
    else if (o.ask) { trail = ["need"]; cur = "ask"; }
    else { var c = restore(); if (c && c !== "ask") cur = c; else { state = { need: null, medium: null, pkg: null }; trail = []; cur = "need"; } }
    sheet.showModal();
    show(cur, 1);
  }
  function resetIfDone() {
    [["#sheetForm", "#sheetDone"], ["#askForm", "#askDone"]].forEach(function (p) {
      var f = $(p[0]), dn = $(p[1]);
      if (dn && !dn.hidden) { dn.hidden = true; f.hidden = false; f.reset(); state = { need: null, medium: null, pkg: null }; trail = []; cur = "need"; try { sessionStorage.removeItem("nova_book"); } catch (e) {} }
    });
  }
  // when a request has gone through, the header says so and the back arrow goes away
  $$("#sheetDone, #askDone").forEach(function (dn) {
    new MutationObserver(function () { if (!dn.hidden) { count.textContent = "Sent"; back.hidden = true; crumb.hidden = true; prog.style.transform = "scaleX(1)"; $$(".sheet-q", dn.parentNode).forEach(function (q) { q.hidden = true; }); try { sessionStorage.removeItem("nova_book"); } catch (e) {} } else $$(".sheet-q", dn.parentNode).forEach(function (q) { q.hidden = false; }); })
      .observe(dn, { attributes: true, attributeFilter: ["hidden"] });
  });

  /* ---- On a phone the sheet can be pulled down to dismiss, like any system sheet ---- */
  var top = $(".sheet-top", sheet), pull = null;
  top.addEventListener("touchstart", function (e) { if (e.target.closest("button")) return; pull = { y: e.touches[0].clientY, t: performance.now(), dy: 0 }; sheet.style.transition = "none"; }, { passive: true });
  top.addEventListener("touchmove", function (e) { if (!pull) return; pull.dy = Math.max(0, e.touches[0].clientY - pull.y); sheet.style.transform = "translateY(" + pull.dy + "px)"; }, { passive: true });
  var endPull = function () {
    if (!pull) return; var p = pull; pull = null;
    var fast = p.dy > 40 && p.dy / Math.max(performance.now() - p.t, 1) > 0.6;
    sheet.style.transition = "transform .3s cubic-bezier(.2, .7, .2, 1)";
    if (p.dy > 120 || fast) { sheet.style.transform = "translateY(100%)"; setTimeout(function () { sheet.close(); sheet.style.transition = ""; sheet.style.transform = ""; }, 280); }
    else { sheet.style.transform = ""; setTimeout(function () { sheet.style.transition = ""; }, 320); }
  };
  top.addEventListener("touchend", endPull); top.addEventListener("touchcancel", endPull);

  d.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="book.html"], [data-book-ask]');
    if (!a || a.closest("#sheet")) return;
    e.preventDefault();
    if (a.hasAttribute("data-book-ask")) return open({ ask: true });
    var u = new URL(a.getAttribute("href"), location.href), need = d.getElementById("bNeed"), med = d.getElementById("bMed");
    if (a.id === "bBook" && need && med) return open({ need: need.value, medium: med.value });
    open({ pkg: u.searchParams.get("package") });
  });
  window.novaBook = open;
})();
