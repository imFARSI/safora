/* Safora site and demo workspace.
   Presentation only: this file switches what is shown. It reads no sensors, calls no API,
   applies no risk rules and runs no model. Every number and every answer is hardcoded sample data. */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3800);
  }
  $$("[data-toast]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (el.tagName === "A") e.preventDefault();
      toast(el.getAttribute("data-toast"));
    });
  });
  $$("form[data-submit]").forEach(function (f) {
    f.addEventListener("submit", function (e) { e.preventDefault(); toast(f.getAttribute("data-submit")); });
  });

  /* ---------- landing: close the phone menu after a jump ---------- */
  var menu = $(".nav-menu");
  if (menu) {
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.open = false; }); });
    document.addEventListener("click", function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
  }

  /* ---------- login (not connected: opens the demo workspace) ---------- */
  var loginForm = $("#login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      location.href = "heat";
    });
    var pwBtn = $("#pw-toggle"), pw = $("#password");
    pwBtn.addEventListener("click", function () {
      var show = pw.type === "password";
      pw.type = show ? "text" : "password";
      pwBtn.setAttribute("aria-pressed", show ? "true" : "false");
      pwBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      $("use", pwBtn).setAttribute("href", "assets/icons.svg#i-" + (show ? "eye-off" : "eye"));
    });
    if (params.get("demo") === "1") $("#demo-btn").focus({ preventScroll: true });
  }

  /* ---------- heat: zones + chart ---------- */
  var HOURS = ["07:05", "08:05", "09:05", "10:05", "11:05", "12:05", "13:05", "14:05"];
  var ZONES = {
    cutting: { name: "Cutting", vals: [25.6, 26.1, 26.8, 27.2, 27.5, 27.6],
      rule: "Cutting · rule HV-1, version 2",
      note: "The last reading was at 12:05, so this zone is marked stale. Nothing here counts as current until a new reading is logged." },
    sewing: { name: "Sewing", vals: [26.0, 26.7, 27.3, 27.9, 28.4, 28.7, 28.9, 29.1],
      rule: "Sewing · rule HV-1, version 2",
      note: "Above the caution level since about 10:15, still under the action level." },
    ironing: { name: "Ironing & finishing", vals: [26.0, 26.8, 27.6, 28.3, 28.9, 29.3, 29.7, 32.4],
      rule: "Ironing & finishing · rule HV-2, version 3",
      note: "Crossed the 30.0 °C action level at about 13:10. The 14:05 reading confirmed it, and the supervisor was alerted at 14:08." }
  };
  var ACT = 30.0, CAU = 28.0, YMIN = 24, YMAX = 34, chartN = 0;

  function wbgtSVG(z, W, size) {
    var n = z.vals.length, id = "ag" + (++chartN);
    var H = size === "s" ? 160 : size === "m" ? 210 : (W < 480 ? 220 : 260);
    var m = { l: 30, r: 14, t: 14, b: 26 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    var x = function (i) { return m.l + iw * i / (HOURS.length - 1); };
    var y = function (v) { return m.t + ih * (1 - (v - YMIN) / (YMAX - YMIN)); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="WBGT for ' + z.name + ", hourly from 07:05 to " + HOURS[n - 1] + ", latest " + z.vals[n - 1].toFixed(1) + ' °C. Caution level 28.0, action level 30.0.">';
    s += '<defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1f9d8c" stop-opacity=".22"/><stop offset="1" stop-color="#1f9d8c" stop-opacity="0"/></linearGradient></defs>';
    s += '<rect class="band-a" x="' + m.l + '" y="' + y(YMAX) + '" width="' + iw + '" height="' + (y(ACT) - y(YMAX)) + '"/>';
    s += '<rect class="band-c" x="' + m.l + '" y="' + y(ACT) + '" width="' + iw + '" height="' + (y(CAU) - y(ACT)) + '"/>';
    var ticks = size === "s" ? [24, 28, 30, 34] : [24, 26, 28, 30, 32, 34];
    ticks.forEach(function (t) {
      s += '<line class="grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>';
      s += '<text x="' + (m.l - 7) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + t + "</text>";
    });
    var showX = size === "s" ? [0, 4, 7] : (W < 480 ? [0, 3, 5, 7] : [0, 1, 2, 3, 4, 5, 6, 7]);
    HOURS.forEach(function (h, i) {
      if (showX.indexOf(i) < 0) return;
      var anc = i === 0 ? "start" : i === HOURS.length - 1 ? "end" : "middle";
      s += '<text x="' + x(i) + '" y="' + (H - 7) + '" text-anchor="' + anc + '">' + h + "</text>";
    });
    s += '<line class="thr-c" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(CAU) + '" y2="' + y(CAU) + '"/>';
    s += '<line class="thr" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(ACT) + '" y2="' + y(ACT) + '"/>';
    s += '<text class="lbl-thr" x="' + (m.l + 6) + '" y="' + (y(ACT) - 5) + '">Action 30.0</text>';
    s += '<text class="lbl-c" x="' + (m.l + 6) + '" y="' + (y(CAU) - 5) + '">Caution 28.0</text>';
    var pts = z.vals.map(function (v, i) { return x(i).toFixed(1) + "," + y(v).toFixed(1); });
    s += '<path fill="url(#' + id + ')" d="M' + pts.join(" L") + " L" + x(n - 1) + "," + (H - m.b) + " L" + x(0) + "," + (H - m.b) + ' Z"/>';
    s += '<polyline class="line" points="' + pts.join(" ") + '"/>';
    z.vals.forEach(function (v, i) {
      var cls = v >= ACT ? " a" : v >= CAU ? " c" : "";
      s += '<circle class="dot' + cls + (i === n - 1 ? " last" : "") + '" cx="' + x(i) + '" cy="' + y(v) + '" r="' + (i === n - 1 ? 5 : 3.2) + '"/>';
    });
    var end = n === HOURS.length;
    s += '<text class="lbl-last" x="' + (x(n - 1) + (end ? -10 : 10)) + '" y="' + (y(z.vals[n - 1]) + (end ? 4 : -10)) + '" text-anchor="' + (end ? "end" : "start") + '">' + z.vals[n - 1].toFixed(1) + " °C</text>";
    return s + "</svg>";
  }
  function paintCharts() {
    $$("[data-chart]").forEach(function (el) {
      var z = ZONES[el.getAttribute("data-chart")];
      el.innerHTML = wbgtSVG(z, Math.max(220, el.clientWidth), el.getAttribute("data-size") || "m");
    });
  }

  var chartBox = $("#chart");
  var zone = ZONES[params.get("zone")] ? params.get("zone") : "ironing";
  function drawChart() {
    if (!chartBox) return;
    var z = ZONES[zone];
    chartBox.innerHTML = wbgtSVG(z, Math.max(260, chartBox.clientWidth - 24), "l");
    $("#chart-title").textContent = z.name + ": WBGT today (°C)";
    $("#chart-note").textContent = z.note;
    var rz = $("#rule-zone"); if (rz) rz.textContent = z.rule;
  }
  var zoneBtns = $$(".zone");
  function pickZone(key) {
    zone = key;
    zoneBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-zone") === key ? "true" : "false"); });
    drawChart();
  }
  zoneBtns.forEach(function (b) {
    b.addEventListener("click", function () { pickZone(b.getAttribute("data-zone")); history.replaceState(null, "", "?zone=" + zone); });
  });
  if (chartBox) pickZone(zone);
  paintCharts();
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { drawChart(); paintCharts(); }, 120); });

  /* ---------- video analysis ---------- */
  function img(base, full) {
    return {
      src: "assets/img/" + base + "-960.webp",
      srcset: "assets/img/" + base + "-500.webp 500w, assets/img/" + base + "-960.webp 960w" + (full ? ", assets/img/" + base + ".webp 1280w" : "")
    };
  }
  var CAMS = {
    cam04: {
      name: "CAM-04 · Sewing floor", img: img("photo-f106738034", true), w: 960, h: 721,
      alt: "Sewing floor from a ceiling camera, cartons inside the marked walkway on the right",
      time: "14:12:08", clip: "Clip 14:00–14:15", sub: "Sampled every 2 seconds · 450 frames", chip: ["hazard", "1 flag"],
      boxes: [{ c: "zone inside", l: 70, t: 52, w: 29, h: 46, label: "Walkway" }, { c: "r", l: 73.5, t: 62.5, w: 10, h: 17.5, label: "Object in walkway" }],
      pill: ["hot", "Walkway blocked · 6 min"], tl: ["14:00", "14:15"],
      events: [{ pos: 80, t: "14:12:08", label: "object in walkway" }],
      qs: [
        { q: "Was the walkway by line 6 blocked?", keys: /walk|aisle|block|exit|carton|box/i,
          lead: "Yes, from 14:12 for about 6 minutes.", body: " Cartons and a fabric bundle sit inside the marked walkway on the right of the frame. It was clear again at 14:18.", cites: ["14:12:08", "14:15:30", "14:18:02"] },
        { q: "Are masks being worn on this line?", keys: /mask/i,
          lead: "Mostly, as far as the camera shows.", body: " Most operators facing the camera wear masks. At least two faces are turned away, so this can’t be said for everyone.", cites: ["14:03:40", "14:09:12"] },
        { q: "Is everyone at line 6 wearing gloves?", keys: /glove|hand/i, unsure: true,
          lead: "Cannot determine.", body: " Hands at line 6 are hidden by the machines from this angle. A camera nearer the line, or a check in person, would answer this.", cites: [] }
      ]
    },
    cam06: {
      name: "CAM-06 · Rest area", img: img("photo-f33569385", true), w: 960, h: 721,
      alt: "Workshop floor with a dashed outline around the marked rest area",
      time: "13:42:30", clip: "Clip 13:30–13:50", sub: "Sampled every 2 seconds · 600 frames", chip: ["hazard", "1 flag"],
      boxes: [{ c: "zone", l: 2, t: 46, w: 30, h: 34, label: "Rest area: 9 / limit 6" }],
      pill: ["hot", "Over the limit · 4 min"], tl: ["13:30", "13:50"],
      events: [{ pos: 61, t: "13:42:30", label: "rest area over its limit" }],
      qs: [
        { q: "How many people were in the rest area?", keys: /how many|count|people|crowd|rest/i,
          lead: "Up to 9 people at 13:42, above the limit of 6.", body: " The count was back to 5 by 13:46.", cites: ["13:40:10", "13:42:30", "13:46:05"] },
        { q: "Is there drinking water in the rest area?", keys: /water|drink|ors/i, unsure: true,
          lead: "Cannot determine.", body: " The water point is outside this camera’s view.", cites: [] }
      ]
    },
    cam07: {
      name: "CAM-07 · Overview", img: img("photo-f89582692", false), w: 960, h: 600,
      alt: "Wide view of the sewing hall from above",
      time: "14:05:00", clip: "Clip 14:00–14:10", sub: "Sampled every 2 seconds · 300 frames", chip: ["ok", "No flags"],
      boxes: [], pill: ["okay", "No flags in this clip"], tl: ["14:00", "14:10"], events: [],
      qs: [
        { q: "Is any walkway blocked in this clip?", keys: /walk|aisle|block|clear/i,
          lead: "No.", body: " The main walkways look clear in every sampled frame.", cites: ["14:00:00", "14:05:00", "14:10:00"] },
        { q: "Are fire exits visible from this camera?", keys: /exit|fire|door/i, unsure: true,
          lead: "Cannot determine.", body: " No exit doors are in this camera’s view.", cites: [] }
      ]
    }
  };
  var IDENTITY = /\b(who|whose|name|names|identify|identity|face|faces|recogni[sz]e|fast|slow|productiv\w*|lazy|score|rank|performance)\b/i;

  var camtabs = $("#camtabs");
  if (camtabs) {
    var tabs = $$("button", camtabs), cur = CAMS[params.get("cam")] ? params.get("cam") : "cam04";
    var log = $("#prompt-log"), chipsQ = $("#chips-q");

    var addMsg = function (cls, lead, body, cites) {
      var empty = $("#prompt-empty"); if (empty) empty.remove();
      var d = document.createElement("div");
      d.className = cls;
      if (lead) { var b = document.createElement("b"); b.textContent = lead; d.appendChild(b); }
      d.appendChild(document.createTextNode(body));
      if (cites) {
        var c = document.createElement("div"); c.className = "cite";
        cites.forEach(function (t) { var sp = document.createElement("span"); sp.textContent = t; c.appendChild(sp); });
        var tag = document.createElement("span"); tag.textContent = "Sample answer"; c.appendChild(tag);
        d.appendChild(c);
      }
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
    };
    var answer = function (item) {
      addMsg("ask-a" + (item.unsure ? " unsure" : ""), item.lead, item.body, item.cites);
    };
    var ask = function (text) {
      addMsg("ask-q", "", text);
      var cam = CAMS[cur];
      if (IDENTITY.test(text)) {
        addMsg("ask-a unsure", "I can’t help with that.", " Safora doesn’t identify people or judge how anyone works. Ask about hazards in this clip instead, such as walkways, crowding or PPE.", []);
        return;
      }
      var hit = cam.qs.filter(function (q) { return q.keys.test(text); })[0];
      if (hit) { answer(hit); return; }
      addMsg("ask-a unsure", "The demo has no answer for this question.", " In a live workspace your question goes to the vision model with frames from this clip. Try one of the suggested questions.", []);
    };

    var render = function () {
      var cam = CAMS[cur], im = $("#cam-img");
      tabs.forEach(function (t) { var on = t.getAttribute("data-cam") === cur; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; });
      $("#viewer").setAttribute("aria-labelledby", "t-" + cur);
      im.src = cam.img.src; im.srcset = cam.img.srcset; im.width = cam.w; im.height = cam.h; im.alt = cam.alt;
      $("#cam-name").textContent = cam.name;
      $("#cam-time").textContent = cam.time;
      $("#clip-title").textContent = cam.clip;
      $("#clip-sub").textContent = cam.sub;
      var ch = $("#clip-chip"); ch.className = "chip " + cam.chip[0]; ch.textContent = cam.chip[1];
      $("#boxes").innerHTML = cam.boxes.map(function (b) {
        return '<div class="bbox ' + b.c + '" style="left:' + b.l + "%;top:" + b.t + "%;width:" + b.w + "%;height:" + b.h + '%" aria-hidden="true"><span>' + b.label + "</span></div>";
      }).join("");
      $("#cam-foot").innerHTML = '<span class="cam-pill ' + cam.pill[0] + '">' + cam.pill[1] + "</span>";
      $("#tl-a").textContent = cam.tl[0]; $("#tl-b").textContent = cam.tl[1];
      var tl = $("#timeline");
      $$(".ev", tl).forEach(function (e) { e.remove(); });
      var ph = $("#playhead");
      ph.style.left = (cam.events[0] ? cam.events[0].pos : 50) + "%";
      cam.events.forEach(function (ev) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "ev"; b.style.left = ev.pos + "%";
        b.setAttribute("aria-label", "Flag at " + ev.t.slice(0, 5) + ": " + ev.label);
        b.addEventListener("click", function () { ph.style.left = ev.pos + "%"; $("#cam-time").textContent = ev.t; });
        tl.appendChild(b);
      });
      $("#ask-sub").textContent = cam.name.split(" · ")[0] + " · " + cam.tl[0] + "–" + cam.tl[1];
      log.innerHTML = '<p class="prompt-empty" id="prompt-empty">Ask a safety question in plain words. Answers cite the frames they use, and say so when the view doesn’t show enough.</p>';
      chipsQ.innerHTML = "";
      cam.qs.forEach(function (item) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = item.q;
        b.addEventListener("click", function () { addMsg("ask-q", "", item.q); answer(item); });
        chipsQ.appendChild(b);
      });
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { cur = t.getAttribute("data-cam"); render(); history.replaceState(null, "", "?cam=" + cur); });
      t.addEventListener("keydown", function (e) {
        var i = tabs.indexOf(t), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); var nx = tabs[(i + d + tabs.length) % tabs.length]; nx.focus(); nx.click(); }
      });
    });
    $("#prompt-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = $("#prompt-input"), v = inp.value.trim();
      if (!v) { inp.focus(); return; }
      ask(v); inp.value = "";
    });
    render();
  }

  $$("[data-decide]").forEach(function (b) {
    b.addEventListener("click", function () {
      var box = b.closest(".finding"), kind = b.getAttribute("data-decide");
      $$(".decision-result", box).forEach(function (r) { r.classList.toggle("is-on", r.getAttribute("data-kind") === kind); });
      $(".decision", box).hidden = kind !== "undo";
      if (kind === "undo") $(".decision button", box).focus();
      else $(".decision-result.is-on button", box).focus();
    });
  });

  /* ---------- alerts: list + step flows ---------- */
  var list = $("#alert-list");
  if (list) {
    var rows = $$("[data-alert]", list);
    var showAlert = function (id, scroll) {
      rows.forEach(function (r) { r.setAttribute("aria-pressed", r.getAttribute("data-alert") === id ? "true" : "false"); });
      $$(".detail").forEach(function (d) { d.hidden = d.id !== "d-" + id; });
      if (scroll && window.innerWidth < 1100) $("#d-" + id).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };
    rows.forEach(function (r) {
      r.addEventListener("click", function () { var id = r.getAttribute("data-alert"); showAlert(id, true); history.replaceState(null, "", "?id=" + id); });
    });
    var want = params.get("id");
    if (want && $("#d-" + want)) showAlert(want, false);
  }

  $$("ol.steps.flow").forEach(function (flow) {
    var steps = $$(".step", flow), start = +flow.getAttribute("data-at"), at = start;
    var detail = flow.closest(".detail"), chip = $("[data-status]", detail);
    var paint = function () {
      steps.forEach(function (st, i) { st.setAttribute("data-state", i < at ? "done" : i === at ? "now" : "todo"); });
      var closed = at >= steps.length;
      chip.className = "chip " + (closed ? "ok" : "caution");
      chip.textContent = closed ? flow.getAttribute("data-closed") : steps[at].getAttribute("data-status");
    };
    steps.forEach(function (st) {
      var gate = $("[data-gate]", st), checks = $$("input[type=checkbox]", st);
      var sync = function () { if (gate) gate.disabled = !checks.every(function (c) { return c.checked; }); };
      checks.forEach(function (c) { c.addEventListener("change", sync); });
      sync();
      $$("[data-next]", st).forEach(function (b) {
        b.addEventListener("click", function () {
          at += 1; paint();
          var nx = steps[at] && $(".step-body.now button, .step-body.now input", steps[at]);
          if (nx) nx.focus({ preventScroll: true });
        });
      });
    });
    var reset = $("[data-reset]", detail);
    if (reset) reset.addEventListener("click", function () {
      $$("input[type=checkbox]", flow).forEach(function (c) { c.checked = false; c.dispatchEvent(new Event("change")); });
      at = start; paint();
    });
    paint();
  });

  /* ---------- landing: gentle pointer parallax on the 3D stage ---------- */
  var stage = $("#stage"), scene = $("#scene");
  if (stage && scene && matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      stage.style.transform = "rotateX(" + (7 - cy * 3).toFixed(3) + "deg) rotateY(" + (cx * 4).toFixed(3) + "deg)";
      raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(tick) : 0;
    };
    var kick = function () { if (!raf && innerWidth > 900) raf = requestAnimationFrame(tick); };
    scene.addEventListener("pointermove", function (e) {
      var r = scene.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; kick();
    });
    scene.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
  }
})();
