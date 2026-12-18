/* Study Roadmaps — rendering, routing and progress (saved in localStorage). */
(() => {
  const TRACKS = window.TRACKS;
  const STORE = "roadmaps.progress.v1";
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const yt = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);

  // ── progress ──
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(STORE) || "{}"); } catch { progress = {}; }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch {} };
  const getS = key => progress[key] || "pending";
  const setS = (key, s) => { if (s === "pending") delete progress[key]; else progress[key] = s; save(); };
  const secKey = (t, s) => `${t.id}:${s.id}`;
  const topKey = (t, s, i) => `${t.id}:${s.id}:${i}`;

  function stats(t) {
    let total = 0, done = 0;
    for (const s of t.sections) {
      const keys = [secKey(t, s), ...s.topics.map((_, i) => topKey(t, s, i))];
      for (const k of keys) {
        const st = getS(k);
        if (st === "skip") continue;
        total++;
        if (st === "done") done++;
      }
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  // ── dates ──
  const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const DAY = 86400000;
  const fmt = (s, opts = { day: "numeric", month: "short", year: "numeric" }) => day(s).toLocaleDateString("en-IN", opts);
  const range = it => it.to ? `${fmt(it.from, { day: "numeric", month: "short" })} – ${fmt(it.to)}` : fmt(it.from, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const daysTo = s => Math.round((day(s) - today) / DAY);
  function nextItem(t) {
    const items = [...t.timeline].sort((a, b) => day(a.from) - day(b.from));
    return items.find(it => day(it.to || it.from) >= today) || null;
  }
  function whenText(it) {
    if (!it) return "All dates passed";
    const start = daysTo(it.from);
    const verb = it.to ? "starts" : "due";
    if (start > 1) return `${verb} in ${start} days`;
    if (start === 1) return `${verb} tomorrow`;
    if (start === 0) return `${verb} today`;
    return "on now, until " + fmt(it.to, { day: "numeric", month: "short" });
  }

  // ── resources ──
  const TYPE_LABEL = { yt: "YouTube", coursera: "Coursera · CU", course: "Free course", practice: "Practice", pyq: "Past papers", official: "Official", docs: "Read", book: "Book", search: "Search" };
  const resItem = r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener"><span class="badge ${esc(r.t)}">${esc(TYPE_LABEL[r.t] || r.t)}</span><span><span class="rtitle">${esc(r.title)}</span>${r.note ? `<span class="rnote">${esc(r.note)}</span>` : ""}${r.t === "coursera" ? `<span class="rnote">Free through CU's Coursera — sign in with your CU email; otherwise audit it for free.</span>` : ""}</span></a></li>`;

  // ── nav ──
  function renderNav(active) {
    $("#topnav").innerHTML = [`<a href="#/" class="${!active ? "active" : ""}">Home</a>`, ...TRACKS.map(t => `<a href="#/${t.id}" class="${active === t.id ? "active" : ""}">${esc(t.title)}</a>`)].join("");
  }

  // ── home ──
  function renderHome() {
    renderNav(null);
    const tiles = TRACKS.map(t => {
      const st = stats(t), nx = nextItem(t);
      return `<a class="tile" href="#/${t.id}" style="--accent:${t.color}">
        <h2>${esc(t.title)}</h2>
        <p class="sub">${esc(t.subtitle)}</p>
        <p class="goal">${esc(t.goal)}</p>
        <div class="bar" aria-hidden="true"><span style="width:${st.pct}%"></span></div>
        <div class="pct"><span>${st.done} of ${st.total} done</span><span>${st.pct}%</span></div>
        <div class="next">Next: <strong>${nx ? esc(nx.title) : "—"}</strong><br>${nx ? esc(range(nx)) + " · " + esc(whenText(nx)) : ""}</div>
      </a>`;
    }).join("");
    $("#app").innerHTML = `
      <section class="hero">
        <h1>${["One", "Two", "Three", "Four", "Five", "Six"][TRACKS.length - 1] || TRACKS.length} tracks, one plan:<br>Jan 2027 → Feb 2028</h1>
        <p>Every track is a roadmap of topics with free resources — YouTube, NPTEL, MIT, Coursera through CU, and practice sites — and its own timeline. Click any box to open its resources and mark it done.</p>
      </section>
      <div class="tiles">${tiles}</div>
      <div class="section-title"><h2>Master timeline</h2><span>Bars are study blocks · ◆ deadlines · red ◆ buy mock tests · outlined bars are exams</span></div>
      ${gantt()}
      <div class="note">
        <h3>Coursera through CU</h3>
        <p>Courses marked <span class="badge coursera">Coursera · CU</span> are picked from the Coursera catalogue. Open them while signed in to Coursera with your CU email to use your university access; if a course isn't covered, you can still audit it for free.</p>
      </div>
      <div class="note">
        <h3>Mock tests</h3>
        <p>Buy them later, at the red markers: UGC-NET around 20 Apr 2027 and GATE around 15 Oct 2027. Placement mocks stay free unless a drive shortlists you. Until then, NPTEL runs free GATE mocks.</p>
      </div>`;
  }

  function gantt() {
    const start = day("2027-01-01"), end = day("2028-03-01"), span = end - start;
    const pos = d => Math.max(0, Math.min(100, ((d - start) / span) * 100));
    const months = [];
    for (let d = new Date(start); d < end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(new Date(d));
    const mcols = months.map(m => `<div>${m.toLocaleDateString("en-IN", { month: "short" })}${m.getMonth() === 0 ? " " + m.getFullYear() : ""}</div>`).join("");
    const todayPct = pos(today);
    const todayLabel = today < start ? `Today · ${Math.round((start - today) / DAY)} days to Jan 2027` : "Today";
    const rows = TRACKS.map(t => {
      // Pack bars into lanes so none overlap; deadlines sit on their own line below.
      const bars = t.timeline.filter(it => it.to).sort((a, b) => day(a.from) - day(b.from));
      const laneEnds = [], placed = [];
      for (const it of bars) {
        const s = day(it.from), e = day(it.to);
        let lane = laneEnds.findIndex(end => end < s);
        if (lane === -1) { lane = laneEnds.length; laneEnds.push(e); } else laneEnds[lane] = e;
        placed.push({ it, lane });
      }
      const LANE = 14, TOP = 10, dotTop = TOP + Math.max(laneEnds.length, 1) * LANE + 4;
      const marks = placed.map(({ it, lane }) => {
        const l = pos(day(it.from)), r = pos(day(it.to));
        return `<div class="g-bar ${it.kind === "exam" ? "exam" : ""}" style="left:${l}%;width:${Math.max(r - l, 0.6)}%;top:${TOP + lane * LANE}px" title="${esc(it.title)} — ${esc(range(it))}"></div>`;
      }).concat(t.timeline.filter(it => !it.to).map(it =>
        `<div class="g-dot ${it.kind === "buy" ? "buy" : ""}" style="left:${pos(day(it.from))}%;top:${dotTop}px" title="${esc(it.title)} — ${esc(range(it))}"></div>`
      )).join("");
      return `<div class="g-row" style="--accent:${t.color}"><a class="g-label" href="#/${t.id}"><i></i>${esc(t.title)}</a><div class="g-lane" style="min-height:${dotTop + 22}px">${marks}</div></div>`;
    }).join("");
    return `<div class="gantt"><div class="gantt-grid">
      <div class="g-head"><div class="g-label">Track</div><div class="g-months" style="grid-template-columns:repeat(${months.length},1fr)">${mcols}</div></div>
      <div style="position:relative">${rows}<div class="g-today" style="left:calc(150px + (100% - 150px) * ${todayPct / 100})"><span>${esc(todayLabel)}</span></div></div>
    </div>
    <div class="g-legend"><span><b class="g-bar-l" style="display:inline-block;width:22px;height:8px;border-radius:9px;background:#888"></b>Study block</span><span><b style="display:inline-block;width:9px;height:9px;transform:rotate(45deg);background:var(--ink)"></b>Deadline / event</span><span><b style="display:inline-block;width:9px;height:9px;transform:rotate(45deg);background:#d93025"></b>Buy mock tests</span><span><b style="display:inline-block;width:22px;height:10px;border-radius:9px;background:#888;outline:2px solid var(--ink)"></b>Exam / application window</span></div></div>`;
  }
  function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

  // ── track page ──
  function renderTrack(t, tab) {
    renderNav(t.id);
    const st = stats(t);
    const tabs = [["roadmap", "Roadmap"], ["timeline", "Timeline"], ["resources", "All resources"]]
      .map(([id, label]) => `<button role="tab" aria-selected="${tab === id}" data-tab="${id}">${label}</button>`).join("");
    $("#app").innerHTML = `
      <div style="--accent:${t.color}">
        <a class="crumb" href="#/">← All tracks</a>
        <div class="track-head">
          <h1>${esc(t.title)}</h1>
          <p class="sub">${esc(t.subtitle)}</p>
          <div class="goal-box"><p>${esc(t.goal)}</p><ul>${t.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
          <div class="track-progress"><div class="bar"><span style="width:${st.pct}%"></span></div><div class="pct"><span>${st.done} of ${st.total} done</span><span>${st.pct}%</span></div></div>
        </div>
        <div class="tabs" role="tablist">${tabs}</div>
        <div id="tab-body"></div>
      </div>`;
    $("#app").querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { location.hash = `#/${t.id}${b.dataset.tab === "roadmap" ? "" : "/" + b.dataset.tab}`; }));
    const body = $("#tab-body");
    if (tab === "timeline") body.innerHTML = timelineView(t);
    else if (tab === "resources") { body.innerHTML = resourcesView(t); wireFilters(t); }
    else { body.innerHTML = roadmapView(t); wireMap(t); }
  }

  function roadmapView(t) {
    const legend = `<div class="legend">
      <span><i style="background:var(--node)"></i>Main step</span>
      <span><i style="background:var(--node-sub)"></i>Topic</span>
      <span><i style="background:var(--done)"></i>Done</span>
      <span><i style="background:var(--node-sub);box-shadow:0 0 0 3px var(--progress)"></i>In progress</span>
      <span><i style="background:var(--skip)"></i>Skipped</span>
      <span><span class="chip shared">Blue tag</span>the same topic sits in another track: study it once</span>
    </div>`;
    const rows = t.sections.map(s => {
      const half = Math.ceil(s.topics.length / 2);
      const sub = (i) => `<button class="topic" data-sec="${s.id}" data-topic="${i}" data-status="${getS(topKey(t, s, i))}">${esc(s.topics[i])}</button>`;
      const left = s.topics.slice(0, half).map((_, i) => sub(i)).join("");
      const right = s.topics.slice(half).map((_, i) => sub(i + half)).join("");
      return `<div class="row">
        <div class="side left">${left}</div>
        <div class="main"><button class="node ${s.buy ? "buy" : ""}" data-sec="${s.id}" data-status="${getS(secKey(t, s))}">${esc(s.title)}<span class="when">${esc(s.when)}</span>${s.shared ? `<span class="chip shared">${esc(s.shared)}</span>` : ""}</button></div>
        <div class="side right">${right}</div>
      </div>`;
    }).join("");
    return `${legend}<div class="map"><div class="map-start">Start</div>${rows}<div class="map-end">${esc(t.goal.split(".")[0])}</div></div>`;
  }

  function wireMap(t) {
    $("#tab-body").querySelectorAll("[data-sec]").forEach(el => el.addEventListener("click", () => {
      const s = t.sections.find(x => x.id === el.dataset.sec);
      if (el.dataset.topic != null) openTopic(t, s, Number(el.dataset.topic), el); else openSection(t, s, el);
    }));
  }

  function timelineView(t) {
    const items = [...t.timeline].sort((a, b) => day(a.from) - day(b.from));
    const nx = nextItem(t);
    const kindLabel = { study: "Study", deadline: "Deadline", exam: "Exam / window", buy: "Buy mocks", event: "Event" };
    return `<ol class="tl">${items.map(it => {
      const past = day(it.to || it.from) < today;
      return `<li class="${it.kind} ${past ? "past" : ""} ${it === nx ? "next" : ""}"><div class="tl-date">${esc(range(it))}</div><div class="tl-title">${esc(it.title)}<span class="chip kind">${kindLabel[it.kind] || it.kind}</span></div>${!past ? `<div class="pct" style="justify-content:flex-start">${esc(whenText(it))}</div>` : ""}</li>`;
    }).join("")}</ol>`;
  }

  function resourcesView(t) {
    const types = [...new Set(t.sections.flatMap(s => s.resources.map(r => r.t)))];
    const filters = `<div class="filters"><button aria-pressed="true" data-f="all">All</button>${types.map(ty => `<button aria-pressed="false" data-f="${ty}">${esc(TYPE_LABEL[ty] || ty)}</button>`).join("")}</div>`;
    const groups = t.sections.filter(s => s.resources.length).map(s => `<div class="res-group"><h3>${esc(s.title)}</h3><ul class="reslist">${s.resources.map(r => resItem(r).replace("<li>", `<li data-t="${esc(r.t)}">`)).join("")}</ul></div>`).join("");
    return filters + `<div id="res-groups">${groups}</div>`;
  }
  function wireFilters() {
    const btns = [...document.querySelectorAll(".filters button")];
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.f;
      document.querySelectorAll("#res-groups li").forEach(li => { li.hidden = f !== "all" && li.dataset.t !== f; });
      document.querySelectorAll(".res-group").forEach(g => { g.hidden = ![...g.querySelectorAll("li")].some(li => !li.hidden); });
    }));
  }

  // ── drawer ──
  let lastFocus = null;
  function openDrawer(html, from) {
    lastFocus = from || document.activeElement;
    $("#drawer-body").innerHTML = html;
    $("#drawer").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#scrim").hidden = false;
    $("#drawer-close").focus();
  }
  function closeDrawer() {
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    $("#scrim").hidden = true;
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#scrim").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

  const statusRow = key => `<div class="status-row">${[["done", "✓ Done"], ["progress", "In progress"], ["skip", "Skip"], ["pending", "Reset"]].map(([v, l]) => `<button data-set="${v}" aria-pressed="${getS(key) === v && v !== "pending"}">${l}</button>`).join("")}</div>`;
  function wireStatus(t, key, el, rerender) {
    $("#drawer-body").querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => {
      setS(key, b.dataset.set);
      if (el) el.dataset.status = getS(key);
      refreshProgress(t);
      rerender();
    }));
  }
  function refreshProgress(t) {
    const st = stats(t);
    const bar = document.querySelector(".track-progress .bar span"), pct = document.querySelector(".track-progress .pct");
    if (bar) bar.style.width = st.pct + "%";
    if (pct) pct.innerHTML = `<span>${st.done} of ${st.total} done</span><span>${st.pct}%</span>`;
  }

  function openSection(t, s, el) {
    const key = secKey(t, s);
    const html = () => `<div style="--accent:${t.color}">
      <div class="meta"><span class="chip">${esc(t.title)}</span><span class="chip">${esc(s.when)}</span>${s.shared ? `<span class="chip shared">${esc(s.shared)}</span>` : ""}</div>
      <h2 id="drawer-title">${esc(s.title)}</h2>
      <p class="desc">${esc(s.desc)}</p>
      ${statusRow(key)}
      ${s.buy ? `<h3>When to buy</h3><p class="buy-note">${esc(s.when)}. Buy one series only, from a coaching you trust; check that it follows the latest pattern.</p>` : ""}
      ${askBlock(s)}
      <h3>Topics</h3>
      <ul class="topic-checks">${s.topics.map((tp, i) => `<li><label><input type="checkbox" data-ti="${i}" ${getS(topKey(t, s, i)) === "done" ? "checked" : ""}>${esc(tp)}<button class="open-topic" data-open="${i}">resources</button></label></li>`).join("")}</ul>
      ${s.resources.length ? `<h3>Free resources</h3><ul class="reslist">${s.resources.map(resItem).join("")}</ul>` : ""}
    </div>`;
    const render = () => {
      $("#drawer-body").innerHTML = html();
      wireStatus(t, key, el, render);
      $("#drawer-body").querySelectorAll("[data-ti]").forEach(cb => cb.addEventListener("change", () => {
        const i = Number(cb.dataset.ti), k = topKey(t, s, i);
        setS(k, cb.checked ? "done" : "pending");
        const node = document.querySelector(`.topic[data-sec="${s.id}"][data-topic="${i}"]`);
        if (node) node.dataset.status = getS(k);
        refreshProgress(t);
      }));
      $("#drawer-body").querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", e => {
        e.preventDefault();
        const i = Number(b.dataset.open);
        openTopic(t, s, i, document.querySelector(`.topic[data-sec="${s.id}"][data-topic="${i}"]`));
      }));
    };
    openDrawer("", el);
    render();
  }

  function openTopic(t, s, i, el) {
    const key = topKey(t, s, i), topic = s.topics[i];
    const suffix = s.topicSuffix ?? (t.id === "net" ? "UGC NET" : t.id === "gate" ? "GATE" : "");
    const channels = s.noSearch ? [] : (s.topicChannels || t.channels);
    const watch = channels.map(ch => R("yt", `“${topic}” — ${ch}`, yt(`${topic} ${suffix} ${ch}`.replace(/\s+/g, " ").trim())));
    const read = s.noSearch ? [] : [R("search", `Notes on “${topic}” — GeeksforGeeks`, "https://www.google.com/search?q=" + encodeURIComponent(`site:geeksforgeeks.org ${topic}`))];
    if (t.id === "gate" || t.id === "net") read.push(R("pyq", `Previous questions on “${topic}” — GATE Overflow`, "https://gateoverflow.in/search?q=" + encodeURIComponent(topic)));
    const html = () => `<div style="--accent:${t.color}">
      <div class="meta"><span class="chip">${esc(t.title)}</span><span class="chip">${esc(s.title)}</span></div>
      <h2 id="drawer-title">${esc(topic)}</h2>
      ${statusRow(key)}
      ${watch.length ? `<h3>Watch (free)</h3><ul class="reslist">${watch.map(resItem).join("")}</ul>` : ""}
      ${read.length ? `<h3>Read &amp; practise</h3><ul class="reslist">${read.map(resItem).join("")}</ul>` : ""}
      ${s.resources.length ? `<h3>From “${esc(s.title)}”</h3><ul class="reslist">${s.resources.map(resItem).join("")}</ul>` : ""}
    </div>`;
    const render = () => { $("#drawer-body").innerHTML = html(); wireStatus(t, key, el, render); };
    openDrawer("", el);
    render();
  }
  function R(t, title, url, note) { return { t, title, url, note }; }
  function askBlock(s) {
    if (!s.ask || !s.ask.length) return "";
    return `<h3>Be ready to answer</h3><ol class="ask">${s.ask.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`;
  }

  // ── export / import ──
  $("#export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ version: 1, saved: new Date().toISOString(), progress }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "roadmap-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("#import-file").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data.progress !== "object") throw new Error("bad file");
      progress = data.progress; save(); route(); toast("Progress imported");
    } catch { toast("That file isn't a progress export"); }
    e.target.value = "";
  });
  function toast(msg) {
    const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.append(d);
    setTimeout(() => d.remove(), 2200);
  }

  // ── router ──
  function route() {
    closeDrawer();
    const [, id, tab] = (location.hash || "#/").split("/");
    const t = TRACKS.find(x => x.id === id);
    if (t) renderTrack(t, tab || "roadmap"); else renderHome();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
