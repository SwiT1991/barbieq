// Cookie notice: shown until the visitor chooses, remembers the choice in the browser, and can be reopened
// from any element with data-consent-reset (the cookie policy has one). No tracking is loaded either way.
(function () {
  "use strict";
  var d = document, me = d.currentScript || {}, ds = me.dataset || {};
  var KEY = (ds.key || "site") + "-consent", POLICY = ds.policies || "/policies";
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function save(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, choice: choice, at: new Date().toISOString().slice(0, 10) })); } catch (e) {}
    d.documentElement.setAttribute("data-consent", choice);
  }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function show() {
    if (d.getElementById("cc")) return;
    var box = el("section", "cc"); box.id = "cc"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "הודעה על עוגיות");
    var p = el("p", "cc-t", "האתר שומר בדפדפן שלך רק מה שנחוץ לפעולתו ולהעדפות שבחרת, בלי עוגיות פרסום או מעקב. ");
    var a = el("a", "", "למדיניות העוגיות"); a.href = POLICY + "#cookies"; p.appendChild(a);
    var row = el("div", "cc-r");
    [["all", "אישור"], ["necessary", "רק הכרחיות"]].forEach(function (b) {
      var btn = el("button", "cc-b", b[1]); btn.type = "button";
      btn.addEventListener("click", function () { save(b[0]); box.remove(); });
      row.appendChild(btn);
    });
    box.appendChild(p); box.appendChild(row); d.body.appendChild(box);
  }
  var cur = read();
  if (cur && cur.choice) d.documentElement.setAttribute("data-consent", cur.choice);
  else if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", show); else show();
  d.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-consent-reset]") : null;
    if (t) { e.preventDefault(); show(); var b = d.querySelector("#cc .cc-b"); if (b) b.focus(); }
  });
})();
