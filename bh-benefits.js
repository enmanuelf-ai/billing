/* Aliado - My Benefits tab for My Billing Hours (full-time only) */
(function () {
  var tries = 0;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pd(s) { var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function run() {
    var Y = window.__AY, tabs = document.querySelector(".pt-tabs");
    if (!Y || !tabs) { if (++tries < 40) setTimeout(run, 250); return; }
    if (tabs.querySelector('[data-p="bn"]')) return;
    var ft = /^true$/i.test(String(Y.ft || ""));
    var hx = (Y.hx || []).map(function (x) { return String(x).toLowerCase(); });
    var preview = !ft && hx.indexOf(String(Y.me || "").toLowerCase()) >= 0;
    if (!ft && !preview) return;
    var sd = pd(Y.sd);
    if (!sd && preview) sd = new Date(2026, 9, 5);
    if (!sd) return;

    var sup = /supervisor/i.test(String(Y.role || "")) || /[#&]bnrole=sup/.test(location.hash);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var yrs = today.getFullYear() - sd.getFullYear() - ((today.getMonth() < sd.getMonth() || (today.getMonth() === sd.getMonth() && today.getDate() < sd.getDate())) ? 1 : 0);
    if (yrs < 0) yrs = 0;
    var ptoDays = sup ? 15 + yrs : 14;
    var appr = sup ? "the Clinical Director" : "your supervisor";
    var d90 = addDays(sd, 90);
    var lic = new Date(sd.getFullYear() + 2, sd.getMonth(), sd.getDate());
    function pill(d) {
      return d <= today ? '<span class="ps-pill">Active</span>'
        : '<span class="ps-pill" style="background:#fff4e5;color:#b45309">Starts ' + fmt(d) + "</span>";
    }
    var nextHol = (Y.hol || []).map(function (h) { return { d: pd(h.d), h: h.h }; })
      .filter(function (h) { return h.d && h.d >= today; })
      .sort(function (a, b) { return a.d - b.d; })[0];

    var css = '<style>.wrap{max-width:840px!important}'
      + '.pt-tabs{background:transparent!important;border:0!important;padding:0!important;gap:8px!important;box-shadow:none!important}'
      + '.pt-tab{white-space:nowrap;flex:1 1 auto!important;background:#fff;border:1px solid #dfe4ef;box-shadow:0 2px 6px rgba(16,30,70,.08);border-radius:12px!important;padding:11px 14px!important}'
      + '.pt-tab:hover{background:#eef2fb;border-color:#c8d2ea}'
      + '.pt-tab.on{background:#3b6ef5!important;color:#fff!important;border:1px solid #fff!important;box-shadow:0 0 0 2px #3b6ef5,0 4px 12px rgba(20,40,110,.35)!important}'
      + '@media(max-width:600px){.top{padding-bottom:124px!important}.wrap{margin-top:-104px!important}.pt-tabs{margin-bottom:10px;display:grid!important;grid-template-columns:repeat(6,1fr);overflow:visible!important}'
      + '.pt-tab{grid-column:span 2;white-space:normal!important;display:flex;align-items:center;justify-content:center;line-height:1.2;padding:10px 6px!important;font-size:.8rem!important}'
      + '.pt-tab:nth-child(n+4){grid-column:span 3}}'
      + '.bn-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.bn-grid>.bn-card:last-child{grid-column:1/-1}'
      + '.bn-card h3{margin:2px 0 0;font-size:18px;font-weight:800;color:#0f1729}'
      + '.bn-ico{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:19px;margin-bottom:10px}'
      + '.bn-li{font-size:14px;color:#4a5568;line-height:1.55;margin:8px 0 0;padding-left:18px}.bn-li li{margin:3px 0}'
      + '.bn-link{display:inline-block;margin-top:12px;font-size:13px;font-weight:700;color:#1a3a8f;cursor:pointer}.bn-link:hover{text-decoration:underline}'
      + '.ps-card.bn-hero{background:linear-gradient(135deg,#1f3a8f,#2c55c4)!important}.bn-hero .ps-k{color:#c9d6ff!important}.bn-hero .ps-big{color:#fff!important}.bn-hero .ps-sub{color:#e3e9ff!important}'
      + '@media(max-width:640px){.bn-grid{grid-template-columns:1fr}}</style>';
    function card(ico, bg, k, title, body, status, extra) {
      return '<div class="ps-card bn-card"><div class="bn-ico" style="background:' + bg + '">' + ico + '</div><div class="ps-k">' + k + '</div><h3>' + title + '</h3>'
        + (status || "") + '<div class="ps-sub">' + body + '</div>' + (extra || "") + '</div>';
    }
    var html = css
      + '<div class="ps-card bn-hero"><div class="ps-k">My Benefits &middot; Full-time</div><div class="ps-big">Your benefits at Aliado</div>'
      + '<div class="ps-sub">Everything you have as a full-time team member, with the dates that apply to you. Start date: ' + fmt(sd) + '.</div></div>'
      + '<div class="bn-grid">'
      + card("&#129658;", "#e8f1ff", "Health benefits", "Medical insurance",
        "You become eligible for medical insurance after 90 days of full-time employment.", pill(d90),
        '<ul class="bn-li"><li>Your eligibility date: <b>' + fmt(d90) + '</b></li><li>Questions? Contact the office.</li></ul>')
      + card("&#127796;", "#e8f5ee", "Paid time off", ptoDays + " days per year (" + (ptoDays * 8) + " hrs)",
        "PTO is earned every month from your first day (" + (Math.round(ptoDays * 8 / 12 * 100) / 100) + " hrs/month) and can be used after 90 days. Requests are approved by " + appr + ".", pill(d90),
        '<ul class="bn-li"><li>Available to use from: <b>' + fmt(d90) + '</b></li>' + (sup ? '<li>You earn 1 extra day for each year of service.</li>' : '') + '<li>Days earned in 2026 carry over to 2027.</li></ul>')
      + card("&#129298;", "#fdecec", "Sick time", "Up to 40 hrs per year",
        "Sick time is earned from your first day and can be used after 90 days, in full days. In an emergency before 90 days, " + appr + " can approve an exception.", pill(d90), "")
      + card("&#127881;", "#fff4e5", "Paid holidays", "Company holidays",
        "Observed holidays lower your weekly hours goal (" + (sup ? "3.2" : "5.2") + " hrs for a full day, " + (sup ? "1.6" : "2.6") + " hrs for a half day). You can still choose to work those days.", "",
        (nextHol ? '<ul class="bn-li"><li>Next: <b>' + esc(nextHol.h) + '</b> &middot; ' + esc(nextHol.d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })) + '</li></ul>' : "")
        + '<a class="bn-link" id="bnHol">See all company holidays &rarr;</a>')
      + card("&#127891;", "#f1ecff", "License renewal", "Paid by Aliado",
        "Aliado covers the renewal of your professional license after 2 years of continuous full-time employment.", "", "")
      + card("&#9201;&#65039;", "#e8f1ff", "Extra hours", "Paid separately",
        "Hours you work above your weekly goal in My Billing Hours are paid as additional hours.", "", "")
      + card("&#129309;", "#e8f5ee", "Referral bonus", "Up to $1,250 per hire",
        "Refer a clinician to Aliado and earn a bonus of up to $1,250 per hire.", "",
        '<ul class="bn-li"><li>For more details, contact the office.</li></ul>')
      + '</div>'
      + (preview ? '<div style="font-size:12px;color:#8a93a6;text-align:center;margin:6px 0 18px">PREVIEW &middot; sample start date (only visible to admins)</div>' : '');

    var t = document.createElement("div"); t.className = "pt-tab"; t.setAttribute("data-p", "bn"); t.textContent = "My Benefits";
    tabs.appendChild(t);
    var pages = document.querySelectorAll(".pt-page");
    var pg = document.createElement("div"); pg.className = "pt-page"; pg.id = "bnPage"; pg.innerHTML = html;
    pages[pages.length - 1].parentNode.insertBefore(pg, pages[pages.length - 1].nextSibling);

    function showMine() {
      document.querySelectorAll(".pt-tab").forEach(function (x) { x.classList.toggle("on", x === t); });
      document.querySelectorAll(".pt-page").forEach(function (x) { x.classList.toggle("on", x === pg); });
      window.scrollTo(0, 0);
    }
    t.addEventListener("click", showMine);
    tabs.querySelectorAll(".pt-tab").forEach(function (x) {
      if (x !== t) x.addEventListener("click", function () { t.classList.remove("on"); pg.classList.remove("on"); });
    });
    var hl = document.getElementById("bnHol");
    if (hl) hl.addEventListener("click", function () {
      var h = Array.prototype.filter.call(tabs.querySelectorAll(".pt-tab"), function (x) { return /holiday/i.test(x.textContent); })[0];
      if (h) h.click();
    });
  }
  window.__bnRun = function () { tries = 0; var o = document.getElementById('bnPage'), b = document.querySelector('.pt-tab[data-p="bn"]'); if (o) o.remove(); if (b) b.remove(); run(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
