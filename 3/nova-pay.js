/* Filmed by Nova · deposit page.
   Payments run on Stripe Payment Links, so there are no keys on the site.

   SETUP (once, in the Stripe dashboard):
   1. Payment Links > New > "Customers choose what to pay", currency CAD, name it "Deposit".
   2. After payment > "Don't show confirmation page" and send people to
      https://filmedbynova.ca/deposit.html?paid=1
   3. Paste the link into `open` below.

   Links to send with a quote:
     deposit.html?package=<exact package name>   shows that package and its 50% deposit
     deposit.html?amount=450                      any other deposit amount, in dollars
   Add &email=<client email> to prefill the receipt email and &ref=<your note> to tag the payment. */
window.NOVA_PAY = window.NOVA_PAY || {
  open: "",    // The "customers choose what to pay" link, e.g. https://buy.stripe.com/...
  fixed: {},   // Optional fixed-amount links. "Package value": "https://buy.stripe.com/..."
  rate: 0.5,   // Share of the package price taken as the deposit
  hst: 0       // 0.13 adds Ontario HST to the deposit. 0 charges the prices as listed.
};
(function () {
  "use strict";
  var d = document, form = d.getElementById("pay"); if (!form) return;
  var C = window.NOVA_PAY, q = new URLSearchParams(location.search);
  var done = d.getElementById("payDone"), pkg = d.getElementById("payPkg"), amtF = d.getElementById("payAmtF"), amt = d.getElementById("payAmt");
  var email = d.getElementById("payEmail"), sum = d.getElementById("paySum"), go = d.getElementById("payGo"), off = d.getElementById("payOff"), fine = d.getElementById("payFine");
  var goLabel = go.firstChild;

  if (q.get("paid")) { form.hidden = true; done.hidden = false; return; }

  function money(n) { return "$" + n.toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function row(k, v) { var r = sum.querySelector('[data-row="' + k + '"]'); r.hidden = v === null; if (v !== null) r.lastElementChild.textContent = v; }
  function ok(url) { return typeof url === "string" && /^https:\/\/[a-z0-9.-]+\//i.test(url); }
  function ref() {
    var o = pkg.options[pkg.selectedIndex], raw = q.get("ref") || (o && o.getAttribute("data-name")) || "deposit";
    return raw.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 190) || "deposit";
  }

  function state() {
    var o = pkg.options[pkg.selectedIndex], custom = pkg.value === "custom", price = o ? parseFloat(o.getAttribute("data-price")) : NaN;
    var dep = NaN, link = "";
    amtF.hidden = !custom;
    if (custom) {
      dep = parseFloat(String(amt.value).replace(/[$,\s]/g, ""));
      if (!(dep >= 1 && dep <= 50000)) dep = NaN;
      amtF.classList.toggle("bad", amt.value !== "" && isNaN(dep));
      sum.hidden = isNaN(dep);
      if (!isNaN(dep)) { row("price", null); row("hst", null); row("bal", null); row("dep", money(dep)); }
    } else if (price > 0) {
      var base = price * C.rate, tax = base * (C.hst || 0);
      dep = Math.round((base + tax) * 100) / 100;
      sum.hidden = false;
      row("price", money(price));
      row("hst", C.hst ? money(Math.round(tax * 100) / 100) + " on the deposit" : null);
      row("dep", money(dep));
      row("bal", money(Math.round((price - base) * 100) / 100) + (C.hst ? " + HST" : ""));
      if (ok(C.fixed && C.fixed[pkg.value])) link = C.fixed[pkg.value];
    } else sum.hidden = true;

    var ready = !isNaN(dep), cents = Math.round(dep * 100);
    if (ready && !link && ok(C.open)) link = C.open + (C.open.indexOf("?") < 0 ? "?" : "&") + "prefilled_amount=" + cents;
    if (ready && link) {
      var e = email.value.trim();
      link += (link.indexOf("?") < 0 ? "?" : "&") + "client_reference_id=" + encodeURIComponent(ref());
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) link += "&prefilled_email=" + encodeURIComponent(e);
    }
    var live = ready && !!link;
    go.setAttribute("href", live ? link : "#"); go.setAttribute("aria-disabled", live ? "false" : "true");
    go.setAttribute("data-label", ready ? ref() : "");
    goLabel.nodeValue = ready ? "Pay " + money(dep) + " deposit" : "Pay deposit";
    var unset = !ok(C.open) && !link;
    off.classList.toggle("show", unset); fine.hidden = unset;
  }

  var want = q.get("package"), a = q.get("amount");
  if (want) for (var i = 0; i < pkg.options.length; i++) if (pkg.options[i].value === want) pkg.selectedIndex = i;
  if (a && !pkg.value) { pkg.value = "custom"; amt.value = a.replace(/[^0-9.]/g, ""); }
  if (q.get("email")) email.value = q.get("email");

  pkg.addEventListener("change", function () { state(); if (pkg.value === "custom") amt.focus(); });
  amt.addEventListener("input", state); email.addEventListener("input", state);
  go.addEventListener("click", function (e) { if (go.getAttribute("aria-disabled") === "true") e.preventDefault(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); if (go.getAttribute("aria-disabled") !== "true") location.href = go.href; });
  state();
})();
