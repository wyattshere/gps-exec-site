/* GPS Executive Resource Site. All content comes from the _data/*.yml files. */
(function(){
  "use strict";
  var D = JSON.parse(document.getElementById("gps-data").textContent);
  var site = D.site || {}, charter = D.charter || {}, goals = D.goals || [],
      objectives = D.objectives || [], kpis = D.kpis || [], milestones = D.milestones || [];
  var main = document.getElementById("main");

  var STATUS = {
    done:        {label:"Done",          icon:"✓", color:"var(--s-done)"},
    in_progress: {label:"In progress",   icon:"→", color:"var(--s-prog)"},
    not_started: {label:"Not started",   icon:"○", color:"var(--s-not)"},
    needs_input: {label:"Status needed", icon:"!", color:"var(--s-need)"}
  };
  var ORDER = ["done","in_progress","not_started","needs_input"];

  // ---------- tiny DOM helper (text only, never innerHTML with data) ----------
  function el(tag, attrs){
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function(k){
      var v = attrs[k]; if (v == null || v === false) return;
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else if (k.slice(0,2) === "on") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, c){
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function(x){ add(n, x); });
    else n.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function fmt(n){ return typeof n === "number" ? n.toLocaleString("en-US") : n; }
  function safeUrl(u){ return /^https:\/\//.test(u) ? u : null; }

  function srcLink(s){
    if (!s) return null;
    var url = s.url ? safeUrl(s.url) : (s.path != null && site.sources_base ? site.sources_base + s.path.split("/").map(encodeURIComponent).join("/") : null);
    var label = s.title || s.path;
    var parts = [url ? el("a", {href:url, target:"_blank", rel:"noopener"}, label) : el("span", null, label)];
    if (s.where) parts.push(el("span", {class:"muted"}, " (" + s.where + ")"));
    return el("span", null, parts);
  }
  function badge(status){
    var s = STATUS[status]; if (!s) return null;
    return el("span", {class:"badge"}, el("i", {style:"background:" + s.color, "aria-hidden":"true"}), s.icon + " " + s.label);
  }

  // ---------- tooltip ----------
  var tip = document.getElementById("tip");
  function showTip(e, text){ tip.textContent = text; tip.hidden = false; moveTip(e); }
  function moveTip(e){ tip.style.left = (e.clientX + 12) + "px"; tip.style.top = (e.clientY + 12) + "px"; }
  function hideTip(){ tip.hidden = true; }

  // ---------- status math ----------
  function items(o){ return (o.activities || []).map(function(a){ return Object.assign({kind:"Activity"}, a); })
                     .concat((o.deliverables || []).map(function(d){ return Object.assign({kind:"Deliverable"}, d); })); }
  function counts(list){
    var c = {}; ORDER.forEach(function(k){ c[k] = 0; });
    list.forEach(function(x){ var k = STATUS[x.status] ? x.status : "needs_input"; c[k]++; });
    return c;
  }
  function statusBar(list, label){
    var c = counts(list), total = list.length || 1;
    var bar = el("div", {class:"bar", role:"img", "aria-label": label + ": " + ORDER.filter(function(k){return c[k];}).map(function(k){ return c[k] + " " + STATUS[k].label.toLowerCase(); }).join(", ")});
    ORDER.forEach(function(k){
      if (!c[k]) return;
      var txt = STATUS[k].label + ": " + c[k] + " of " + list.length;
      bar.appendChild(el("span", {style:"flex:" + c[k] + ";background:" + STATUS[k].color,
        onmouseenter:function(e){ showTip(e, txt); }, onmousemove:moveTip, onmouseleave:hideTip}));
    });
    return bar;
  }
  function legend(list){
    var c = counts(list);
    return el("div", {class:"legend"}, ORDER.filter(function(k){ return c[k]; }).map(function(k){
      return el("span", null, el("i", {style:"background:" + STATUS[k].color}), STATUS[k].icon + " " + STATUS[k].label + " " + c[k]);
    }));
  }
  function allItems(){ var r = []; objectives.forEach(function(o){ items(o).forEach(function(i){ i.objective = o; r.push(i); }); }); return r; }
  function goalById(id){ return goals.find(function(g){ return g.id === id; }); }
  function objById(id){ return objectives.find(function(o){ return o.id === id; }); }
  function objsFor(gid){ return objectives.filter(function(o){ return (o.supports || []).indexOf(gid) >= 0; }); }
  function hasStatus(){ return allItems().some(function(i){ return i.status; }); }

  // ---------- pieces ----------
  function kpiCard(k){
    var body = [el("div", {class:"src"}, k.name)];
    if (k.value === null || k.value === undefined || k.value === "") {
      body.push(el("div", {class:"pending"}, "Being measured"));
    } else {
      body.push(el("div", null, el("span", {class:"stat"}, fmt(k.value)), el("span", {class:"stat-unit"}, k.unit || "")));
      if (k.compare_value != null) {
        var pct = Math.round((k.value - k.compare_value) / k.compare_value * 100);
        body.push(el("div", {class:"delta"}, (pct >= 0 ? "▲ " : "▼ ") + Math.abs(pct) + "% vs " + fmt(k.compare_value) + " in " + (k.compare_label || "the prior period")));
      }
      if (k.detail) body.push(el("div", {class:"delta"}, k.detail));
    }
    if (k.target != null && k.target !== "") body.push(el("div", {class:"delta"}, "Target: " + fmt(k.target)));
    if (k.definition) body.push(el("div", {class:"def"}, k.definition));
    var srcBits = [];
    if (k.as_of) srcBits.push("As of " + k.as_of + ". ");
    if (k.source) srcBits.push("Source: ", srcLink(k.source));
    if (srcBits.length) body.push(el("div", {class:"src"}, srcBits));
    return el("div", {class:"card kpi"}, body);
  }
  function itemDetails(i){
    var body = el("div", {class:"body"});
    if (i.note) body.appendChild(el("p", {class:"small"}, i.note));
    if (i.evidence && i.evidence.length) {
      body.appendChild(el("div", {class:"src"}, "Evidence"));
      body.appendChild(el("ul", {class:"evidence"}, i.evidence.map(function(e){ return el("li", null, srcLink(e)); })));
    }
    if (!i.note && !(i.evidence && i.evidence.length)) body.appendChild(el("p", {class:"small muted"}, "No status reported yet. Owners can add one through a pull request."));
    return el("details", {class:"item"},
      el("summary", null, el("span", null, el("span", {class:"chev", "aria-hidden":"true"}, "▸ "), i.name), badge(i.status)), body);
  }
  function crumbs(list){
    return el("div", {class:"crumbs"}, list.map(function(c, ix){
      return [ix ? " › " : "", c[1] ? el("a", {href:c[1]}, c[0]) : el("span", null, c[0])];
    }));
  }
  function year1Progress(){
    if (!site.year1_start) return null;
    if (!site.year1_end) return el("div", null, el("div", {class:"src"}, (site.year1_label || "Year 1") + " timeline"),
      el("div", {class:"stat", style:"font-size:28px"}, "Started " + String(site.year1_start)), el("div", {class:"src"}, "X-Team kickoff meeting"));
    var s = new Date(site.year1_start), e = new Date(site.year1_end), now = new Date(site.as_of || Date.now());
    var pct = Math.max(0, Math.min(100, Math.round((now - s) / (e - s) * 100)));
    return el("div", null,
      el("div", {class:"src"}, (site.year1_label || "Year 1") + " timeline"),
      el("div", null, el("span", {class:"stat"}, pct + "%"), el("span", {class:"stat-unit"}, "of the year elapsed")),
      el("div", {class:"progress-track", role:"img", "aria-label": pct + "% of Year 1 elapsed"}, el("div", {class:"progress-fill", style:"width:" + pct + "%"})),
      el("div", {class:"src"}, String(site.year1_start) + " to " + String(site.year1_end)));
  }

  // ---------- views ----------
  function viewHome(){
    var all = allItems();
    var out = [
      el("h1", null, (site.short_name || "GPS") + " at a glance"),
      el("p", {class:"lede"}, charter.sentence || ""),
    ];
    var sum = el("div", {class:"summary"}, el("div", {class:"card"}, year1Progress()));
    if (hasStatus()) {
      sum.appendChild(el("div", {class:"card"},
        el("div", {class:"src"}, "Year 1 activities and deliverables"),
        el("div", null, el("span", {class:"stat"}, all.length), el("span", {class:"stat-unit"}, "tracked across " + objectives.length + " objectives")),
        statusBar(all, "All Year 1 items"), legend(all)));
    } else {
      sum.appendChild(el("div", {class:"card"}, el("div", {class:"src"}, "Year 1 plan"),
        el("div", null, el("span", {class:"stat"}, objectives.length), el("span", {class:"stat-unit"}, "objectives, " + all.length + " activities and deliverables"))));
    }
    out.push(sum);
    out.push(el("h2", null, "Strategic goals"));
    out.push(el("div", {class:"grid3"}, goals.map(function(g){
      var objs = objsFor(g.id), its = [].concat.apply([], objs.map(items));
      var gk = kpis.filter(function(k){ return k.goal === g.id && k.value != null && k.value !== ""; }).slice(0, 1);
      return el("a", {class:"card", href:"#/goal/" + g.id},
        el("div", {class:"goal-id"}, "Goal " + g.id.replace(/\D/g, "")),
        el("h3", null, g.name),
        el("p", {class:"small muted"}, g.statement),
        gk.map(function(k){ return el("div", null, el("span", {class:"stat", style:"font-size:28px"}, fmt(k.value)), el("span", {class:"stat-unit"}, k.name)); }),
        el("div", {class:"src", style:"margin-top:10px"}, objs.length + " objectives support this goal"),
        hasStatus() ? statusBar(its, g.name) : null);
    })));
    out.push(el("h2", null, "Year 1 objectives"));
    out.push(el("div", {class:"list"}, objectives.map(objRow)));
    var up = milestones.filter(function(m){ return m.upcoming; });
    if (up.length) {
      out.push(el("h2", null, "Coming up"));
      out.push(el("ul", {class:"timeline"}, up.map(milestoneLi)));
    }
    return out;
  }
  function objRow(o){
    var its = items(o);
    return el("a", {class:"card", href:"#/objective/" + o.id},
      el("div", {class:"obj-row"},
        el("div", null,
          el("div", {class:"goal-id"}, "Objective " + o.id.replace(/\D/g, "") + " · " + (o.timing || "")),
          el("h3", null, o.title),
          el("div", {class:"small muted"}, o.objective)),
        el("div", null,
          el("div", {class:"chips", style:"margin-bottom:6px"}, (o.supports || []).map(function(gid){ var g = goalById(gid); return el("span", {class:"chip"}, g ? g.name : gid); })),
          hasStatus() ? [statusBar(its, o.title), el("div", {class:"src"}, counts(its).done + " of " + its.length + " done")] : el("div", {class:"src"}, its.length + " activities and deliverables"))));
  }
  function viewGoal(id){
    var g = goalById(id); if (!g) return viewMissing();
    var gk = kpis.filter(function(k){ return k.goal === g.id; });
    return [
      crumbs([["Overview", "#/"], ["Goal " + g.id.replace(/\D/g, ""), null]]),
      el("h1", null, g.name),
      el("p", {class:"lede"}, g.statement),
      el("blockquote", null, el("strong", null, "Success means "), g.success),
      el("h2", null, "Measures"),
      gk.length ? el("div", {class:"grid2"}, gk.map(kpiCard)) : el("p", {class:"muted"}, "No measures defined for this goal yet."),
      el("h2", null, "Objectives that support this goal"),
      el("div", {class:"list"}, objsFor(g.id).map(objRow))
    ];
  }
  function viewObjective(id){
    var o = objById(id); if (!o) return viewMissing();
    var its = items(o);
    return [
      crumbs([["Overview", "#/"], ["Objective " + o.id.replace(/\D/g, ""), null]]),
      el("h1", null, o.title),
      el("p", {class:"lede"}, o.objective),
      el("div", {class:"chips"}, (o.supports || []).map(function(gid){ var g = goalById(gid); return el("a", {class:"chip", href:"#/goal/" + gid}, "Supports: " + (g ? g.name : gid)); })),
      el("div", {class:"meta"}, el("span", null, "Timing ", el("b", null, o.timing || "—")), el("span", null, "Owners ", el("b", null, o.owners || "—"))),
      hasStatus() ? el("div", {class:"card", style:"margin-top:16px"}, statusBar(its, o.title), legend(its)) : null,
      el("h2", null, "Deliverables"),
      el("div", {class:"list"}, (o.deliverables || []).map(itemDetails)),
      el("h2", null, "Key activities"),
      el("div", {class:"list"}, (o.activities || []).map(itemDetails))
    ];
  }
  function viewActivities(q){
    var fGoal = q.goal || "", fStatus = q.status || "";
    var rows = allItems().filter(function(i){
      return (!fGoal || (i.objective.supports || []).indexOf(fGoal) >= 0) && (!fStatus || i.status === fStatus);
    });
    function sel(name, val, opts){
      return el("label", {class:"small"}, name + " ",
        el("select", {onchange:function(e){ var p = Object.assign({}, q); p[name.toLowerCase()] = e.target.value; go("#/activities?" + new URLSearchParams(p).toString()); }},
          opts.map(function(o){ var op = el("option", {value:o[0]}, o[1]); if (o[0] === val) op.selected = true; return op; })));
    }
    return [
      el("h1", null, "All Year 1 activities and deliverables"),
      el("p", {class:"lede"}, "Every item from the charter's Year 1 roadmap, in one table."),
      el("div", {class:"filters"},
        sel("Goal", fGoal, [["", "All goals"]].concat(goals.map(function(g){ return [g.id, g.name]; }))),
        hasStatus() ? sel("Status", fStatus, [["", "Any status"]].concat(ORDER.map(function(k){ return [k, STATUS[k].label]; }))) : null),
      el("table", null,
        el("thead", null, el("tr", null, ["Objective", "Type", "Item", hasStatus() ? "Status" : null, "Note"].filter(Boolean).map(function(h){ return el("th", {scope:"col"}, h); }))),
        el("tbody", null, rows.map(function(i){
          return el("tr", null,
            el("td", null, el("a", {href:"#/objective/" + i.objective.id}, i.objective.id.replace("O", "") + ". " + i.objective.title)),
            el("td", null, i.kind), el("td", null, i.name),
            hasStatus() ? el("td", null, badge(i.status)) : null,
            el("td", {class:"muted"}, i.note || ""));
        }))),
      el("p", {class:"src"}, rows.length + " items shown")
    ];
  }
  function milestoneLi(m){
    return el("li", {class: m.upcoming ? "up" : ""},
      el("div", {class:"src"}, String(m.date) + (m.upcoming ? " · upcoming" : "")),
      el("div", null, m.title),
      m.source ? el("div", {class:"src"}, "Source: ", srcLink(m.source)) : null);
  }
  function viewMilestones(){
    return [el("h1", null, "Milestones and decisions"),
      el("p", {class:"lede"}, "Dated points in the life of the GPS X-Team."),
      el("ul", {class:"timeline"}, milestones.map(milestoneLi))];
  }
  function viewCharter(){
    return [
      el("h1", null, "GPS X-Team Charter"),
      charter.source ? el("p", {class:"src"}, "Source: ", srcLink(charter.source)) : null,
      el("h2", null, "Mission"), el("p", null, charter.mission),
      el("h2", null, "Vision"), el("p", null, charter.vision),
      el("h2", null, "Purpose"), el("p", null, charter.purpose),
      el("p", null, charter.scope_line),
      el("p", null, "The X-Team exists to:"),
      el("ul", null, (charter.xteam_exists_to || []).map(function(t){ return el("li", null, t); })),
      el("h2", null, "Operating principles"),
      el("div", {class:"grid2"}, (charter.principles || []).map(function(p){ return el("div", {class:"card"}, el("h3", null, p.name), el("p", {class:"small muted"}, p.text)); })),
      el("h2", null, "Roles and responsibilities"),
      el("table", null, el("thead", null, el("tr", null, ["Role", "Who", "Responsibility"].map(function(h){ return el("th", {scope:"col"}, h); }))),
        el("tbody", null, (charter.roles || []).map(function(r){ return el("tr", null, el("td", null, el("strong", null, r.role)), el("td", null, r.who), el("td", null, r.does)); }))),
      el("h2", null, "Annual cycle"),
      el("ol", null, (charter.annual_cycle || []).map(function(t){ return el("li", null, t); }))
    ];
  }
  function viewMissing(){ return [el("h1", null, "Page not found"), el("p", null, el("a", {href:"#/"}, "Back to the overview"))]; }

  // ---------- router ----------
  function go(h){ location.hash = h; }
  function render(){
    var h = location.hash.replace(/^#/, "") || "/";
    var qi = h.indexOf("?"), path = qi >= 0 ? h.slice(0, qi) : h, q = {};
    if (qi >= 0) new URLSearchParams(h.slice(qi + 1)).forEach(function(v, k){ q[k] = v; });
    var seg = path.split("/").filter(Boolean), view, nav = "home";
    if (!seg.length) view = viewHome();
    else if (seg[0] === "goal") view = viewGoal(seg[1]);
    else if (seg[0] === "objective") view = viewObjective(seg[1]);
    else if (seg[0] === "activities") { view = viewActivities(q); nav = "activities"; }
    else if (seg[0] === "milestones") { view = viewMilestones(); nav = "milestones"; }
    else if (seg[0] === "charter") { view = viewCharter(); nav = "charter"; }
    else view = viewMissing();
    main.textContent = ""; add(main, view); hideTip();
    document.querySelectorAll("nav a").forEach(function(a){ if (a.dataset.nav === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
  }
  document.getElementById("org").textContent = site.org || "";
  document.title = site.title || document.title;
  var foot = document.getElementById("foot");
  add(foot, [el("p", null, "Statuses last reviewed " + (site.as_of || "—") + ". Owner: " + (site.owner || "—") + "."),
    el("p", null, "Everything on this site is reviewed before it is published. To suggest a change, open a pull request on the site's repository.")]);
  window.addEventListener("hashchange", render);
  render();
})();
